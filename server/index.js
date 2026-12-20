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
  CreateReportSchema,
  DraftRequestSchema,
  UpdateReportSchema,
  ALLOWED_LANGUAGES,
} from './services/schemas.js';
import { runLocalAnalysis } from './services/localAnalyzer.js';
import {
  analyzeDocumentWithGemini,
  analyzeWithGemini,
  getGeminiModelName,
  isGeminiConfigured,
} from './services/geminiService.js';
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

export function createApp() {
  const app = express();

  // Security headers (lightweight, zero extra deps)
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
    res.json({
      ok: true,
      service: 'CivicLens AI API',
      timestamp: new Date().toISOString(),
      ai: {
        geminiConfigured: geminiReady,
        model: geminiReady ? getGeminiModelName() : null,
        mode: geminiReady ? 'gemini-live' : 'local-rules',
        visionSupported: geminiReady,
        fallbackAvailable: true,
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

  // --- Official Source Retrieval ---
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
    const useGemini = isGeminiConfigured();

    if (useGemini) {
      try {
        const result = await analyzeWithGemini(input);
        return res.json({ result });
      } catch (err) {
        console.error('[CivicLens API] Live Gemini analysis failed, falling back cleanly:', err.message);
        const fallback = runLocalAnalysis(input);
        return res.json({
          result: {
            ...fallback,
            fallbackUsed: true,
            fallbackReason:
              'Live AI service returned an error or timed out. Showing verified rule-based local analysis instead so you can continue working.',
            upstreamErrorType: err.name === 'TimeoutError' ? 'timeout' : 'ai_unavailable',
          },
        });
      }
    }

    const result = runLocalAnalysis(input);
    return res.json({ result });
  });

  // --- Document / Image Upload Explainer (memory-only, no disk persistence) ---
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

      // Plain text files can always be locally excerpted & analyzed safely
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

        // Transparent local text fallback
        const localLines = textContent
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 6)
          .map((l) => (l.length > 180 ? `${l.slice(0, 177)}…` : l));

        const localAnalysis = runLocalAnalysis({
          description: textContent.slice(0, 1200),
          language,
          hasAttachment: true,
        });

        return res.json({
          result: {
            engineMode: 'local-rules',
            engineLabel: 'Local Text Preview (Gemini API not configured)',
            fileName: safeFileName,
            mimeType: mimetype,
            sizeBytes: size,
            detectedType: 'Uploaded Text Document',
            summary: localAnalysis.summary,
            visiblyPresentFacts: localLines.length > 0 ? localLines : ['Readable text extracted locally.'],
            inferredGuidance: [
              localAnalysis.plainLanguageExplanation,
              'Review every extracted line carefully — avoid sharing private IDs or OTPs.',
            ],
            requiredDocumentsMentioned: [],
            missingOrUnclearDetails: [
              'Live AI document summarization is off until GEMINI_API_KEY is configured in .env.',
            ],
            recommendedCategory: localAnalysis.detectedCategory,
            suggestedUserPrompt: textContent.slice(0, 350),
            cautionNote:
              'This preview uses local text reading only. It cannot authenticate official notices or guarantee accuracy.',
            disclaimer:
              'Uploaded file was processed in memory and NOT saved on the server.',
          },
        });
      }

      // Images and PDFs require Gemini multimodal vision/doc understanding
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
              'Live vision/document analysis failed or timed out. Your file was validated and accepted, and you can still describe it manually in the civic intake form.',
            fileAccepted: { fileName: safeFileName, mimeType: mimetype, sizeBytes: size },
            upstreamErrorType: err.name === 'TimeoutError' ? 'timeout' : 'ai_unavailable',
          });
        }
      }

      // No API key: clearly inform user (do NOT fabricate vision results!)
      return res.json({
        result: {
          engineMode: 'local-rules',
          engineLabel: 'File Validated (Vision AI Key Not Configured)',
          fileName: safeFileName,
          mimeType: mimetype,
          sizeBytes: size,
          detectedType: mimetype.startsWith('image/') ? 'Civic Photograph (not visually inspected)' : 'PDF Document (not OCR-extracted)',
          summary:
            'Your file passed type and size validation and is held only in memory for this request. Because GEMINI_API_KEY is not configured, CivicLens AI did NOT inspect the visual contents of this image/PDF.',
          visiblyPresentFacts: [
            `File name: ${safeFileName}`,
            `File type: ${mimetype}`,
            `File size: ${(size / 1024).toFixed(1)} KB`,
          ],
          inferredGuidance: [
            'To enable real image & scanned-notice understanding, add a free-tier Google AI Studio GEMINI_API_KEY to your server .env file.',
            'You can still attach this reference and describe what you see manually in the form below.',
          ],
          requiredDocumentsMentioned: [],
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

  // --- Editable Complaint / Application Draft Generator ---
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

  // Unknown API route handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve built frontend in production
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

// Start server only when executed directly (so tests can import createApp cleanly)
const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  const port = Number(process.env.PORT || 3001);
  const app = createApp();
  app.listen(port, () => {
    console.log(
      `CivicLens AI API listening on http://localhost:${port} (AI mode: ${
        isGeminiConfigured() ? `gemini-live:${getGeminiModelName()}` : 'local-rules'
      })`
    );
  });
}
