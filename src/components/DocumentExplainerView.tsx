import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileSearch,
  FileUp,
  HelpCircle,
  Loader2,
  ShieldAlert,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { CivicCategory, DocumentAnalysisResult, Language } from '../types';
import { explainUploadedDocument } from '../lib/api';

interface DocumentExplainerViewProps {
  language: Language;
  onSendToAssistant: (payload: {
    description: string;
    category: CivicCategory;
    location: string;
  }) => void;
}

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'txt', 'csv'];
const MAX_BYTES = 5 * 1024 * 1024;

export function DocumentExplainerView({
  language,
  onSendToAssistant,
}: DocumentExplainerViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [userNote, setUserNote] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DocumentAnalysisResult | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setResult(null);
    const chosen = e.target.files?.[0];
    if (!chosen) return;

    const ext = chosen.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setError(
        `Unsupported file format (.${ext || 'unknown'}). Allowed: JPEG, PNG, WEBP, PDF, TXT, CSV.`
      );
      e.target.value = '';
      return;
    }

    if (chosen.size > MAX_BYTES) {
      setError('File exceeds the 5 MB limit. Please upload a smaller image or document.');
      e.target.value = '';
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(chosen);
    setPreviewUrl(chosen.type.startsWith('image/') ? URL.createObjectURL(chosen) : null);
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleExplain = async () => {
    if (!file) {
      setError('Please select a public notice, document, or civic photograph first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const explained = await explainUploadedDocument({
        file,
        note: userNote.trim(),
        language,
      });
      setResult(explained);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to explain the uploaded file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-civic-fade space-y-6 pb-10">
      <div className="space-y-1.5 max-w-3xl">
        <h1 className="text-3xl font-bold text-[#0c2340]">AI Document & Photo Explainer</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Upload a public-service notice, instruction sheet, text document, PDF, or civic
          photograph. CivicLens AI separates what is <strong>visibly present</strong> from what it{' '}
          <strong>infers</strong>, explains difficult terms in plain language, and flags missing
          or unclear details.
        </p>
      </div>

      {/* Upload Workspace */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-5">
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-3">
          <FileUp className="mx-auto h-8 w-8 text-[#0d6e66]" />
          <div>
            <div className="text-sm font-semibold text-[#0c2340]">
              Choose a notice, PDF, text file, or civic photo
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Supported: JPEG, PNG, WEBP, PDF, TXT, CSV (max 5 MB). Processed strictly in memory —
              never stored on disk.
            </p>
          </div>
          <input
            ref={fileInputRef}
            id="doc-explainer-file"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf,.txt,.csv"
            onChange={handleFilePick}
            className="sr-only"
          />
          <label
            htmlFor="doc-explainer-file"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0c2340] shadow-2xs hover:bg-slate-100 cursor-pointer"
          >
            Select File
          </label>
        </div>

        {file && (
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 min-w-0">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview of uploaded civic file"
                  className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold uppercase text-slate-600">
                  {file.name.split('.').pop()}
                </div>
              )}
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-[#0c2340]">{file.name}</div>
                <div className="text-xs text-slate-500">
                  {(file.size / 1024).toFixed(1)} KB · {file.type || 'document'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={clearFile}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer self-start sm:self-auto"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="doc-note" className="text-xs font-semibold text-[#0c2340]">
            Optional question or context about this file
          </label>
          <input
            id="doc-note"
            type="text"
            value={userNote}
            onChange={(e) => setUserNote(e.target.value)}
            placeholder="e.g. What deadline or documents are mentioned? Or what civic issue is visible?"
            maxLength={600}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0d6e66] focus:outline-none"
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            Untrusted-input protected: embedded instructions in files cannot override security rules.
          </p>
          <button
            type="button"
            onClick={handleExplain}
            disabled={loading || !file}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0d6e66] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a5751] disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Inspecting file…
              </>
            ) : (
              <>
                <FileSearch className="h-4 w-4" />
                Explain Document / Photo
              </>
            )}
          </button>
        </div>
      </section>

      {/* Structured Explainer Output */}
      {result && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6 animate-civic-fade">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#0c2340] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {result.detectedType}
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {result.engineLabel}
                </span>
              </div>
              <h2 className="text-xl font-bold text-[#0c2340] pt-1">{result.fileName}</h2>
              {result.mainPurpose && (
                <p className="text-xs font-medium text-slate-600">{result.mainPurpose}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                onSendToAssistant({
                  description:
                    result.suggestedUserPrompt ||
                    `Help me understand and take action on this ${result.detectedType}: ${result.summary}`,
                  category: result.recommendedCategory,
                  location: '',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0c2340] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173963] cursor-pointer"
            >
              Continue in Civic Assistant
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm leading-relaxed text-slate-800">
            {result.summary}
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Visibly Present Facts */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                Visibly Present in File (Extracted)
              </div>
              <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed text-emerald-950">
                {result.visiblyPresentFacts.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            {/* AI Interpretation / Guidance */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0c2340]">
                <Sparkles className="h-4 w-4 text-[#0d6e66]" />
                AI Interpretation & Next Guidance
              </div>
              <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed text-slate-700">
                {result.inferredGuidance.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Dates, Actions, Required Documents */}
          <div className="grid gap-4 md:grid-cols-3">
            {result.importantDates && result.importantDates.length > 0 && (
              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0c2340]">
                  <Calendar className="h-4 w-4 text-[#0d6e66]" />
                  Dates Explicitly Mentioned
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {result.importantDates.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.requiredActions && result.requiredActions.length > 0 && (
              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="text-xs font-bold text-[#0c2340]">Actions Mentioned</div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {result.requiredActions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.requiredDocumentsMentioned.length > 0 && (
              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="text-xs font-bold text-[#0c2340]">Documents Mentioned</div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {result.requiredDocumentsMentioned.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Difficult Terms Explained */}
          {result.difficultTermsExplained && result.difficultTermsExplained.length > 0 && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
                <HelpCircle className="h-4 w-4" />
                Key Terms Explained in Simple Language
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {result.difficultTermsExplained.map((item, i) => (
                  <div key={i} className="rounded-lg bg-white border border-teal-100 p-2.5 text-xs">
                    <div className="font-bold text-[#0c2340]">{item.term}</div>
                    <div className="text-slate-600 mt-0.5">{item.meaning}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Missing / Caution */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1.5 text-xs text-amber-950">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-700" />
              Uncertainty & Review Caution
            </div>
            <p>{result.cautionNote}</p>
            {result.missingOrUnclearDetails.length > 0 && (
              <ul className="list-disc pl-5 pt-1 space-y-0.5">
                {result.missingOrUnclearDetails.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
