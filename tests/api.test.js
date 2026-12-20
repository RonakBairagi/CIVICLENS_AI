import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createApp } from '../server/index.js';

let server;
let baseUrl;
let tempDbPath;

before(async () => {
  tempDbPath = path.join(os.tmpdir(), `civiclens-test-${Date.now()}.json`);
  process.env.REPORTS_DB_PATH = tempDbPath;
  delete process.env.GEMINI_API_KEY; // Explicitly verify offline/no-key mode
  delete process.env.TAVILY_API_KEY;
  delete process.env.SEARCH_API_KEY;

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await fs.unlink(tempDbPath).catch(() => {});
});

async function postJson(route, body) {
  const res = await fetch(`${baseUrl}${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe('CivicLens AI API End-to-End Tests', () => {
  it('GET /api/health reports status without exposing secrets', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.ai.geminiConfigured, false);
    assert.equal(body.ai.mode, 'local-rules');
    assert.equal(body.sources.count, 17);
    assert.equal(body.sources.isComprehensive, false);
    assert.equal(body.ai.status, 'not_configured');
    assert.equal('apiKey' in body.ai, false);
    assert.equal('apiKey' in body.search, false);
  });

  it('Scenario 1: Clear Kolkata road issue routes to KMC Grievance', async () => {
    const { status, data } = await postJson('/api/civic/analyze', {
      description: 'There are deep potholes on the main road near Gariahat crossing making it dangerous for bikes.',
      category: 'roads',
      location: 'Gariahat, Kolkata',
      language: 'en',
    });
    assert.equal(status, 200);
    assert.equal(data.result.detectedCategory, 'roads');
    assert.equal(data.result.intent, 'civic_complaint');
    assert.equal(data.result.verifiedSources[0]?.id, 'kmc-grievance');
    assert.equal(data.result.engineMode, 'local-rules');
    assert.ok(data.result.actionReadiness.score >= 75);
  });

  it('Scenario 1b: Salt Lake Sector V drainage routes to NDITA (not KMC)', async () => {
    const { status, data } = await postJson('/api/civic/analyze', {
      description: 'Rainwater drainage is blocked and there is heavy waterlogging outside our office lane.',
      category: 'auto',
      location: 'Salt Lake Sector V, near College More, Kolkata',
      language: 'en',
    });
    assert.equal(status, 200);
    assert.equal(data.result.detectedCategory, 'drainage');
    assert.equal(data.result.verifiedSources[0]?.id, 'ndita-sector-v');
  });

  it('Scenario 1c: Salt Lake residential garbage routes to BMC', async () => {
    const { status, data } = await postJson('/api/civic/analyze', {
      description: 'Garbage has not been collected from our residential block for three days.',
      category: 'auto',
      location: 'Salt Lake Sector 2, Bidhannagar',
      language: 'en',
    });
    assert.equal(status, 200);
    assert.equal(data.result.detectedCategory, 'waste');
    assert.equal(data.result.verifiedSources[0]?.id, 'bmc-salt-lake');
  });

  it('Scenario 2: Vague issue triggers clarification guidance', async () => {
    const { status, data } = await postJson('/api/civic/analyze', {
      description: 'Need help pls',
      category: 'auto',
      location: '',
      language: 'en',
    });
    assert.equal(status, 200);
    assert.equal(data.result.needsClarification, true);
    assert.ok(data.result.clarifyingQuestions.length > 0);
  });

  it('Scenario 3: Public service / land record request routes to Banglarbhumi', async () => {
    const { status, data } = await postJson('/api/civic/analyze', {
      description: 'How do I check my khatian and plot land record mutation online in West Bengal?',
      category: 'auto',
      location: 'West Bengal',
      language: 'en',
    });
    assert.equal(status, 200);
    assert.equal(data.result.intent, 'service_navigation');
    assert.ok(data.result.verifiedSources.some((s) => s.id === 'banglarbhumi'));
  });

  it('Scenario 4: Scheme discovery adapts away from complaint workflow', async () => {
    const { status, data } = await postJson('/api/civic/analyze', {
      description: 'I am a BTech student asking about West Bengal Student Credit Card official portal and eligibility.',
      category: 'auto',
      location: 'Kolkata, West Bengal',
      language: 'en',
    });
    assert.equal(status, 200);
    assert.equal(data.result.intent, 'scheme_discovery');
    assert.equal(data.result.recommendedDocumentType, 'action-checklist');
    assert.ok(data.result.verifiedSources.some((s) => s.id === 'wb-student-credit-card'));
  });

  it('Scenario 5: Multilingual Bengali & Hindi analysis return localized guidance', async () => {
    const bnRes = await postJson('/api/civic/analyze', {
      description: 'কলকাতার রাস্তায় বড় গর্ত হয়েছে এবং আবর্জনা জমে আছে।',
      category: 'auto',
      location: 'Kolkata',
      language: 'bn',
    });
    assert.equal(bnRes.status, 200);
    assert.equal(bnRes.data.result.language, 'bn');
    assert.ok(bnRes.data.result.verifiedSources.some((s) => s.id === 'kmc-grievance'));

    const hiRes = await postJson('/api/civic/analyze', {
      description: 'मुझे लक्ष्मी भंडार योजना के बारे में आधिकारिक पोर्टल की जानकारी चाहिए।',
      category: 'auto',
      location: 'West Bengal',
      language: 'hi',
    });
    assert.equal(hiRes.status, 200);
    assert.equal(hiRes.data.result.language, 'hi');
    assert.ok(hiRes.data.result.verifiedSources.some((s) => s.id === 'lakshmir-bhandar'));
  });

  it('Scenario 6: Irrelevant query returns empty sources instead of fabricated links', async () => {
    const res = await fetch(`${baseUrl}/api/civic/sources?q=zzzxxyy_nonexistent_mars_permit`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.sources.length, 0);
    assert.match(body.message, /No matching source/i);
  });

  it('Scenario 7: City outside WB does not return KMC/WB-only portals', async () => {
    const res = await fetch(`${baseUrl}/api/civic/sources?q=road+pothole&location=Mumbai`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(
      body.sources.some((s) => s.id === 'kmc-grievance'),
      false
    );
  });

  it('Scenario 8: Draft generator preserves facts and explicit placeholders', async () => {
    const { status, data } = await postJson('/api/civic/draft', {
      documentType: 'complaint',
      language: 'en',
      issueSummary: 'Damaged road near College More',
      description: 'Large pothole outside gate 2 causing traffic congestion.',
      category: 'Damaged Roads & Footpaths',
      location: 'Salt Lake Sector V, Kolkata',
      departmentName: 'Nabadiganta Industrial Township Authority (NDITA)',
      sourceUrl: 'https://ndita.org/',
    });
    assert.equal(status, 200);
    assert.match(data.draft.content, /Large pothole outside gate 2/);
    assert.match(data.draft.content, /\[YOUR FULL NAME\]/);
    assert.match(data.draft.content, /\[PHONE NUMBER\]/);
    assert.match(data.draft.content, /NOT been submitted automatically/);
  });

  it('Scenario 9: File upload accepts TXT notice and rejects invalid EXE type', async () => {
    // Valid text file
    const okForm = new FormData();
    const txtBlob = new Blob(['Public Notice: Garbage collection timing updated for Ward 68 Kolkata.'], {
      type: 'text/plain',
    });
    okForm.append('file', txtBlob, 'notice.txt');
    okForm.append('language', 'en');

    const okRes = await fetch(`${baseUrl}/api/civic/explain-doc`, {
      method: 'POST',
      body: okForm,
    });
    assert.equal(okRes.status, 200);
    const okBody = await okRes.json();
    assert.equal(okBody.result.fileName, 'notice.txt');
    assert.ok(okBody.result.visiblyPresentFacts.length >= 1);

    // Valid image without API key (must NOT fabricate visual inspection)
    const imgForm = new FormData();
    imgForm.append('file', new Blob([Uint8Array.from([137, 80, 78, 71])], { type: 'image/png' }), 'road.png');
    const imgRes = await fetch(`${baseUrl}/api/civic/explain-doc`, {
      method: 'POST',
      body: imgForm,
    });
    assert.equal(imgRes.status, 200);
    const imgBody = await imgRes.json();
    assert.match(imgBody.result.summary, /did NOT inspect/i);

    // Unsupported file type
    const badForm = new FormData();
    badForm.append('file', new Blob(['fake'], { type: 'application/x-msdownload' }), 'virus.exe');
    const badRes = await fetch(`${baseUrl}/api/civic/explain-doc`, {
      method: 'POST',
      body: badForm,
    });
    assert.equal(badRes.status, 400);
  });

  it('Scenario 10: Report CRUD persists, updates status, protects examples, and deletes', async () => {
    // Create
    const createRes = await postJson('/api/reports', {
      title: 'Streetlight outage in Sector V',
      category: 'streetlights',
      intent: 'civic_complaint',
      description: 'Three consecutive lamp posts are not working after 7 pm.',
      location: 'Salt Lake Sector V, Kolkata',
      language: 'en',
      status: 'draft',
      summary: 'Street lighting issue routed to NDITA.',
      engineMode: 'local-rules',
      sourceIds: ['ndita-sector-v'],
    });
    assert.equal(createRes.status, 201);
    const createdId = createRes.data.report.id;
    assert.equal(createRes.data.report.verifiedSources[0]?.id, 'ndita-sector-v');

    // Read list
    const listRes = await fetch(`${baseUrl}/api/reports`);
    const listBody = await listRes.json();
    assert.ok(listBody.reports.some((r) => r.id === createdId));
    assert.ok(listBody.reports.some((r) => r.isSample === true));

    // Update status
    const patchRes = await fetch(`${baseUrl}/api/reports/${createdId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'submitted_externally' }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.report.status, 'submitted_externally');

    // Sample record is read-only
    const samplePatchRes = await fetch(`${baseUrl}/api/reports/sample-kmc-road-01`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'resolved' }),
    });
    assert.equal(samplePatchRes.status, 403);

    // Delete personal report
    const delRes = await fetch(`${baseUrl}/api/reports/${createdId}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);
    const getDeleted = await fetch(`${baseUrl}/api/reports/${createdId}`);
    assert.equal(getDeleted.status, 404);
  });

  it('Scenario 11: Input validation returns clean HTTP 400 / 404 errors', async () => {
    const shortRes = await postJson('/api/civic/analyze', { description: 'hi' });
    assert.equal(shortRes.status, 400);

    const missingRoute = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(missingRoute.status, 404);
  });

  it('Scenario 12: Context-aware follow-up chat works cleanly in fallback mode', async () => {
    const { status, data } = await postJson('/api/civic/chat', {
      question: 'What reference number should I keep?',
      language: 'en',
      issueContext: {
        description: 'Potholes near Gariahat',
        category: 'roads',
        location: 'Gariahat, Kolkata',
        sourceIds: ['kmc-grievance'],
      },
      history: [],
    });
    assert.equal(status, 200);
    assert.equal(data.reply.engineMode, 'local-rules');
    assert.ok(data.reply.citedSources.some((s) => s.id === 'kmc-grievance'));
  });

  it('Scenario 13: Optional live Tavily search reports unconfigured honestly', async () => {
    const res = await fetch(`${baseUrl}/api/civic/search-live?q=KMC+road+complaint`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.available, false);
    assert.equal(body.results.length, 0);
  });

  it('Scenario 14: New draft types and tones preserve facts and placeholders', async () => {
    const cl = await postJson('/api/civic/draft', {
      documentType: 'clarification-request',
      tone: 'polite-urgent',
      language: 'en',
      issueSummary: 'Ward responsibility check',
      description: 'Need confirmation on whether this lane falls under NDITA or BMC.',
      location: 'Salt Lake, Kolkata',
    });
    assert.equal(cl.status, 200);
    assert.match(cl.data.draft.content, /Request for Clarification/);
    assert.match(cl.data.draft.content, /\[YOUR FULL NAME\]/);

    const sm = await postJson('/api/civic/draft', {
      documentType: 'issue-summary',
      tone: 'concise',
      language: 'en',
      issueSummary: 'Broken drain slab',
      description: 'Open drain slab near crossing posing pedestrian risk.',
      location: 'Kolkata',
    });
    assert.equal(sm.status, 200);
    assert.match(sm.data.draft.content, /STRUCTURED ISSUE SUMMARY/);
  });

  it('Scenario 15: TXT notice extractor identifies dates, actions, and civic terms', async () => {
    const form = new FormData();
    const noticeText =
      'Notice Date: 22 Dec 2026\nSubmit your mutation application form with Khatian copy before 31/12/2026.\nBring photo proof to the Ward office.';
    form.append('file', new Blob([noticeText], { type: 'text/plain' }), 'ward-notice.txt');
    form.append('language', 'en');

    const res = await fetch(`${baseUrl}/api/civic/explain-doc`, {
      method: 'POST',
      body: form,
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.result.importantDates.length >= 1);
    assert.ok(body.result.requiredActions.length >= 1);
    assert.ok(body.result.difficultTermsExplained.length >= 1);
  });
});
