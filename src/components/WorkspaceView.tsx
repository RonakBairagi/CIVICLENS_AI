import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  ExternalLink,
  FilePenLine,
  FileUp,
  HelpCircle,
  Loader2,
  MapPin,
  Phone,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type {
  CivicAnalysisResult,
  CivicCategory,
  DocumentAnalysisResult,
  DocumentType,
  GeneratedDraft,
  Language,
} from '../types';
import type { Translations } from '../i18n/translations';
import {
  analyzeCivicIssue,
  explainUploadedDocument,
  generateCivicDraft,
  saveReport,
} from '../lib/api';

interface WorkspaceViewProps {
  t: Translations;
  language: Language;
  prefill?: {
    description: string;
    category: CivicCategory;
    location: string;
    nonce: number;
  } | null;
  onReportSaved: (reportId: string, usedBrowserFallback?: boolean) => void;
}

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'txt', 'csv'];
const MAX_CLIENT_BYTES = 5 * 1024 * 1024;

export function WorkspaceView({
  t,
  language,
  prefill,
  onReportSaved,
}: WorkspaceViewProps) {
  // Intake state
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CivicCategory>('auto');
  const [location, setLocation] = useState('');
  const [intakeError, setIntakeError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  // Upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [explainingDoc, setExplainingDoc] = useState(false);
  const [docResult, setDocResult] = useState<DocumentAnalysisResult | null>(null);

  // Analysis result state
  const [result, setResult] = useState<CivicAnalysisResult | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Draft generator state
  const [showDraftPanel, setShowDraftPanel] = useState(false);
  const [docType, setDocType] = useState<DocumentType>('complaint');
  const [incidentDate, setIncidentDate] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [draftLoading, setDraftLoading] = useState(false);
  const [draftError, setDraftError] = useState('');
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);
  const [copied, setCopied] = useState(false);

  // Save state
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  // Load prefilled demo scenario when user clicks a card on Home
  useEffect(() => {
    if (!prefill) return;
    setDescription(prefill.description);
    setCategory(prefill.category);
    setLocation(prefill.location);
    setIntakeError('');
    setResult(null);
    setDraft(null);
    setShowDraftPanel(false);
    setSaveMessage('');
  }, [prefill]);

  // Clean up image preview URLs
  useEffect(() => {
    return () => {
      if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    };
  }, [filePreviewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    setDocResult(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setUploadError(
        `Unsupported file format (.${ext || 'unknown'}). Please upload JPEG, PNG, WEBP, PDF, TXT, or CSV.`
      );
      e.target.value = '';
      return;
    }

    if (file.size > MAX_CLIENT_BYTES) {
      setUploadError('File is larger than 5 MB. Please upload a smaller image or document.');
      e.target.value = '';
      return;
    }

    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    setSelectedFile(file);
    setFilePreviewUrl(file.type.startsWith('image/') ? URL.createObjectURL(file) : null);
  };

  const clearSelectedFile = () => {
    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    setSelectedFile(null);
    setFilePreviewUrl(null);
    setDocResult(null);
    setUploadError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleExplainDoc = async () => {
    if (!selectedFile) return;
    setExplainingDoc(true);
    setUploadError('');
    try {
      const explained = await explainUploadedDocument({
        file: selectedFile,
        note: description.trim(),
        language,
      });
      setDocResult(explained);
      if (!description.trim() && explained.suggestedUserPrompt) {
        setDescription(explained.suggestedUserPrompt);
      }
      if (category === 'auto' && explained.recommendedCategory !== 'general') {
        setCategory(explained.recommendedCategory);
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Could not analyze the uploaded file.'
      );
    } finally {
      setExplainingDoc(false);
    }
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIntakeError('');
    setSaveMessage('');
    setSaveError('');

    const trimmed = description.trim();
    if (trimmed.length < 6) {
      setIntakeError(t.intake.validationError);
      return;
    }

    setAnalyzing(true);
    try {
      const attachmentSummary = docResult
        ? `${docResult.detectedType}: ${docResult.visiblyPresentFacts.slice(0, 4).join(' | ')}`
        : selectedFile
          ? `Attached file: ${selectedFile.name} (${selectedFile.type})`
          : '';

      const analyzed = await analyzeCivicIssue({
        description: trimmed,
        category,
        location: location.trim(),
        language,
        hasAttachment: Boolean(selectedFile),
        attachmentSummary,
      });

      setResult(analyzed);
      setDocType(analyzed.recommendedDocumentType);
      setDraft(null);
      setShowDraftPanel(false);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch (err) {
      setIntakeError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze your request right now. Please try again.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateDraft = async (overrideType?: DocumentType) => {
    if (!result) return;
    const targetType = overrideType || docType;
    setDocType(targetType);
    setShowDraftPanel(true);
    setDraftLoading(true);
    setDraftError('');

    const primarySource = result.verifiedSources[0];
    try {
      const generated = await generateCivicDraft({
        documentType: targetType,
        language,
        issueSummary: result.mainConcern,
        description: description.trim(),
        category: t.categories[result.detectedCategory] || result.detectedCategory,
        location: location.trim(),
        incidentDate: incidentDate.trim(),
        departmentName: primarySource?.issuingOrganization || result.likelyDepartment,
        sourceUrl: primarySource?.url || '',
        attachmentNote: selectedFile ? `${selectedFile.name} (attach when filing)` : '',
        additionalNotes: extraNotes.trim(),
      });
      setDraft(generated);
      setCopied(false);
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : 'Unable to generate draft.');
    } finally {
      setDraftLoading(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setDraftError('Clipboard access blocked. Please select the text and copy manually.');
    }
  };

  const handleDownloadTxt = () => {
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

  const handleSaveReport = async () => {
    if (!result) return;
    setSaving(true);
    setSaveMessage('');
    setSaveError('');
    try {
      const { report, usedBrowserFallback } = await saveReport({
        title:
          result.mainConcern.length > 100
            ? `${result.mainConcern.slice(0, 97)}…`
            : result.mainConcern,
        category: result.detectedCategory,
        intent: result.intent,
        description: description.trim(),
        location: location.trim(),
        language,
        status: draft ? 'ready_to_submit' : 'draft',
        summary: result.summary,
        engineMode: result.engineMode,
        sourceIds: result.citedSourceIds,
        generatedDraft: draft
          ? {
              documentType: draft.documentType,
              subject: draft.subject,
              content: draft.content,
              createdAt: draft.createdAt,
            }
          : undefined,
        attachmentMeta: selectedFile
          ? {
              name: selectedFile.name,
              mimeType: selectedFile.type,
              sizeBytes: selectedFile.size,
            }
          : undefined,
      });

      setSaveMessage(
        usedBrowserFallback
          ? `${t.results.savedToast} (Saved locally in this browser — backend storage unreachable.)`
          : `${t.results.savedToast} (ID: ${report.id})`
      );
      onReportSaved(report.id, usedBrowserFallback);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save report.');
    } finally {
      setSaving(false);
    }
  };

  const remainingPlaceholders = draft
    ? (draft.content.match(/\[[^\[\]\n]{3,60}\]/g) || []).filter(
        (v, i, arr) => arr.indexOf(v) === i
      )
    : [];

  return (
    <div className="animate-civic-fade space-y-8 pb-10">
      {/* Intake Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 no-print">
        <div className="mb-5 space-y-1">
          <h1 className="text-2xl font-bold text-[#0f2942] sm:text-3xl">
            {t.intake.title}
          </h1>
          <p className="text-sm text-slate-600">{t.intake.subtitle}</p>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-5">
          {/* Free text description */}
          <div className="space-y-1.5">
            <label htmlFor="civic-desc" className="block text-sm font-semibold text-[#0f2942]">
              {t.intake.descLabel}
            </label>
            <textarea
              id="civic-desc"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (intakeError) setIntakeError('');
              }}
              placeholder={t.intake.descPlaceholder}
              maxLength={3000}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#0f766e] focus:outline-none"
              required
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>Supports plain English, हिंदी, or বাংলা</span>
              <span>{description.length} / 3000</span>
            </div>
          </div>

          {/* Category + Location */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="civic-category" className="block text-sm font-semibold text-[#0f2942]">
                {t.intake.categoryLabel}
              </label>
              <select
                id="civic-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CivicCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#0f766e] focus:outline-none"
              >
                {(Object.keys(t.categories) as CivicCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="civic-location" className="block text-sm font-semibold text-[#0f2942]">
                {t.intake.locationLabel}
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="civic-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t.intake.locationPlaceholder}
                  maxLength={240}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f766e] focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-slate-500">{t.intake.locationHint}</p>
            </div>
          </div>

          {/* Optional File Upload / Document Explainer */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <FileUp className="mt-0.5 h-5 w-5 shrink-0 text-[#0f766e]" />
                <div>
                  <div className="text-sm font-semibold text-[#0f2942]">
                    {t.intake.uploadTitle}
                  </div>
                  <p className="text-xs text-slate-500">{t.intake.uploadHint}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf,.txt,.csv"
                  onChange={handleFileChange}
                  className="sr-only"
                  id="civic-file-upload"
                />
                <label
                  htmlFor="civic-file-upload"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f2942] transition hover:bg-slate-100 cursor-pointer"
                >
                  {t.intake.uploadButton}
                </label>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={clearSelectedFile}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.intake.clearFile}
                  </button>
                )}
              </div>
            </div>

            {selectedFile && (
              <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  {filePreviewUrl ? (
                    <img
                      src={filePreviewUrl}
                      alt="Uploaded civic attachment preview"
                      className="h-12 w-12 shrink-0 rounded-md border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold uppercase text-slate-600">
                      {selectedFile.name.split('.').pop()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#0f2942]">
                      {selectedFile.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {(selectedFile.size / 1024).toFixed(1)} KB · {selectedFile.type || 'document'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleExplainDoc}
                  disabled={explainingDoc}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0f2942] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1a3f63] disabled:opacity-60 cursor-pointer"
                >
                  {explainingDoc ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Inspecting…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Extract & Explain File
                    </>
                  )}
                </button>
              </div>
            )}

            {uploadError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {docResult && (
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#0f2942]">{docResult.detectedType}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                    {docResult.engineLabel}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed">{docResult.summary}</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-md bg-emerald-50/70 p-2.5 border border-emerald-100">
                    <div className="font-semibold text-emerald-900 mb-1">
                      Visibly Present in File
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-emerald-950">
                      {docResult.visiblyPresentFacts.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-md bg-slate-50 p-2.5 border border-slate-200">
                    <div className="font-semibold text-slate-800 mb-1">
                      Inferred Guidance (Review Carefully)
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {docResult.inferredGuidance.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="text-[11px] text-amber-800">{docResult.cautionNote}</p>
              </div>
            )}
          </div>

          {intakeError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{intakeError}</span>
            </div>
          )}

          {/* Privacy + Submit Row */}
          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              {t.intake.privacyNote}
            </p>
            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0f766e] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#115e59] disabled:opacity-60 cursor-pointer"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.intake.analyzing}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {t.intake.analyzeButton}
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Structured Explanation & Verified Sources */}
      {result && (
        <div ref={resultsRef} className="space-y-6 animate-civic-fade">
          {/* Engine Mode & Non-Submission Banner */}
          <div className="space-y-2.5 no-print">
            {result.fallbackUsed && result.fallbackReason && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <span className="font-bold">Fallback Mode Active: </span>
                  {result.fallbackReason}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${
                    result.engineMode === 'gemini-live'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {result.engineLabel}
                </span>
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-800 border border-teal-200">
                  {t.categories[result.detectedCategory] || result.detectedCategory}
                </span>
              </div>
              <span className="text-[11px] text-slate-500">
                Intent: <strong className="text-slate-700">{result.intent.replace('_', ' ')}</strong>
              </span>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/80 p-3.5 text-xs text-blue-950">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
              <span>{t.results.notSubmittedBanner}</span>
            </div>
          </div>

          {/* Primary Grid: Explanation (Left) + Action Readiness (Right) */}
          <div className="grid gap-6 lg:grid-cols-12 no-print">
            <div className="lg:col-span-8 space-y-5">
              {/* Summary + Plain-Language Explanation */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-[#0f2942]">
                    {t.results.summaryTitle}
                  </h2>
                  <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {t.results.aiTag}
                  </span>
                </div>

                <p className="text-sm font-semibold text-[#0f2942] bg-slate-50 border border-slate-200 rounded-lg p-3">
                  {result.summary}
                </p>

                <div className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t.results.explanationTitle}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700">
                    {result.plainLanguageExplanation}
                  </p>
                </div>

                <div className="rounded-lg border border-teal-100 bg-teal-50/60 p-3 space-y-0.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
                    {t.results.deptTitle}
                  </div>
                  <div className="text-sm font-semibold text-[#0f2942]">
                    {result.likelyDepartment}
                  </div>
                </div>

                {/* Quick clarifications if vague or missing location */}
                {result.needsClarification && result.clarifyingQuestions.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <HelpCircle className="h-4 w-4" />
                      {t.results.clarificationTitle}
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-amber-950">
                      {result.clarifyingQuestions.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleGenerateDraft(result.recommendedDocumentType)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0f766e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115e59] cursor-pointer"
                  >
                    <FilePenLine className="h-4 w-4" />
                    {t.results.generateDraftCta}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveReport}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0f2942] transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <BookmarkCheck className="h-4 w-4 text-[#0f766e]" />
                    )}
                    {t.results.saveReportCta}
                  </button>
                </div>

                {saveMessage && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
                    {saveMessage}
                  </div>
                )}
                {saveError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                    {saveError}
                  </div>
                )}
              </div>

              {/* Verified Official Sources */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-[#0f2942]">
                    {t.results.sourcesTitle}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t.results.verifiedTag}
                  </span>
                </div>

                {result.verifiedSources.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1.5 text-xs text-amber-950">
                    <div className="font-bold">{t.results.noSourcesTitle}</div>
                    <p>{t.results.noSourcesBody}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {result.verifiedSources.map((src) => (
                      <div
                        key={src.id}
                        className="rounded-xl border border-emerald-200/80 bg-emerald-50/30 p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold text-[#0f2942]">{src.title}</div>
                            <div className="text-xs text-slate-600">
                              {src.issuingOrganization} · {src.jurisdictionLabel}
                            </div>
                          </div>
                          <span className="text-[11px] text-slate-500">
                            Verified: {src.lastVerified}
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed text-slate-700">{src.summary}</p>

                        {src.channels?.length > 0 && (
                          <div className="rounded-lg bg-white border border-slate-200/80 p-2.5 space-y-1">
                            {src.channels.slice(0, 4).map((ch, i) => (
                              <div key={i} className="flex items-start gap-1.5 text-xs text-slate-700">
                                <Phone className="mt-0.5 h-3 w-3 shrink-0 text-emerald-700" />
                                <span>
                                  <span className="font-semibold">{ch.label}:</span> {ch.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {src.matchReasons && src.matchReasons.length > 0 && (
                          <div className="text-[11px] text-slate-500">
                            Why matched: {src.matchReasons.join(' · ')}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f766e] hover:underline"
                          >
                            {t.results.openPortal}
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <span className="text-[11px] font-mono text-slate-400">
                            {src.url}
                          </span>
                        </div>

                        {src.limitations && (
                          <div className="text-[11px] text-amber-900 bg-amber-50/90 border border-amber-100 rounded-md px-2.5 py-1.5">
                            {src.limitations}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Step-by-Step Action Plan */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
                <h2 className="text-xl font-bold text-[#0f2942]">
                  {t.results.actionPlanTitle}
                </h2>
                <ol className="space-y-3">
                  {result.actionPlan.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0f2942] text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#0f2942]">{step.step}</div>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {step.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Right Sidebar: Action Readiness + Facts/Missing/Limitations */}
            <aside className="lg:col-span-4 space-y-5">
              {/* Action Readiness Indicator */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0f2942]">
                    {t.results.readinessTitle}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      result.actionReadiness.level === 'ready'
                        ? 'bg-emerald-100 text-emerald-800'
                        : result.actionReadiness.level === 'partial'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {result.actionReadiness.score}%
                  </span>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0f2942]">
                      {result.actionReadiness.label}
                    </span>
                    <span className="text-slate-500">
                      {result.actionReadiness.metCount}/{result.actionReadiness.totalRequired} required
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        result.actionReadiness.level === 'ready'
                          ? 'bg-emerald-600'
                          : result.actionReadiness.level === 'partial'
                            ? 'bg-amber-500'
                            : 'bg-slate-400'
                      }`}
                      style={{ width: `${result.actionReadiness.score}%` }}
                    />
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs">
                  {result.actionReadiness.criteria.map((c) => (
                    <li key={c.id} className="flex items-start gap-2">
                      {c.met ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      )}
                      <div>
                        <div className="font-semibold text-slate-800">
                          {c.label}
                          {c.optional && (
                            <span className="ml-1 font-normal text-slate-400">(optional)</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">{c.note}</div>
                      </div>
                    </li>
                  ))}
                </ul>

                <p className="border-t border-slate-100 pt-2.5 text-[11px] leading-relaxed text-slate-500">
                  {result.actionReadiness.disclaimer}
                </p>
              </div>

              {/* User-Provided Facts */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0f2942]">{t.results.factsTitle}</h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                    <UserCheck className="h-3 w-3" />
                    {t.results.userTag}
                  </span>
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {result.userProvidedFacts.map((fact, i) => (
                    <li key={i}>{fact}</li>
                  ))}
                </ul>
              </div>

              {/* Missing Info */}
              {result.missingInformation.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-amber-950">{t.results.missingTitle}</h3>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-amber-950">
                    {result.missingInformation.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Documents Checklist */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-2.5">
                <h3 className="text-sm font-bold text-[#0f2942]">{t.results.checklistTitle}</h3>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {result.documentsChecklist.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Limitations */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2.5">
                <h3 className="text-sm font-bold text-slate-800">{t.results.limitationsTitle}</h3>
                <ul className="list-disc pl-4 space-y-1.5 text-[11px] leading-relaxed text-slate-600">
                  {result.limitations.map((lim, i) => (
                    <li key={i}>{lim}</li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {/* Editable Draft Generator Panel */}
          {showDraftPanel && (
            <section className="rounded-2xl border border-[#0f766e]/40 bg-white p-5 shadow-sm sm:p-7 space-y-5 print-only-draft">
              <div className="flex flex-wrap items-start justify-between gap-3 no-print">
                <div>
                  <h2 className="text-2xl font-bold text-[#0f2942]">{t.draft.title}</h2>
                  <p className="text-sm text-slate-600">{t.draft.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleGenerateDraft()}
                  disabled={draftLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0f2942] hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.draft.regenerate}
                </button>
              </div>

              {/* Draft Controls */}
              <div className="grid gap-4 sm:grid-cols-3 no-print">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#0f2942]">
                    {t.draft.typeLabel}
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => handleGenerateDraft(e.target.value as DocumentType)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f766e] focus:outline-none"
                  >
                    {(Object.keys(t.docTypes) as DocumentType[]).map((dt) => (
                      <option key={dt} value={dt}>
                        {t.docTypes[dt]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#0f2942]">
                    {t.draft.incidentDateLabel}
                  </label>
                  <input
                    type="text"
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    placeholder={t.draft.incidentDatePlaceholder}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f766e] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#0f2942]">
                    {t.draft.notesLabel}
                  </label>
                  <input
                    type="text"
                    value={extraNotes}
                    onChange={(e) => setExtraNotes(e.target.value)}
                    placeholder={t.draft.notesPlaceholder}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f766e] focus:outline-none"
                  />
                </div>
              </div>

              {draftError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 no-print">
                  {draftError}
                </div>
              )}

              {draftLoading ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-10 text-sm text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating editable draft…
                </div>
              ) : draft ? (
                <div className="space-y-4">
                  {/* Placeholder Detector */}
                  {remainingPlaceholders.length > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 no-print">
                      <span className="font-bold">{t.draft.placeholderWarning} </span>
                      <span className="font-mono text-[11px]">
                        {remainingPlaceholders.join(', ')}
                      </span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500">Subject Line</label>
                    <input
                      type="text"
                      value={draft.subject}
                      onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0f2942] focus:border-[#0f766e] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500">
                      Editable Draft Text
                    </label>
                    <textarea
                      rows={15}
                      value={draft.content}
                      onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-[#0f766e] focus:outline-none"
                    />
                  </div>

                  {/* Export & Save Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 no-print">
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a3f63] cursor-pointer"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                      {copied ? t.draft.copied : t.draft.copy}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadTxt}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0f2942] hover:bg-slate-50 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {t.draft.downloadTxt}
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0f2942] hover:bg-slate-50 cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      {t.draft.printPdf}
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveReport}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f766e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115e59] disabled:opacity-60 cursor-pointer ml-auto"
                    >
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      {t.draft.saveToHistory}
                    </button>
                  </div>
                </div>
              ) : null}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
