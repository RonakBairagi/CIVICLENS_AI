/**
 * Cloudflare Pages Functions — Catch-All Edge API Router for /api/*
 *
 * Shares the exact same validated schemas, curated source registry, Gemini AI
 * integration, Tavily official-domain search, draft generator, and local fallback
 * engine as the Express server (server/index.js).
 *
 * Secrets (set in Cloudflare Pages Dashboard -> Settings -> Variables and Secrets):
 *   - GEMINI_API_KEY (Secret, optional)
 *   - GEMINI_MODEL   (Text variable, optional — defaults to gemini-2.5-flash)
 *   - SEARCH_API_KEY (Secret, optional — Tavily official-domain search)
 *
 * NOTE: Cloudflare Pages Functions run statelessly at the edge without a local
 * persistent filesystem. Personal report history cleanly signals browser-local
 * fallback when no cloud database is bound.
 */

import {
  CIVIC_SOURCES,
  REGISTRY_METADATA,
  searchSources,
} from '../../server/data/sources.js';
import {
  ALLOWED_LANGUAGES,
  AnalyzeRequestSchema,
  ChatRequestSchema,
  DraftRequestSchema,
} from '../../server/services/schemas.js';
import { runLocalAnalysis } from '../../server/services/localAnalyzer.js';
import {
  analyzeDocumentWithGemini,
  analyzeWithGemini,
  chatWithGemini,
  getGeminiModelName,
  isGeminiConfigured,
} from '../../server/services/geminiService.js';
import { isWebSearchConfigured, searchOfficialWeb } from '../../server/services/webSearchService.js';
import { generateDraft } from '../../server/services/draftGenerator.js';
import { extractBasicTextInsights } from '../../server/services/textExtractor.js';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_UPLOAD_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/csv',
]);

const SECURITY_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cache-Control': 'no-store',
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: SECURITY_HEADERS,
  });
}

async function readJsonBody(request) {
  const raw = await request.text();
  if (raw.length > 512 * 1024) {
    return { error: 'Request payload too large.', status: 413 };
  }
  try {
    return { data: JSON.parse(raw || '{}') };
  } catch {
    return { error: 'Invalid JSON request body.', status: 400 };
  }
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const subPath = url.pathname.replace(/^\/api\/?/, '');

  // --- GET /api/health ---
  if (method === 'GET' && subPath === 'health') {
    const geminiReady = isGeminiConfigured(env);
    const searchReady = isWebSearchConfigured(env);
    return jsonResponse({
      ok: true,
      service: 'CivicLens AI API (Cloudflare Pages Functions)',
      timestamp: new Date().toISOString(),
      ai: {
        geminiConfigured: geminiReady,
        model: geminiReady ? getGeminiModelName(env) : null,
        mode: geminiReady ? 'gemini-live' : 'local-rules',
        visionSupported: geminiReady,
        chatSupported: geminiReady,
        fallbackAvailable: true,
      },
      search: {
        liveWebConfigured: searchReady,
        provider: searchReady ? 'tavily-official-domains' : 'curated-registry-only',
      },
      maps: {
        provider: 'openstreetmap-leaflet',
        apiKeyRequired: false,
      },
      sources: {
        count: CIVIC_SOURCES.length,
        ...REGISTRY_METADATA,
      },
      persistence: {
        mode: 'browser-local-storage',
        cloudSynced: false,
      },
    });
  }

  // --- GET /api/civic/sources ---
  if (method === 'GET' && subPath === 'civic/sources') {
    const query = String(url.searchParams.get('q') || '').trim();
    const category = String(url.searchParams.get('category') || '').trim();
    const location = String(url.searchParams.get('location') || '').trim();
    const rawLimit = Number(url.searchParams.get('limit') || 20);
    const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(rawLimit, 30)) : 20;

    if (!query && (!category || category === 'all') && !location) {
      return jsonResponse({
        sources: CIVIC_SOURCES.slice(0, limit),
        total: CIVIC_SOURCES.length,
        registry: REGISTRY_METADATA,
        message: 'Showing curated official sources for Kolkata, West Bengal, and India.',
      });
    }

    const results = searchSources({
      query,
      category: category === 'all' ? '' : category,
      location,
      limit,
    });

    return jsonResponse({
      sources: results,
      total: results.length,
      registry: REGISTRY_METADATA,
      message:
        results.length === 0
          ? 'No matching source found in our curated MVP registry. Verify directly on wb.gov.in or india.gov.in.'
          : undefined,
    });
  }

  // --- GET /api/civic/search-live ---
  if (method === 'GET' && subPath === 'civic/search-live') {
    const query = String(url.searchParams.get('q') || '').trim();
    const location = String(url.searchParams.get('location') || '').trim();
    const result = await searchOfficialWeb({ query, location, maxResults: 5, env });
    return jsonResponse(result);
  }

  // --- POST /api/civic/analyze ---
  if (method === 'POST' && subPath === 'civic/analyze') {
    const bodyRes = await readJsonBody(request);
    if (bodyRes.error) return jsonResponse({ error: bodyRes.error }, bodyRes.status);

    const parsed = AnalyzeRequestSchema.safeParse(bodyRes.data);
    if (!parsed.success) {
      return jsonResponse(
        {
          error: 'Validation failed',
          details: parsed.error.issues.map((i) => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
        400
      );
    }

    const input = parsed.data;
    if (isGeminiConfigured(env)) {
      try {
        const result = await analyzeWithGemini({ ...input, env });
        return jsonResponse({ result });
      } catch (err) {
        console.error('[CivicLens Edge] Gemini analyze failed:', err?.message || 'unknown');
        const fallback = runLocalAnalysis(input);
        return jsonResponse({
          result: {
            ...fallback,
            fallbackUsed: true,
            fallbackReason:
              'Live Gemini AI returned an error or timed out. Showing verified rule-based local analysis so you can continue working.',
            upstreamErrorType: err?.name === 'TimeoutError' ? 'timeout' : 'ai_unavailable',
          },
        });
      }
    }

    return jsonResponse({ result: runLocalAnalysis(input) });
  }

  // --- POST /api/civic/chat ---
  if (method === 'POST' && subPath === 'civic/chat') {
    const bodyRes = await readJsonBody(request);
    if (bodyRes.error) return jsonResponse({ error: bodyRes.error }, bodyRes.status);

    const parsed = ChatRequestSchema.safeParse(bodyRes.data);
    if (!parsed.success) {
      return jsonResponse(
        {
          error: 'Validation failed',
          details: parsed.error.issues.map((i) => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
        400
      );
    }

    const { question, language, issueContext, history } = parsed.data;
    if (isGeminiConfigured(env)) {
      try {
        const reply = await chatWithGemini({ question, language, issueContext, history, env });
        return jsonResponse({ reply });
      } catch (err) {
        console.error('[CivicLens Edge] Gemini chat failed:', err?.message || 'unknown');
        return jsonResponse(
          {
            error:
              'Live AI follow-up chat is temporarily unavailable or timed out. Review the verified official portal links above or retry.',
            upstreamErrorType: err?.name === 'TimeoutError' ? 'timeout' : 'ai_unavailable',
          },
          502
        );
      }
    }

    const matched = searchSources({
      query: `${issueContext?.description || ''} ${question}`,
      category: issueContext?.category === 'auto' ? '' : issueContext?.category || '',
      location: issueContext?.location || '',
      limit: 2,
    });
    const top = matched[0];
    const localAnswer = top
      ? `Live follow-up chat requires GEMINI_API_KEY in Cloudflare Pages Secrets. Based on our verified registry for "${question}", the closest official source is ${top.title} (${top.issuingOrganization}): ${top.url}. ${top.requiredInfoHint?.[0] ? `Helpful detail: ${top.requiredInfoHint[0]}.` : ''} (${top.limitations})`
      : 'Live follow-up chat requires GEMINI_API_KEY in Cloudflare Pages Secrets. No additional source matched in our curated MVP registry — verify directly on wb.gov.in or india.gov.in.';

    return jsonResponse({
      reply: {
        answer: localAnswer,
        engineMode: 'local-rules',
        engineLabel: 'Local Source Lookup (GEMINI_API_KEY not configured)',
        citedSources: matched.map((s) => ({
          id: s.id,
          title: s.title,
          url: s.url,
          issuingOrganization: s.issuingOrganization,
        })),
        createdAt: new Date().toISOString(),
      },
    });
  }

  // --- POST /api/civic/explain-doc ---
  if (method === 'POST' && subPath === 'civic/explain-doc') {
    let formData;
    try {
      formData = await request.formData();
    } catch {
      return jsonResponse({ error: 'Invalid multipart upload.' }, 400);
    }

    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return jsonResponse({ error: 'Please select a file to upload.' }, 400);
    }

    const mimetype = file.type || '';
    if (!ALLOWED_UPLOAD_TYPES.has(mimetype)) {
      return jsonResponse(
        {
          error: `Unsupported file type "${mimetype}". Allowed types: JPEG, PNG, WEBP, PDF, TXT, CSV.`,
        },
        400
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return jsonResponse(
        { error: 'File exceeds the 5 MB upload limit. Please compress or choose a smaller file.' },
        413
      );
    }

    const rawLang = String(formData.get('language') || 'en');
    const language = ALLOWED_LANGUAGES.includes(rawLang) ? rawLang : 'en';
    const userNote = String(formData.get('note') || '').trim().slice(0, 600);
    const safeFileName = String(file.name || 'upload').replace(/.*[\\/]/, '').slice(0, 120);
    const bytes = new Uint8Array(await file.arrayBuffer());

    if (mimetype.startsWith('text/')) {
      const textContent = new TextDecoder('utf-8', { fatal: false })
        .decode(bytes)
        .replace(/\u0000/g, '')
        .trim();
      if (!textContent) {
        return jsonResponse({ error: 'The uploaded text file appears to be empty.' }, 400);
      }

      if (isGeminiConfigured(env)) {
        try {
          const result = await analyzeDocumentWithGemini({
            buffer: bytes,
            mimeType: mimetype,
            fileName: safeFileName,
            userNote,
            language,
            env,
          });
          return jsonResponse({ result });
        } catch (err) {
          console.error('[CivicLens Edge] Gemini text doc failed:', err?.message || 'unknown');
        }
      }

      const extracted = extractBasicTextInsights(textContent);
      const localAnalysis = runLocalAnalysis({
        description: textContent.slice(0, 1200),
        language,
        hasAttachment: true,
      });

      return jsonResponse({
        result: {
          engineMode: 'local-rules',
          engineLabel: 'Local Text Extraction (GEMINI_API_KEY not configured)',
          fileName: safeFileName,
          mimeType: mimetype,
          sizeBytes: file.size,
          detectedType: 'Uploaded Text Document / Notice',
          mainPurpose: localAnalysis.summary,
          summary: localAnalysis.summary,
          visiblyPresentFacts:
            extracted.visiblyPresentFacts.length > 0
              ? extracted.visiblyPresentFacts
              : ['Readable text extracted locally.'],
          importantDates: extracted.importantDates,
          requiredActions: extracted.requiredActions,
          requiredDocumentsMentioned: extracted.requiredDocumentsMentioned,
          difficultTermsExplained: extracted.difficultTermsExplained,
          importantConditions: [],
          inferredGuidance: [
            localAnalysis.plainLanguageExplanation,
            'Always review every extracted line against the original official document.',
          ],
          missingOrUnclearDetails: [
            'Deep AI interpretation requires GEMINI_API_KEY in Cloudflare Pages Secrets.',
          ],
          recommendedCategory: localAnalysis.detectedCategory,
          suggestedUserPrompt: textContent.slice(0, 350),
          cautionNote:
            'Local extraction uses simple pattern matching and cannot authenticate official notices.',
          disclaimer: 'Processed strictly in memory — NOT saved on the server.',
        },
      });
    }

    if (isGeminiConfigured(env)) {
      try {
        const result = await analyzeDocumentWithGemini({
          buffer: bytes,
          mimeType: mimetype,
          fileName: safeFileName,
          userNote,
          language,
          env,
        });
        return jsonResponse({ result });
      } catch (err) {
        console.error('[CivicLens Edge] Gemini multimodal failed:', err?.message || 'unknown');
        return jsonResponse(
          {
            error:
              'Live vision/document analysis failed or timed out. Your file passed validation — describe key details manually in Civic Assistant.',
            upstreamErrorType: err?.name === 'TimeoutError' ? 'timeout' : 'ai_unavailable',
          },
          502
        );
      }
    }

    return jsonResponse({
      result: {
        engineMode: 'local-rules',
        engineLabel: 'File Validated (Vision/Doc AI Key Not Configured)',
        fileName: safeFileName,
        mimeType: mimetype,
        sizeBytes: file.size,
        detectedType: mimetype.startsWith('image/')
          ? 'Civic Photograph (not visually inspected)'
          : 'PDF Document (not OCR-extracted)',
        mainPurpose: 'File validation complete — awaiting Gemini API configuration.',
        summary:
          'Your file passed type and size validation and was NOT stored. Because GEMINI_API_KEY is not configured in Cloudflare Pages Secrets, CivicLens AI did NOT inspect its visual contents.',
        visiblyPresentFacts: [
          `File name: ${safeFileName}`,
          `File type: ${mimetype}`,
          `File size: ${(file.size / 1024).toFixed(1)} KB`,
        ],
        importantDates: [],
        requiredActions: [],
        requiredDocumentsMentioned: [],
        difficultTermsExplained: [],
        importantConditions: [],
        inferredGuidance: [
          'Configure GEMINI_API_KEY in Cloudflare Pages Secrets to enable live Vision AI and PDF explanation.',
        ],
        missingOrUnclearDetails: ['Visual content was not read automatically in local mode.'],
        recommendedCategory: 'general',
        suggestedUserPrompt: userNote || '',
        cautionNote:
          'CivicLens AI never fabricates what appears inside an uninspected photo or PDF.',
        disclaimer: 'Processed strictly in memory — NOT saved.',
      },
    });
  }

  // --- POST /api/civic/draft ---
  if (method === 'POST' && subPath === 'civic/draft') {
    const bodyRes = await readJsonBody(request);
    if (bodyRes.error) return jsonResponse({ error: bodyRes.error }, bodyRes.status);

    const parsed = DraftRequestSchema.safeParse(bodyRes.data);
    if (!parsed.success) {
      return jsonResponse(
        {
          error: 'Validation failed',
          details: parsed.error.issues.map((i) => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
        400
      );
    }

    return jsonResponse({ draft: generateDraft(parsed.data) });
  }

  // --- /api/reports (edge deployment has no local filesystem DB; signal clean local fallback) ---
  if (subPath === 'reports' || subPath.startsWith('reports/')) {
    return jsonResponse(
      {
        error:
          'Cloud report storage is not configured on this Cloudflare Pages deployment. Saving reports locally in your browser.',
        storageMode: 'browser-local-storage',
      },
      501
    );
  }

  return jsonResponse({ error: 'API endpoint not found.' }, 404);
}
