import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

import {
  CIVIC_SOURCES,
  REGISTRY_METADATA,
  searchSources,
  getSourcesByIds,
} from './data/sources.js';
import {
  AnalyzeRequestSchema,
  ChatRequestSchema,
  CreateReportSchema,
  DraftRequestSchema,
  UpdateReportSchema,
  ALLOWED_LANGUAGES,
} from './services/schemas.js';
import { runLocalAnalysis } from './services/localAnalyzer.js';
import {
  analyzeDocumentWithGemini,
  analyzeWithGemini,
  chatWithGemini,
  getGeminiModelName,
  isGeminiConfigured,
} from './services/geminiService.js';
import { isWebSearchConfigured, searchOfficialWeb } from './services/webSearchService.js';
import { generateDraft } from './services/draftGenerator.js';
import {
  createReport,
  deleteReport,
  getReportById,
  listReports,
  updateReport,
} from './services/reportStore.js';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_UPLOAD_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/csv',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_UPLOAD_TYPES.has(file.mimetype)) {
      const err = new Error(
        `Unsupported file type "${file.mimetype}". Allowed types: JPEG, PNG, WEBP, PDF, TXT, CSV.`
      );
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

function extractBasicTextInsights(textContent = '') {
  const dateRegex =
    /\b(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})\b/gi;
  const importantDates = [...new Set(textContent.match(dateRegex) || [])].slice(0, 6);

  const lines = textContent
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const requiredActions = lines
    .filter((l) => /\b(submit|apply|visit|contact|pay|bring|verify|must|required|before|deadline|deposit)\b/i.test(l))
    .slice(0, 5)
    .map((l) => l.slice(0, 220));

  const requiredDocumentsMentioned = lines
    .filter((l) => /\b(certificate|card|proof|photo|receipt|deed|khatian|form|copy|id|document)\b/i.test(l))
    .slice(0, 5)
    .map((l) => l.slice(0, 220));

  const glossary = [
    { term: 'Khatian / ROR', meaning: 'Official land Record of Rights showing ownership/plot history in West Bengal.' },
    { term: 'Mutation', meaning: 'Official process of updating property/land ownership records after transfer.' },
    { term: 'Grievance / AIN', meaning: 'A system-generated complaint or Application Identification Number used to track status.' },
    { term: 'Ward / Borough', meaning: 'Local administrative division inside a municipal corporation (e.g., KMC Wards 1–144).' },
    { term: 'Empanelled Hospital', meaning: 'A hospital officially approved to provide cashless treatment under a health scheme.' },
  ];
  const difficultTermsExplained = glossary.filter((g) =>
    textContent.toLowerCase().includes(g.term.split(' ')[0].toLowerCase())
  );

  return {
    importantDates,
    requiredActions,
    requiredDocumentsMentioned,
    difficultTermsExplained,
    visiblyPresentFacts: lines.slice(0, 6).map((l) => (l.length > 180 ? `${l.slice(0, 177)}…` : l)),
  };
}

export function createApp() {
  const app = express();

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(cors({ origin: process.env.NODE_ENV === 'production' ? false : true }));
  app.use(express.json({ limit: '512kb' }));

  // --- Health & Capability Status (never exposes secrets) ---
  app.get('/api/health', (_req, res) => {
    const geminiReady = isGeminiConfigured();
    const searchReady = isWebSearchConfigured();
    res.json({
      ok: true,
      service: 'CivicLens AI API',
      timestamp: new Date().toISOString(),
      ai: {
        geminiConfigured: geminiReady,
        model: geminiReady ? getGeminiModelName() : null,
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
        mode: 'server-local-json',
        cloudSynced: false,
      },
    });
  });

  // --- Curated Official Source Retrieval ---
  app.get('/api/civic/sources', (req, res) => {
    const query = String(req.query.q || '').trim();
    const category = String(req.query.category || '').trim();
    const location = String(req.query.location || '').trim();
    const rawLimit = Number(req.query.limit || 20);
    const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(rawLimit, 30)) : 20;

    if (!query && (!category || category === 'all') && !location) {
      return res.json({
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

    res.json({
      sources: results,
      total: results.length,
      registry: REGISTRY_METADATA,
      message:
        results.length === 0
          ? 'No matching source found in our curated MVP registry. Verify directly on wb.gov.in or india.gov.in.'
          : undefined,
    });
  });

  // --- Optional Live Official-Domain Web Search (Tavily) ---
  app.get('/api/civic/search-live', async (req, res) => {
    const query = String(req.query.q || '').trim();
    const location = String(req.query.location || '').trim();
    const result = await searchOfficialWeb({ query, location, maxResults: 5 });
    res.json(result);
  });

  // --- Civic Intake & AI Explanation Engine ---
  app.post('/api/civic/analyze', async (req, res) => {
    const parsed = AnalyzeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }

    const input = parsed.data;

    if (isGeminiConfigured()) {
      try {
        const result = await analyzeWithGemini(input);
        return res.json({ result });
      } catch (err) {
        console.error('[CivicLens API] Live Gemini analysis failed, using fallback:', err.message);
        const fallback = runLocalAnalysis(input);
        return res.json({
          result: {
            ...fallback,
            fallbackUsed: true,
            fallbackReason:
              'Live Gemini AI returned an error or timed out. Showing verified rule-based local analysis so you can continue working.',
            upstreamErrorType: err.name === 'TimeoutError' ? 'timeout' : 'ai_unavailable',
          },
        });
      }
    }

    const result = runLocalAnalysis(input);
    return res.json({ result });
  });

  // --- Context-Aware Follow-Up Conversation ---
  app.post('/api/civic/chat', async (req, res) => {
    const parsed = ChatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }

    const { question, language, issueContext, history } = parsed.data;

    if (isGeminiConfigured()) {
      try {
        const reply = await chatWithGemini({ question, language, issueContext, history });
        return res.json({ reply });
      } catch (err) {
        console.error('[CivicLens API] Live Gemini chat failed:', err.message);
        return res.status(502).json({
          error:
            'Live AI follow-up chat is temporarily unavailable or timed out. Review the verified official portal links above or retry in a moment.',
          upstreamErrorType: err.name === 'TimeoutError' ? 'timeout' : 'ai_unavailable',
        });
      }
    }

    // Transparent local source-grounded fallback (never pretends to be live LLM chat)
    const matched = searchSources({
      query: `${issueContext?.description || ''} ${question}`,
      category: issueContext?.category === 'auto' ? '' : issueContext?.category || '',
      location: issueContext?.location || '',
      limit: 2,
    });
    const top = matched[0];
    const localAnswer = top
      ? `Live follow-up chat requires GEMINI_API_KEY in .env. Based on our verified registry for "${question}", the closest official source is ${top.title} (${top.issuingOrganization}): ${top.url}. ${top.requiredInfoHint?.[0] ? `Helpful detail: ${top.requiredInfoHint[0]}.` : ''} (${top.limitations})`
      : `Live follow-up chat requires GEMINI_API_KEY in .env. We could not match an additional official source in our curated MVP registry for that exact follow-up. Please verify directly on wb.gov.in or india.gov.in.`;

    return res.json({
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
  });

  // --- Document / Civic Photo Explainer (memory-only, no disk persistence) ---
  app.post('/api/civic/explain-doc', (req, res) => {
    upload.single('file')(req, res, async (uploadErr) => {
      if (uploadErr) {
        const status =
          uploadErr.code === 'LIMIT_FILE_SIZE' ? 413 : uploadErr.status || 400;
        const message =
          uploadErr.code === 'LIMIT_FILE_SIZE'
            ? 'File exceeds the 5 MB upload limit. Please compress or choose a smaller file.'
            : uploadErr.message;
        return res.status(status).json({ error: message });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'Please select a file to upload.' });
      }

      const rawLang = String(req.body?.language || 'en');
      const language = ALLOWED_LANGUAGES.includes(rawLang) ? rawLang : 'en';
      const userNote = String(req.body?.note || '').trim().slice(0, 600);
      const { buffer, mimetype, originalname, size } = req.file;
      const safeFileName = path.basename(originalname).slice(0, 120);

      if (mimetype.startsWith('text/')) {
        const textContent = buffer.toString('utf8').replace(/\u0000/g, '').trim();
        if (!textContent) {
          return res.status(400).json({
            error: 'The uploaded text file appears to be empty or unreadable.',
          });
        }

        if (isGeminiConfigured()) {
          try {
            const result = await analyzeDocumentWithGemini({
              buffer,
              mimeType: mimetype,
              fileName: safeFileName,
              userNote,
              language,
            });
            return res.json({ result });
          } catch (err) {
            console.error('[CivicLens API] Gemini text-doc analysis failed:', err.message);
          }
        }

        const extracted = extractBasicTextInsights(textContent);
        const localAnalysis = runLocalAnalysis({
          description: textContent.slice(0, 1200),
          language,
          hasAttachment: true,
        });

        return res.json({
          result: {
            engineMode: 'local-rules',
            engineLabel: 'Local Text Extraction (GEMINI_API_KEY not configured)',
            fileName: safeFileName,
            mimeType: mimetype,
            sizeBytes: size,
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
              'Deep AI interpretation is off until GEMINI_API_KEY is configured in .env.',
            ],
            recommendedCategory: localAnalysis.detectedCategory,
            suggestedUserPrompt: textContent.slice(0, 350),
            cautionNote:
              'Local extraction uses simple pattern matching and cannot authenticate official notices or guarantee accuracy.',
            disclaimer: 'Processed strictly in memory — NOT saved to server disk.',
          },
        });
      }

      if (isGeminiConfigured()) {
        try {
          const result = await analyzeDocumentWithGemini({
            buffer,
            mimeType: mimetype,
            fileName: safeFileName,
            userNote,
            language,
          });
          return res.json({ result });
        } catch (err) {
          console.error('[CivicLens API] Gemini multimodal analysis failed:', err.message);
          return res.status(502).json({
            error:
              'Live vision/document analysis failed or timed out. Your file passed validation — you can describe key details manually in Civic Assistant.',
            fileAccepted: { fileName: safeFileName, mimeType: mimetype, sizeBytes: size },
            upstreamErrorType: err.name === 'TimeoutError' ? 'timeout' : 'ai_unavailable',
          });
        }
      }

      return res.json({
        result: {
          engineMode: 'local-rules',
          engineLabel: 'File Validated (Vision/Doc AI Key Not Configured)',
          fileName: safeFileName,
          mimeType: mimetype,
          sizeBytes: size,
          detectedType: mimetype.startsWith('image/')
            ? 'Civic Photograph (not visually inspected)'
            : 'PDF Document (not OCR-extracted)',
          mainPurpose: 'File validation complete — awaiting Gemini API configuration for multimodal inspection.',
          summary:
            'Your file passed type and size validation and is held only in memory for this request. Because GEMINI_API_KEY is not configured, CivicLens AI did NOT inspect the visual contents of this image/PDF.',
          visiblyPresentFacts: [
            `File name: ${safeFileName}`,
            `File type: ${mimetype}`,
            `File size: ${(size / 1024).toFixed(1)} KB`,
          ],
          importantDates: [],
          requiredActions: [],
          requiredDocumentsMentioned: [],
          difficultTermsExplained: [],
          importantConditions: [],
          inferredGuidance: [
            'Add a free-tier Google AI Studio GEMINI_API_KEY to your server .env file to enable real Vision AI and PDF explanation.',
            'You can still describe visible details manually in Civic Assistant.',
          ],
          missingOrUnclearDetails: [
            'Visual content has not been read automatically in local mode.',
          ],
          recommendedCategory: 'general',
          suggestedUserPrompt: userNote || '',
          cautionNote:
            'CivicLens AI never fabricates what appears inside an uninspected photo or PDF. Your file was NOT stored on disk.',
          disclaimer:
            'Configure GEMINI_API_KEY on the server to unlock live multimodal photo and PDF understanding.',
        },
      });
    });
  });

  // --- Editable Complaint / Application / Summary / Checklist Generator ---
  app.post('/api/civic/draft', (req, res) => {
    const parsed = DraftRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }

    const draft = generateDraft(parsed.data);
    res.json({ draft });
  });

  // --- Personal Report History CRUD ---
  app.get('/api/reports', async (req, res) => {
    try {
      const includeSamples = req.query.includeSamples !== 'false';
      const status = String(req.query.status || '');
      const category = String(req.query.category || '');
      const query = String(req.query.q || '');
      const data = await listReports({ includeSamples, status, category, query });

      const enriched = data.reports.map((report) => ({
        ...report,
        verifiedSources: getSourcesByIds(report.sourceIds || []),
      }));

      res.json({ ...data, reports: enriched });
    } catch (err) {
      console.error('[CivicLens API] Failed to list reports:', err.message);
      res.status(500).json({ error: 'Unable to load reports from storage.' });
    }
  });

  app.get('/api/reports/:id', async (req, res) => {
    try {
      const report = await getReportById(req.params.id);
      if (!report) {
        return res.status(404).json({ error: 'Report not found.' });
      }
      res.json({
        report: {
          ...report,
          verifiedSources: getSourcesByIds(report.sourceIds || []),
        },
      });
    } catch (err) {
      console.error('[CivicLens API] Failed to read report:', err.message);
      res.status(500).json({ error: 'Unable to load report.' });
    }
  });

  app.post('/api/reports', async (req, res) => {
    const parsed = CreateReportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid report payload',
        details: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    try {
      const saved = await createReport(parsed.data);
      res.status(201).json({
        report: {
          ...saved,
          verifiedSources: getSourcesByIds(saved.sourceIds || []),
        },
      });
    } catch (err) {
      console.error('[CivicLens API] Failed to save report:', err.message);
      res.status(500).json({ error: 'Unable to save report.' });
    }
  });

  app.patch('/api/reports/:id', async (req, res) => {
    const parsed = UpdateReportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid update payload',
        details: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    try {
      const updated = await updateReport(req.params.id, parsed.data);
      if (updated?.error === 'sample_readonly') {
        return res.status(403).json({
          error: 'Example records are read-only. Create your own report to edit or track it.',
        });
      }
      if (!updated) {
        return res.status(404).json({ error: 'Report not found.' });
      }
      res.json({
        report: {
          ...updated,
          verifiedSources: getSourcesByIds(updated.sourceIds || []),
        },
      });
    } catch (err) {
      console.error('[CivicLens API] Failed to update report:', err.message);
      res.status(500).json({ error: 'Unable to update report.' });
    }
  });

  app.delete('/api/reports/:id', async (req, res) => {
    try {
      const result = await deleteReport(req.params.id);
      if (result?.error === 'sample_readonly') {
        return res.status(403).json({
          error: 'Example records cannot be deleted.',
        });
      }
      if (!result) {
        return res.status(404).json({ error: 'Report not found.' });
      }
      res.json({ deleted: true, id: req.params.id });
    } catch (err) {
      console.error('[CivicLens API] Failed to delete report:', err.message);
      res.status(500).json({ error: 'Unable to delete report.' });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  const port = Number(process.env.PORT || 3001);
  const app = createApp();
  app.listen(port, () => {
    console.log(
      `CivicLens AI API listening on http://localhost:${port} (AI: ${
        isGeminiConfigured() ? `gemini-live:${getGeminiModelName()}` : 'local-rules'
      } | Live Search: ${isWebSearchConfigured() ? 'tavily' : 'curated-only'})`
    );
  });
}
