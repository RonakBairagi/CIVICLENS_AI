import { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  Check,
  ClipboardCopy,
  Download,
  FilePenLine,
  Loader2,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type {
  CivicAnalysisResult,
  CivicCategory,
  DocumentType,
  DraftTone,
  GeneratedDraft,
  Language,
} from '../types';
import type { Translations } from '../i18n/translations';
import { generateCivicDraft, saveReport } from '../lib/api';

interface DraftGeneratorViewProps {
  t: Translations;
  language: Language;
  activeContext?: {
    description: string;
    category: CivicCategory;
    location: string;
    analysis: CivicAnalysisResult | null;
  } | null;
  onReportSaved: () => void;
}

export function DraftGeneratorView({
  t,
  language,
  activeContext,
  onReportSaved,
}: DraftGeneratorViewProps) {
  const [docType, setDocType] = useState<DocumentType>('complaint');
  const [tone, setTone] = useState<DraftTone>('formal');
  const [issueSummary, setIssueSummary] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('roads');
  const [location, setLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Pre-fill cleanly when coming from Civic Assistant
  useEffect(() => {
    if (!activeContext) return;
    if (activeContext.description) setDescription(activeContext.description);
    if (activeContext.location) setLocation(activeContext.location);
    if (activeContext.analysis) {
      const a = activeContext.analysis;
      setDocType(a.recommendedDocumentType);
      setIssueSummary(a.mainConcern);
      setCategory(a.detectedCategory);
      const top = a.verifiedSources[0];
      setDepartmentName(top?.issuingOrganization || a.likelyDepartment);
      setSourceUrl(top?.url || '');
    } else if (activeContext.category !== 'auto') {
      setCategory(activeContext.category);
    }
  }, [activeContext]);

  const handleGenerate = async (overrideType?: DocumentType, overrideTone?: DraftTone) => {
    const nextType = overrideType || docType;
    const nextTone = overrideTone || tone;
    setDocType(nextType);
    setTone(nextTone);
    setError('');
    setSaveMsg('');

    if (description.trim().length < 5) {
      setError('Please describe the civic issue or question (at least 5 characters) before generating.');
      return;
    }

    setLoading(true);
    try {
      const generated = await generateCivicDraft({
        documentType: nextType,
        tone: nextTone,
        language,
        issueSummary: issueSummary.trim() || description.trim().slice(0, 90),
        description: description.trim(),
        category: t.categories[category as CivicCategory] || category,
        location: location.trim(),
        incidentDate: incidentDate.trim(),
        departmentName: departmentName.trim(),
        sourceUrl: sourceUrl.trim(),
        additionalNotes: additionalNotes.trim(),
      });
      setDraft(generated);
      setCopied(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate draft.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Clipboard blocked — please select and copy the text manually.');
    }
  };

  const handleDownload = () => {
    if (!draft) return;
    const blob = new Blob([draft.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `civiclens-${draft.documentType}-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setSaveMsg('');
    setError('');
    try {
      const { report, usedBrowserFallback } = await saveReport({
        title: (issueSummary.trim() || draft.subject).slice(0, 120),
        category,
        intent: docType === 'complaint' ? 'civic_complaint' : 'service_navigation',
        description: description.trim(),
        location: location.trim(),
        language,
        status: 'ready_to_submit',
        summary: issueSummary.trim() || draft.subject,
        engineMode: activeContext?.analysis?.engineMode || 'manual',
        sourceIds: activeContext?.analysis?.citedSourceIds || [],
        generatedDraft: {
          documentType: draft.documentType,
          tone: draft.tone,
          subject: draft.subject,
          content: draft.content,
          createdAt: draft.createdAt,
        },
      });
      setSaveMsg(
        usedBrowserFallback
          ? 'Saved locally in this browser (backend unreachable).'
          : `Saved to My Reports (ID: ${report.id}).`
      );
      onReportSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save report.');
    } finally {
      setSaving(false);
    }
  };

  const placeholders = draft
    ? (draft.content.match(/\[[^\[\]\n]{3,60}\]/g) || []).filter(
        (v, i, arr) => arr.indexOf(v) === i
      )
    : [];

  return (
    <div className="animate-civic-fade space-y-6 pb-10">
      <div className="space-y-1.5 max-w-3xl no-print">
        <h1 className="text-3xl font-bold text-[#0c2340]">{t.draft.title}</h1>
        <p className="text-sm text-slate-600">{t.draft.subtitle}</p>
      </div>

      {/* Explicit draft-only notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/80 p-3.5 text-xs text-blue-950 no-print">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
        <span>
          <strong>Draft Only:</strong> CivicLens AI never invents personal identities, reference
          numbers, or allegations, and never claims a document has been submitted automatically.
        </span>
      </div>

      {/* Configuration Grid */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 no-print">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#0c2340]">{t.draft.typeLabel}</label>
            <select
              value={docType}
              onChange={(e) => {
                const next = e.target.value as DocumentType;
                setDocType(next);
                if (draft) handleGenerate(next, tone);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0d6e66] focus:outline-none"
            >
              {(Object.keys(t.docTypes) as DocumentType[]).map((dt) => (
                <option key={dt} value={dt}>
                  {t.docTypes[dt]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#0c2340]">{t.draft.toneLabel}</label>
            <select
              value={tone}
              onChange={(e) => {
                const next = e.target.value as DraftTone;
                setTone(next);
                if (draft) handleGenerate(docType, next);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0d6e66] focus:outline-none"
            >
              {(Object.keys(t.tones) as DraftTone[]).map((tn) => (
                <option key={tn} value={tn}>
                  {t.tones[tn]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#0c2340]">
              {t.draft.incidentDateLabel}
            </label>
            <input
              type="text"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              placeholder={t.draft.incidentDatePlaceholder}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0d6e66] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#0c2340]">Location / Ward</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Gariahat, Ward 68"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0d6e66] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#0c2340]">Short Subject / Summary</label>
            <input
              type="text"
              value={issueSummary}
              onChange={(e) => setIssueSummary(e.target.value)}
              placeholder="e.g. Deep potholes outside crossing creating hazard"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0d6e66] focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#0c2340]">
              Authority / Department (optional)
            </label>
            <input
              type="text"
              value={departmentName}
              onChange={(e) => setDepartmentName(e.target.value)}
              placeholder="e.g. Kolkata Municipal Corporation (KMC)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0d6e66] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#0c2340]">
            Factual description (your exact details)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue clearly without personal IDs or unverified allegations."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#0d6e66] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#0c2340]">
              Official Portal URL Reference (optional)
            </label>
            <input
              type="text"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://kmc.wb.gov.in"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#0d6e66] focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#0c2340]">{t.draft.notesLabel}</label>
            <input
              type="text"
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder={t.draft.notesPlaceholder}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0d6e66] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleGenerate()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0d6e66] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a5751] disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : draft ? (
              <RotateCcw className="h-4 w-4" />
            ) : (
              <FilePenLine className="h-4 w-4" />
            )}
            {t.draft.regenerate}
          </button>
        </div>
      </section>

      {/* Editable Document Output */}
      {draft && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-4 print-only-draft">
          {placeholders.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 no-print">
              <strong>{t.draft.placeholderWarning} </strong>
              <span className="font-mono text-[11px]">{placeholders.join(', ')}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500">Subject Line</label>
            <input
              type="text"
              value={draft.subject}
              onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-[#0c2340] focus:border-[#0d6e66] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500">
              Editable Draft Content ({t.docTypes[draft.documentType]} · {t.tones[draft.tone || tone]})
            </label>
            <textarea
              rows={17}
              value={draft.content}
              onChange={(e) => setDraft({ ...draft, content: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-[#0d6e66] focus:outline-none"
            />
          </div>

          {saveMsg && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900 no-print">
              {saveMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1 no-print">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c2340] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173963] cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
              {copied ? t.draft.copied : t.draft.copy}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0c2340] hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {t.draft.downloadTxt}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0c2340] hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              {t.draft.printPdf}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d6e66] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0a5751] disabled:opacity-60 cursor-pointer ml-auto"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              {saving ? 'Saving…' : t.draft.saveToHistory}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
