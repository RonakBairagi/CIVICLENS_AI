import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'server/data/reports.json');

/**
 * Sample example records clearly flagged with isSample: true so they are never
 * confused with a citizen's personal saved reports.
 */
const SAMPLE_REPORTS = [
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
    generatedDraft: {
      documentType: 'complaint',
      subject: 'Civic Grievance: Road potholes near Gariahat crossing',
      content:
        'To,\nKolkata Municipal Corporation (KMC)\nJurisdiction / Location: Gariahat, Kolkata (Ward [WARD NUMBER])\n\nSubject: Civic Grievance: Road potholes near Gariahat crossing\n\nRespected Sir/Madam,\n\nThere are multiple deep potholes near the footpath side of the road creating risk for two-wheelers and pedestrians after rain.\n\n- Exact Landmark: [NEAREST SHOP / POLE NUMBER]\n- Date Observed: [DATE OBSERVED]\n- Supporting Evidence: [Attach clear photograph if available]\n\nPlease inspect the stretch and arrange repair, and provide a complaint reference number for tracking.\n\nSincerely,\n[YOUR FULL NAME]\n[PHONE NUMBER]\n\n---\nEXAMPLE ONLY — Not submitted to KMC.',
      createdAt: '2026-12-20T06:00:00.000Z',
    },
    createdAt: '2026-12-20T06:00:00.000Z',
    updatedAt: '2026-12-20T06:00:00.000Z',
  },
  {
    id: 'sample-wbscc-02',
    isSample: true,
    title: '[Example] Checking West Bengal Student Credit Card eligibility',
    category: 'schemes',
    intent: 'scheme_discovery',
    description:
      'I am a first-year BTech student in Kolkata wanting to understand the West Bengal Student Credit Card official portal and steps.',
    location: 'Salt Lake Sector V, Kolkata, West Bengal',
    language: 'en',
    status: 'draft',
    summary:
      'Education loan scheme discovery matched to official WBSCC portal (wbscc.wb.gov.in) and myScheme.',
    engineMode: 'local-rules',
    sourceIds: ['wb-student-credit-card', 'myscheme'],
    generatedDraft: {
      documentType: 'action-checklist',
      subject: 'Action Checklist: WB Student Credit Card enquiry',
      content:
        'CIVICLENS AI — EXAMPLE CHECKLIST\n\n☐ Visit https://wbscc.wb.gov.in/ directly to confirm current eligibility rules.\n☐ Verify institution registration with the college helpdesk.\n☐ Prepare only documents explicitly listed on the official portal.\n\nEXAMPLE ONLY — Confirm eligibility on wbscc.wb.gov.in.',
      createdAt: '2026-12-20T06:15:00.000Z',
    },
    createdAt: '2026-12-20T06:15:00.000Z',
    updatedAt: '2026-12-20T06:15:00.000Z',
  },
];

function getDbPath() {
  return process.env.REPORTS_DB_PATH
    ? path.resolve(process.cwd(), process.env.REPORTS_DB_PATH)
    : DEFAULT_DB_PATH;
}

async function ensureDir(filePath) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
}

async function readReportsFile() {
  const dbPath = getDbPath();
  try {
    const raw = await fs.readFile(dbPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writeReportsFile(records) {
  const dbPath = getDbPath();
  await ensureDir(dbPath);
  const tmpPath = `${dbPath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(records, null, 2), 'utf8');
  await fs.rename(tmpPath, dbPath);
}

export async function listReports({ includeSamples = true, status = '', category = '', query = '' } = {}) {
  const personal = await readReportsFile();
  let combined = includeSamples ? [...personal, ...SAMPLE_REPORTS] : [...personal];

  if (status && status !== 'all') {
    combined = combined.filter((r) => r.status === status);
  }
  if (category && category !== 'all') {
    combined = combined.filter((r) => r.category === category);
  }
  if (query.trim()) {
    const q = query.trim().toLowerCase();
    combined = combined.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.location || '').toLowerCase().includes(q) ||
        (r.summary || '').toLowerCase().includes(q)
    );
  }

  combined.sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  return {
    reports: combined,
    personalCount: personal.length,
    sampleCount: SAMPLE_REPORTS.length,
    storageMode: 'server-local-json',
    storageNotice:
      'Personal reports are stored in a local JSON database on this server instance (not cloud-synced across devices). Example records are clearly labeled [Example].',
  };
}

export async function getReportById(id) {
  const sample = SAMPLE_REPORTS.find((r) => r.id === id);
  if (sample) return sample;
  const personal = await readReportsFile();
  return personal.find((r) => r.id === id) || null;
}

export async function createReport(payload) {
  const personal = await readReportsFile();
  const now = new Date().toISOString();
  const record = {
    id: `rpt-${crypto.randomUUID().slice(0, 12)}`,
    isSample: false,
    ...payload,
    generatedDraft: payload.generatedDraft
      ? { ...payload.generatedDraft, createdAt: payload.generatedDraft.createdAt || now }
      : undefined,
    createdAt: now,
    updatedAt: now,
  };
  personal.unshift(record);
  await writeReportsFile(personal);
  return record;
}

export async function updateReport(id, patch) {
  if (SAMPLE_REPORTS.some((r) => r.id === id)) {
    return { error: 'sample_readonly' };
  }
  const personal = await readReportsFile();
  const idx = personal.findIndex((r) => r.id === id);
  if (idx === -1) return null;

  const existing = personal[idx];
  const updated = {
    ...existing,
    ...patch,
    generatedDraft: patch.generatedDraft
      ? {
          ...(existing.generatedDraft || {}),
          ...patch.generatedDraft,
          updatedAt: new Date().toISOString(),
        }
      : existing.generatedDraft,
    updatedAt: new Date().toISOString(),
  };
  personal[idx] = updated;
  await writeReportsFile(personal);
  return updated;
}

export async function deleteReport(id) {
  if (SAMPLE_REPORTS.some((r) => r.id === id)) {
    return { error: 'sample_readonly' };
  }
  const personal = await readReportsFile();
  const filtered = personal.filter((r) => r.id !== id);
  if (filtered.length === personal.length) return false;
  await writeReportsFile(filtered);
  return true;
}
