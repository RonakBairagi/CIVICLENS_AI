import type {
  ChatMessage,
  CivicAnalysisResult,
  CivicCategory,
  CivicReport,
  CivicSource,
  DocumentAnalysisResult,
  DocumentType,
  DraftTone,
  GeneratedDraft,
  HealthResponse,
  Language,
  LiveWebResult,
  ReportStatus,
} from '../types';

const LOCAL_REPORTS_KEY = 'civiclens_local_fallback_reports_v1';

const FALLBACK_SAMPLE_REPORTS: CivicReport[] = [
  {
    id: 'sample-kmc-road-01',
    isSample: true,
    title: '[Example] Broken road surface near Gariahat crossing',
    category: 'roads',
    intent: 'civic_complaint',
    description:
      'There are multiple deep potholes near the footpath side of the road creating risk for two-wheelers and pedestrians after rain.',
    location: 'Gariahat, Kolkata (KMC area)',
    language: 'en',
    status: 'ready_to_submit',
    summary:
      'Road/pothole repair issue matched to Kolkata Municipal Corporation (Grievance KMC 2.0, Complaint Type 12).',
    engineMode: 'local-rules',
    sourceIds: ['kmc-grievance', 'kmc-main'],
    createdAt: '2026-12-20T06:00:00.000Z',
    updatedAt: '2026-12-20T06:00:00.000Z',
  },
];

/**
 * Hardened JSON fetch wrapper.
 * Crucially rejects non-JSON responses (such as HTML SPA fallback pages on
 * misconfigured static hosts) instead of silently returning `{}` and crashing React.
 */
async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = 30000
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(options.headers || {}),
      },
    });

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isJson = contentType.includes('application/json');

    if (!isJson) {
      throw new Error(
        `The API endpoint (${url}) did not return JSON. Ensure backend/Pages Functions are deployed correctly.`
      );
    }

    const data = await res.json();
    if (!res.ok) {
      const detailMsg = Array.isArray(data?.details)
        ? data.details
            .map((d: { message?: string }) => d.message)
            .filter(Boolean)
            .join(' ')
        : '';
      throw new Error(detailMsg || data?.error || `Request failed (${res.status})`);
    }
    return data as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('The request timed out. Please check your connection and try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchHealth(probe = false): Promise<HealthResponse> {
  const url = probe ? '/api/health?probe=true' : '/api/health';
  const data = await requestJson<HealthResponse>(url, {}, probe ? 20000 : 6000);
  if (!data || typeof data !== 'object' || !data.ai || !data.sources) {
    throw new Error('Invalid health payload received from API.');
  }
  return data;
}

export async function searchOfficialSources(params: {
  q?: string;
  category?: string;
  location?: string;
  limit?: number;
}): Promise<{
  sources: CivicSource[];
  total: number;
  registry: HealthResponse['sources'];
  message?: string;
}> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.category) qs.set('category', params.category);
  if (params.location) qs.set('location', params.location);
  if (params.limit) qs.set('limit', String(params.limit));
  const data = await requestJson<{
    sources?: CivicSource[];
    total?: number;
    registry: HealthResponse['sources'];
    message?: string;
  }>(`/api/civic/sources?${qs.toString()}`);

  return {
    sources: Array.isArray(data.sources) ? data.sources : [],
    total: typeof data.total === 'number' ? data.total : 0,
    registry: data.registry,
    message: data.message,
  };
}

export async function searchLiveOfficialWeb(params: {
  q: string;
  location?: string;
}): Promise<{
  available: boolean;
  error?: boolean;
  results: LiveWebResult[];
  message?: string;
}> {
  const qs = new URLSearchParams({ q: params.q });
  if (params.location) qs.set('location', params.location);
  const data = await requestJson<{
    available?: boolean;
    error?: boolean;
    results?: LiveWebResult[];
    message?: string;
  }>(`/api/civic/search-live?${qs.toString()}`, {}, 15000);

  return {
    available: Boolean(data.available),
    error: data.error,
    results: Array.isArray(data.results) ? data.results : [],
    message: data.message,
  };
}

export async function analyzeCivicIssue(payload: {
  description: string;
  category: CivicCategory;
  location: string;
  language: Language;
  hasAttachment?: boolean;
  attachmentSummary?: string;
}): Promise<CivicAnalysisResult> {
  const data = await requestJson<{ result?: CivicAnalysisResult }>('/api/civic/analyze', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!data?.result) {
    throw new Error('Unexpected analysis response from API.');
  }
  return data.result;
}

export async function sendFollowUpQuestion(payload: {
  question: string;
  language: Language;
  issueContext: {
    description: string;
    category: string;
    location: string;
    summary: string;
    likelyDepartment: string;
    sourceIds: string[];
  };
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<ChatMessage> {
  const data = await requestJson<{ reply?: Omit<ChatMessage, 'role'> & { answer: string } }>(
    '/api/civic/chat',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  if (!data?.reply?.answer) {
    throw new Error('Unexpected reply format from follow-up chat API.');
  }
  return {
    role: 'assistant',
    content: data.reply.answer,
    engineMode: data.reply.engineMode,
    engineLabel: data.reply.engineLabel,
    citedSources: Array.isArray(data.reply.citedSources) ? data.reply.citedSources : [],
    createdAt: data.reply.createdAt,
  };
}

export async function explainUploadedDocument(params: {
  file: File;
  note?: string;
  language: Language;
}): Promise<DocumentAnalysisResult> {
  const form = new FormData();
  form.append('file', params.file);
  form.append('language', params.language);
  if (params.note) form.append('note', params.note);

  const data = await requestJson<{ result?: DocumentAnalysisResult }>(
    '/api/civic/explain-doc',
    {
      method: 'POST',
      body: form,
    },
    35000
  );
  if (!data?.result) {
    throw new Error('Unexpected document analysis response from API.');
  }
  return data.result;
}

export async function generateCivicDraft(payload: {
  documentType: DocumentType;
  tone: DraftTone;
  language: Language;
  issueSummary: string;
  description: string;
  category: string;
  location: string;
  incidentDate?: string;
  departmentName?: string;
  sourceUrl?: string;
  attachmentNote?: string;
  additionalNotes?: string;
}): Promise<GeneratedDraft> {
  const data = await requestJson<{ draft?: GeneratedDraft }>('/api/civic/draft', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!data?.draft?.content) {
    throw new Error('Unexpected draft response from API.');
  }
  return data.draft;
}

function readLocalReports(): CivicReport[] {
  try {
    const raw = localStorage.getItem(LOCAL_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalReports(reports: CivicReport[]) {
  try {
    localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export async function fetchReports(params: {
  status?: string;
  category?: string;
  q?: string;
  includeSamples?: boolean;
}): Promise<{
  reports: CivicReport[];
  personalCount: number;
  sampleCount: number;
  storageMode: string;
  storageNotice: string;
  usedBrowserFallback?: boolean;
}> {
  const qs = new URLSearchParams();
  if (params.status) qs.set('status', params.status);
  if (params.category) qs.set('category', params.category);
  if (params.q) qs.set('q', params.q);
  if (params.includeSamples === false) qs.set('includeSamples', 'false');

  try {
    const data = await requestJson<{
      reports?: CivicReport[];
      personalCount?: number;
      sampleCount?: number;
      storageMode?: string;
      storageNotice?: string;
    }>(`/api/reports?${qs.toString()}`);

    if (!Array.isArray(data.reports)) {
      throw new Error('Invalid reports payload.');
    }

    return {
      reports: data.reports,
      personalCount: data.personalCount ?? 0,
      sampleCount: data.sampleCount ?? 0,
      storageMode: data.storageMode || 'server-local-json',
      storageNotice: data.storageNotice || '',
    };
  } catch {
    const local = readLocalReports();
    let combined =
      params.includeSamples === false ? [...local] : [...local, ...FALLBACK_SAMPLE_REPORTS];

    if (params.status && params.status !== 'all') {
      combined = combined.filter((r) => r.status === params.status);
    }
    if (params.category && params.category !== 'all') {
      combined = combined.filter((r) => r.category === params.category);
    }
    if (params.q?.trim()) {
      const q = params.q.trim().toLowerCase();
      combined = combined.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          (r.location || '').toLowerCase().includes(q)
      );
    }

    return {
      reports: combined,
      personalCount: local.length,
      sampleCount: params.includeSamples === false ? 0 : FALLBACK_SAMPLE_REPORTS.length,
      storageMode: 'browser-local-storage',
      storageNotice:
        'Cloud database storage is not connected on this deployment — reports are saved locally in this browser only and will NOT sync across devices.',
      usedBrowserFallback: true,
    };
  }
}

export async function saveReport(
  payload: Omit<CivicReport, 'id' | 'createdAt' | 'updatedAt' | 'verifiedSources'>
): Promise<{ report: CivicReport; usedBrowserFallback?: boolean }> {
  try {
    const data = await requestJson<{ report?: CivicReport }>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!data?.report?.id) {
      throw new Error('Invalid save response.');
    }
    return { report: data.report };
  } catch {
    const now = new Date().toISOString();
    const localReport: CivicReport = {
      ...payload,
      id: `local-${Date.now().toString(36)}`,
      isLocalOnly: true,
      createdAt: now,
      updatedAt: now,
    };
    const existing = readLocalReports();
    writeLocalReports([localReport, ...existing]);
    return { report: localReport, usedBrowserFallback: true };
  }
}

export async function patchReport(
  id: string,
  patch: Partial<{ status: ReportStatus; title: string; location: string; generatedDraft: GeneratedDraft }>
): Promise<{ report: CivicReport; usedBrowserFallback?: boolean }> {
  if (id.startsWith('local-')) {
    const existing = readLocalReports();
    const idx = existing.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error('Local report not found.');
    const updated: CivicReport = {
      ...existing[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    existing[idx] = updated;
    writeLocalReports(existing);
    return { report: updated, usedBrowserFallback: true };
  }

  const data = await requestJson<{ report?: CivicReport }>(
    `/api/reports/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }
  );
  if (!data?.report?.id) {
    throw new Error('Invalid update response.');
  }
  return { report: data.report };
}

export async function removeReport(id: string): Promise<void> {
  if (id.startsWith('local-')) {
    const existing = readLocalReports();
    writeLocalReports(existing.filter((r) => r.id !== id));
    return;
  }
  await requestJson(`/api/reports/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
