import { z } from 'zod';

export const ALLOWED_CATEGORIES = [
  'auto',
  'roads',
  'waste',
  'drainage',
  'streetlights',
  'services',
  'schemes',
  'documentation',
  'general',
];

export const ALLOWED_LANGUAGES = ['en', 'hi', 'bn'];

export const ALLOWED_DOC_TYPES = [
  'complaint',
  'enquiry',
  'application-letter',
  'clarification-request',
  'issue-summary',
  'action-checklist',
];

export const ALLOWED_TONES = ['formal', 'concise', 'polite-urgent', 'simple'];

export const ALLOWED_REPORT_STATUSES = [
  'draft',
  'ready_to_submit',
  'submitted_externally',
  'resolved',
  'archived',
];

export const AnalyzeRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(6, 'Please enter at least 6 characters describing your civic issue or question.')
    .max(3000, 'Description must be 3000 characters or fewer.'),
  category: z.enum(ALLOWED_CATEGORIES).optional().default('auto'),
  location: z.string().trim().max(240).optional().default(''),
  language: z.enum(ALLOWED_LANGUAGES).optional().default('en'),
  hasAttachment: z.boolean().optional().default(false),
  attachmentSummary: z.string().trim().max(1500).optional().default(''),
});

export const ChatRequestSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, 'Please enter a follow-up question.')
    .max(1200, 'Follow-up question must be 1200 characters or fewer.'),
  language: z.enum(ALLOWED_LANGUAGES).optional().default('en'),
  issueContext: z
    .object({
      description: z.string().max(2000).optional().default(''),
      category: z.string().max(80).optional().default('general'),
      location: z.string().max(240).optional().default(''),
      summary: z.string().max(800).optional().default(''),
      likelyDepartment: z.string().max(250).optional().default(''),
      sourceIds: z.array(z.string().max(80)).max(6).optional().default([]),
    })
    .optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1500),
      })
    )
    .max(10)
    .optional()
    .default([]),
});

export const DraftRequestSchema = z.object({
  documentType: z.enum(ALLOWED_DOC_TYPES).default('complaint'),
  tone: z.enum(ALLOWED_TONES).optional().default('formal'),
  language: z.enum(ALLOWED_LANGUAGES).optional().default('en'),
  issueSummary: z.string().trim().min(5).max(1000),
  description: z.string().trim().min(5).max(3000),
  category: z.string().trim().max(80).optional().default('general'),
  location: z.string().trim().max(240).optional().default(''),
  incidentDate: z.string().trim().max(60).optional().default(''),
  departmentName: z.string().trim().max(200).optional().default(''),
  sourceUrl: z.string().trim().max(300).optional().default(''),
  attachmentNote: z.string().trim().max(300).optional().default(''),
  additionalNotes: z.string().trim().max(1000).optional().default(''),
});

export const CreateReportSchema = z.object({
  title: z.string().trim().min(3).max(180),
  category: z.string().trim().min(2).max(60),
  intent: z
    .enum(['civic_complaint', 'service_navigation', 'scheme_discovery', 'general_info'])
    .default('civic_complaint'),
  description: z.string().trim().min(5).max(3000),
  location: z.string().trim().max(240).optional().default(''),
  language: z.enum(ALLOWED_LANGUAGES).optional().default('en'),
  status: z.enum(ALLOWED_REPORT_STATUSES).optional().default('draft'),
  summary: z.string().trim().max(1000).optional().default(''),
  engineMode: z.enum(['gemini-live', 'local-rules', 'manual']).optional().default('local-rules'),
  sourceIds: z.array(z.string().max(80)).max(10).optional().default([]),
  generatedDraft: z
    .object({
      documentType: z.enum(ALLOWED_DOC_TYPES),
      tone: z.enum(ALLOWED_TONES).optional(),
      subject: z.string().max(300),
      content: z.string().max(8000),
      createdAt: z.string().optional(),
    })
    .optional(),
  analysisSnapshot: z.record(z.string(), z.any()).optional(),
  attachmentMeta: z
    .object({
      name: z.string().max(200),
      mimeType: z.string().max(100),
      sizeBytes: z.number().nonnegative(),
    })
    .optional(),
});

export const UpdateReportSchema = z.object({
  title: z.string().trim().min(3).max(180).optional(),
  status: z.enum(ALLOWED_REPORT_STATUSES).optional(),
  location: z.string().trim().max(240).optional(),
  generatedDraft: z
    .object({
      documentType: z.enum(ALLOWED_DOC_TYPES),
      tone: z.enum(ALLOWED_TONES).optional(),
      subject: z.string().max(300),
      content: z.string().max(8000),
      updatedAt: z.string().optional(),
    })
    .optional(),
});

export const StructuredAnalysisOutputSchema = z.object({
  mainConcern: z.string().min(3).max(300),
  detectedCategory: z.enum([
    'roads',
    'waste',
    'drainage',
    'streetlights',
    'services',
    'schemes',
    'documentation',
    'general',
  ]),
  intent: z.enum(['civic_complaint', 'service_navigation', 'scheme_discovery', 'general_info']),
  recommendedDocumentType: z.enum(ALLOWED_DOC_TYPES),
  summary: z.string().min(5).max(800),
  plainLanguageExplanation: z.string().min(10).max(2000),
  likelyDepartment: z.string().min(2).max(250),
  userProvidedFacts: z.array(z.string().max(300)).max(10),
  missingInformation: z.array(z.string().max(300)).max(8),
  actionPlan: z
    .array(
      z.object({
        step: z.string().min(3).max(300),
        detail: z.string().max(600),
      })
    )
    .min(1)
    .max(8),
  documentsChecklist: z.array(z.string().max(300)).max(10),
  limitations: z.array(z.string().max(400)).max(8),
  citedSourceIds: z.array(z.string().max(80)).max(6),
  nextRecommendedAction: z.string().min(5).max(400),
  needsClarification: z.boolean(),
  clarifyingQuestions: z.array(z.string().max(250)).max(4),
});

export const DocumentAnalysisOutputSchema = z.object({
  detectedType: z.string().min(2).max(160),
  mainPurpose: z.string().min(3).max(400).optional().default(''),
  summary: z.string().min(5).max(1000),
  visiblyPresentFacts: z.array(z.string().max(400)).max(12),
  importantDates: z.array(z.string().max(200)).max(10).optional().default([]),
  requiredActions: z.array(z.string().max(300)).max(10).optional().default([]),
  requiredDocumentsMentioned: z.array(z.string().max(300)).max(10),
  difficultTermsExplained: z
    .array(
      z.object({
        term: z.string().max(100),
        meaning: z.string().max(300),
      })
    )
    .max(8)
    .optional()
    .default([]),
  importantConditions: z.array(z.string().max(300)).max(8).optional().default([]),
  inferredGuidance: z.array(z.string().max(400)).max(8),
  missingOrUnclearDetails: z.array(z.string().max(300)).max(8),
  recommendedCategory: z.enum([
    'roads',
    'waste',
    'drainage',
    'streetlights',
    'services',
    'schemes',
    'documentation',
    'general',
  ]),
  suggestedUserPrompt: z.string().max(500),
  cautionNote: z.string().max(400),
});
