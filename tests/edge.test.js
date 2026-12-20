import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/[[path]].js';
import worker from '../worker.js';

function makeContext(urlPath, { method = 'GET', body, headers = {}, env = {} } = {}) {
  const req = new Request(`https://civiclens-test.pages.dev${urlPath}`, {
    method,
    headers,
    body,
  });
  return { request: req, env };
}

describe('Cloudflare Pages Function (/api/*) Tests', () => {
  it('GET /api/health returns valid JSON with security headers and no secrets', async () => {
    const res = await onRequest(makeContext('/api/health'));
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /application\/json/);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.ai.geminiConfigured, false);
    assert.equal(data.persistence.mode, 'browser-local-storage');
    assert.equal(data.sources.count, 17);
  });

  it('POST /api/civic/analyze routes Salt Lake Sector V drainage to NDITA at edge', async () => {
    const res = await onRequest(
      makeContext('/api/civic/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: 'Waterlogging and blocked drain near College More in Sector V.',
          category: 'auto',
          location: 'Salt Lake Sector V, Kolkata',
          language: 'en',
        }),
      })
    );
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.result.verifiedSources[0]?.id, 'ndita-sector-v');
  });

  it('POST /api/civic/chat responds cleanly without GEMINI_API_KEY', async () => {
    const res = await onRequest(
      makeContext('/api/civic/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: 'Which helpline should I save?',
          language: 'en',
          issueContext: {
            description: 'Road potholes',
            category: 'roads',
            location: 'Gariahat, Kolkata',
            sourceIds: ['kmc-grievance'],
          },
          history: [],
        }),
      })
    );
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.reply.engineMode, 'local-rules');
    assert.ok(data.reply.citedSources.length >= 1);
  });

  it('POST /api/civic/draft generates editable draft with placeholders', async () => {
    const res = await onRequest(
      makeContext('/api/civic/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentType: 'complaint',
          tone: 'formal',
          language: 'en',
          issueSummary: 'Damaged footpath near crossing',
          description: 'Broken slabs outside bus stop.',
          location: 'Kolkata',
        }),
      })
    );
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.match(data.draft.content, /\[YOUR FULL NAME\]/);
  });

  it('POST /api/civic/explain-doc handles multipart TXT and rejects EXE', async () => {
    const okForm = new FormData();
    okForm.append(
      'file',
      new File(['Submit mutation form by 31/12/2026 at Ward office.'], 'notice.txt', {
        type: 'text/plain',
      })
    );
    const okRes = await onRequest(makeContext('/api/civic/explain-doc', { method: 'POST', body: okForm }));
    assert.equal(okRes.status, 200);
    const okData = await okRes.json();
    assert.ok(okData.result.importantDates.includes('31/12/2026'));

    const badForm = new FormData();
    badForm.append(
      'file',
      new File(['bad'], 'malware.exe', { type: 'application/x-msdownload' })
    );
    const badRes = await onRequest(makeContext('/api/civic/explain-doc', { method: 'POST', body: badForm }));
    assert.equal(badRes.status, 400);
  });

  it('GET /api/reports returns 501 honestly on stateless edge deployment', async () => {
    const res = await onRequest(makeContext('/api/reports'));
    assert.equal(res.status, 501);
    const data = await res.json();
    assert.equal(data.storageMode, 'browser-local-storage');
  });

  it('GET /api/unknown returns clean JSON 404 (never HTML)', async () => {
    const res = await onRequest(makeContext('/api/does-not-exist'));
    assert.equal(res.status, 404);
    assert.match(res.headers.get('content-type') || '', /application\/json/);
  });

  it('Worker entrypoint routes /api/* to API and falls back to env.ASSETS', async () => {
    const mockAssets = {
      fetch: async () =>
        new Response('<html><body>CivicLens</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        }),
    };

    const apiRes = await worker.fetch(
      new Request('https://civiclens-test.workers.dev/api/health'),
      { ASSETS: mockAssets },
      {}
    );
    assert.equal(apiRes.status, 200);
    assert.match(apiRes.headers.get('content-type') || '', /application\/json/);

    const pageRes = await worker.fetch(
      new Request('https://civiclens-test.workers.dev/'),
      { ASSETS: mockAssets },
      {}
    );
    assert.equal(pageRes.status, 200);
    assert.match(pageRes.headers.get('content-type') || '', /text\/html/);
  });
});
