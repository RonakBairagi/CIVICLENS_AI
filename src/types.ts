export type Language = 'en' | 'hi' | 'bn';

export type CivicCategory =
  | 'auto'
  | 'roads'
  | 'waste'
  | 'drainage'
  | 'streetlights'
  | 'services'
  | 'schemes'
  | 'documentation'
  | 'general';

export type ConcreteCategory = Exclude<CivicCategory, 'auto'>;

export type CivicIntent =
  | 'civic_complaint'
  | 'service_navigation'
  | 'scheme_discovery'
  | 'general_info';

export type DocumentType =
  | 'complaint'
  | 'enquiry'
  | 'application-letter'
  | 'clarification-request'
  | 'issue-summary'
  | 'action-checklist';

export type DraftTone = 'formal' | 'concise' | 'polite-urgent' | 'simple';

export type ReportStatus =
  | 'draft'
  | 'ready_to_submit'
  | 'submitted_externally'
  | 'resolved'
  | 'archived';

export interface SourceChannel {
  label: string;
  value: string;
}

export interface CivicSource {
  id: string;
  title: string;
  issuingOrganization: string;
  url: string;
  portalHomeUrl?: string;
  geographicScope: string[];
  jurisdictionLabel: string;
  categories: string[];
  keywords: string[];
  sourceType: string;
  summary: string;
  channels: SourceChannel[];
  requiredInfoHint: string[];
  lastVerified: string;
  limitations: string;
  matchScore?: number;
  matchReasons?: string[];
  scopeWarning?: string | null;
}

export interface LiveWebResult {
  id: string;
  title: string;
  url: string;
  snippet: string;
  domain: string;
  sourceOrigin: string;
  retrievedAt: string;
}

export interface ActionReadinessCriterion {
  id: string;
  label: string;
  met: boolean;
  note: string;
  optional?: boolean;
}

export interface ActionReadiness {
  level: 'ready' | 'partial' | 'needs_info';
  label: string;
  score: number;
  metCount: number;
  totalRequired: number;
  criteria: ActionReadinessCriterion[];
  disclaimer: string;
}

export interface CivicAnalysisResult {
  engineMode: 'gemini-live' | 'local-rules' | 'manual';
  engineLabel: string;
  engineNotice: string;
  cachedResponse?: boolean;
  fallbackUsed?: boolean;
  fallbackReason?: string;
  upstreamErrorType?: string;
  language: Language;
  mainConcern: string;
  detectedCategory: ConcreteCategory;
  intent: CivicIntent;
  recommendedDocumentType: DocumentType;
  summary: string;
  plainLanguageExplanation: string;
  likelyDepartment: string;
  userProvidedFacts: string[];
  missingInformation: string[];
  actionPlan: { step: string; detail: string }[];
  documentsChecklist: string[];
  limitations: string[];
  citedSourceIds: string[];
  verifiedSources: CivicSource[];
  liveWebResults?: LiveWebResult[];
  liveWebStatus?: 'ok' | 'empty' | 'active' | 'error' | 'unconfigured' | 'auth_error' | 'rate_limited' | 'timeout' | 'server_error' | 'bad_request' | 'network_error';
  liveWebMessage?: string;
  nextRecommendedAction: string;
  needsClarification: boolean;
  clarifyingQuestions: string[];
  actionReadiness: ActionReadiness;
  aiDisclaimer: string;
  generatedAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  engineMode?: 'gemini-live' | 'local-rules';
  engineLabel?: string;
  citedSources?: Array<{
    id: string;
    title: string;
    url: string;
    issuingOrganization: string;
  }>;
  createdAt: string;
}

export interface DocumentAnalysisResult {
  engineMode: 'gemini-live' | 'local-rules';
  engineLabel: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  detectedType: string;
  mainPurpose?: string;
  summary: string;
  visiblyPresentFacts: string[];
  importantDates?: string[];
  requiredActions?: string[];
  requiredDocumentsMentioned: string[];
  difficultTermsExplained?: Array<{ term: string; meaning: string }>;
  importantConditions?: string[];
  inferredGuidance: string[];
  missingOrUnclearDetails: string[];
  recommendedCategory: ConcreteCategory;
  suggestedUserPrompt: string;
  cautionNote: string;
  disclaimer: string;
}

export interface GeneratedDraft {
  documentType: DocumentType;
  tone?: DraftTone;
  language?: Language;
  subject: string;
  content: string;
  placeholdersDetected?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CivicReport {
  id: string;
  isSample?: boolean;
  isLocalOnly?: boolean;
  title: string;
  category: string;
  intent: CivicIntent;
  description: string;
  location: string;
  language: Language;
  status: ReportStatus;
  summary: string;
  engineMode: 'gemini-live' | 'local-rules' | 'manual';
  sourceIds: string[];
  verifiedSources?: CivicSource[];
  generatedDraft?: GeneratedDraft;
  attachmentMeta?: {
    name: string;
    mimeType: string;
    sizeBytes: number;
  };
  createdAt: string;
  updatedAt: string;
}

export type ServiceHealthState = 'ready' | 'configured' | 'not_configured' | 'error' | 'fallback';

export interface HealthResponse {
  ok: boolean;
  service: string;
  probed?: boolean;
  timestamp: string;
  ai: {
    geminiConfigured: boolean;
    status?: ServiceHealthState;
    message?: string;
    model: string | null;
    mode: 'gemini-live' | 'local-rules';
    visionSupported: boolean;
    chatSupported?: boolean;
    fallbackAvailable: boolean;
  };
  search?: {
    liveWebConfigured: boolean;
    status?: ServiceHealthState;
    message?: string;
    provider: string;
    envVarDetected?: string | null;
  };
  maps?: {
    provider: string;
    status?: ServiceHealthState;
    apiKeyRequired: boolean;
  };
  sources: {
    count: number;
    version: string;
    scopeDescription: string;
    isComprehensive: boolean;
    lastReviewed: string;
  };
  persistence: {
    mode: string;
    cloudSynced: boolean;
  };
}
