import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { getSearchEnvStatus, searchOfficialWeb } from '../server/services/webSearchService.js';
import { runCivicResearch } from '../server/services/researchWorkflow.js';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function makeValidGeminiPayload(overrides = {}) {
  return JSON.stringify({
    mainConcern: 'Road potholes near Gariahat',
    detectedCategory: 'roads',
    intent: 'civic_complaint',
    recommendedDocumentType: 'complaint',
    summary: 'Road repair complaint directed to KMC.',
    plainLanguageExplanation: 'Use Grievance KMC 2.0 to report potholes in KMC wards.',
    likelyDepartment: 'Kolkata Municipal Corporation (KMC)',
    userProvidedFacts: ['Potholes near Gariahat'],
    missingInformation: ['Exact ward number'],
    actionPlan: [{ step: 'File online', detail: 'Use kmc.wb.gov.in' }],
    documentsChecklist: ['Landmark details'],
    limitations: ['Confirm exact ward boundary.'],
    citedSourceIds: ['kmc-grievance'],
    nextRecommendedAction: 'Open Grievance KMC 2.0 and submit.',
    needsClarification: false,
    clarifyingQuestions: [],
    ...overrides,
  });
}

describe('Tavily, Gemini & Research Workflow Integration Tests (mocked HTTP)', () => {
  it('Tavily supports both TAVILY_API_KEY and SEARCH_API_KEY variable names', () => {
    assert.deepEqual(getSearchEnvStatus({ TAVILY_API_KEY: 'tvly-test-key-123456' }).envVarName, 'TAVILY_API_KEY');
    assert.deepEqual(getSearchEnvStatus({ SEARCH_API_KEY: 'tvly-alt-key-123456' }).envVarName, 'SEARCH_API_KEY');
    assert.equal(getSearchEnvStatus({}).configured, false);
  });

  it('Tavily uses Bearer header, preserves URLs, and handles empty results honestly', async () => {
    let captured;
    globalThis.fetch = async (url, init) => {
      captured = { url, init };
      return new Response(
        JSON.stringify({
          results: [
            {
              title: 'KMC Grievance Portal',
              url: 'https://kmc.wb.gov.in/grievance',
              content: 'Official road grievance portal.',
              score: 0.92,
            },
            {
              title: 'Unofficial Blog',
              url: 'https://random-blog.example.com/road',
              content: 'Should be filtered out by official-domain guard.',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const ok = await searchOfficialWeb({
      query: 'KMC road complaint',
      location: 'Kolkata',
      env: { TAVILY_API_KEY: 'tvly-mock-valid-key-999' },
    });

    assert.equal(captured.url, 'https://api.tavily.com/search');
    assert.equal(captured.init.headers.Authorization, 'Bearer tvly-mock-valid-key-999');
    assert.equal(ok.status, 'ok');
    assert.equal(ok.results.length, 1);
    assert.equal(ok.results[0].url, 'https://kmc.wb.gov.in/grievance');

    // Empty response is status='empty', NOT an error
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ results: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    const empty = await searchOfficialWeb({
      query: 'something obscure',
      env: { TAVILY_API_KEY: 'tvly-mock-valid-key-999' },
    });
    assert.equal(empty.status, 'empty');
    assert.equal(empty.error, undefined);
    assert.equal(empty.results.length, 0);
  });

  it('Tavily reports auth_error (401) and rate_limited (429) without fake success', async () => {
    globalThis.fetch = async () => new Response('Unauthorized', { status: 401 });
    const authErr = await searchOfficialWeb({
      query: 'KMC road',
      env: { TAVILY_API_KEY: 'tvly-invalid-key-123456' },
    });
    assert.equal(authErr.status, 'auth_error');
    assert.equal(authErr.error, true);

    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      return new Response('Too Many Requests', { status: 429 });
    };
    const rateErr = await searchOfficialWeb({
      query: 'KMC road',
      env: { TAVILY_API_KEY: 'tvly-rate-key-123456' },
    });
    assert.equal(rateErr.status, 'rate_limited');
    assert.equal(calls, 2); // bounded single retry
  });

  it('Research workflow passes Tavily results to Gemini via x-goog-api-key header', async () => {
    let geminiUrl = '';
    let geminiHeaders = {};
    let geminiBody = '';

    globalThis.fetch = async (url, init) => {
      if (String(url).includes('api.tavily.com')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                title: 'KMC Road Repair Guide',
                url: 'https://kmcgov.in/roads',
                content: 'Report potholes under complaint type 12.',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      geminiUrl = String(url);
      geminiHeaders = init.headers;
      geminiBody = init.body;
      return new Response(
        JSON.stringify({
          candidates: [
            { content: { parts: [{ text: makeValidGeminiPayload() }] } },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const res = await runCivicResearch(
      {
        description: 'Deep potholes near Gariahat crossing causing bike accidents.',
        category: 'roads',
        location: 'Gariahat, Kolkata',
        language: 'en',
        hasAttachment: false,
        attachmentSummary: '',
      },
      {
        TAVILY_API_KEY: 'tvly-mock-valid-key-999',
        GEMINI_API_KEY: 'AIza-mock-valid-key-1234567890',
        GEMINI_MODEL: 'gemini-2.5-flash',
      }
    );

    assert.equal(geminiUrl.includes('key='), false, 'API key must NOT be in URL');
    assert.equal(geminiHeaders['x-goog-api-key'], 'AIza-mock-valid-key-1234567890');
    assert.match(geminiBody, /kmcgov\.in\/roads/, 'Tavily result must be passed to Gemini');
    assert.equal(res.engineMode, 'gemini-live');
    assert.equal(res.liveWebStatus, 'ok');
    assert.equal(res.liveWebResults.length, 1);
  });

  it('Preserves live Tavily results when Gemini fails (never discards evidence)', async () => {
    globalThis.fetch = async (url) => {
      if (String(url).includes('api.tavily.com')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                title: 'KMC Waterlogging Control',
                url: 'https://kmcgov.in/drainage',
                content: '24/7 KMC control room handles waterlogging.',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('Model not found', { status: 404 });
    };

    const res = await runCivicResearch(
      {
        description: 'Heavy waterlogging outside our street in south Kolkata.',
        category: 'drainage',
        location: 'Ballygunge, Kolkata',
        language: 'en',
      },
      {
        TAVILY_API_KEY: 'tvly-mock-valid-key-999',
        GEMINI_API_KEY: 'AIza-mock-valid-key-1234567890',
        GEMINI_MODEL: 'bad-model-name',
      }
    );

    assert.equal(res.fallbackUsed, true);
    assert.equal(res.upstreamErrorType, 'invalid_model');
    assert.equal(res.liveWebStatus, 'ok');
    assert.equal(res.liveWebResults.length, 1);
    assert.equal(res.liveWebResults[0].url, 'https://kmcgov.in/drainage');
  });

  it('Gemini succeeds honestly when Tavily fails (does not claim live search succeeded)', async () => {
    globalThis.fetch = async (url) => {
      if (String(url).includes('api.tavily.com')) {
        return new Response('Unauthorized', { status: 401 });
      }
      return new Response(
        JSON.stringify({
          candidates: [
            { content: { parts: [{ text: makeValidGeminiPayload({ summary: 'Unique no-tavily test summary.' }) }] } },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const res = await runCivicResearch(
      {
        description: 'Unique query verifying Tavily 401 does not spoof live search.',
        category: 'roads',
        location: 'Kolkata',
        language: 'en',
      },
      {
        TAVILY_API_KEY: 'tvly-bad-key-123456789',
        GEMINI_API_KEY: 'AIza-mock-valid-key-1234567890',
        GEMINI_MODEL: 'gemini-2.5-flash',
      }
    );

    assert.equal(res.engineMode, 'gemini-live');
    assert.equal(res.liveWebStatus, 'auth_error');
    assert.equal(res.liveWebResults.length, 0);
  });
});
