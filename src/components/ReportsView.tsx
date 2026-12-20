import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  ExternalLink,
  Eye,
  FileText,
  Info,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { CivicReport, ReportStatus } from '../types';
import type { Translations } from '../i18n/translations';
import { fetchReports, patchReport, removeReport } from '../lib/api';

interface ReportsViewProps {
  t: Translations;
  refreshTrigger: number;
  onStartNew: () => void;
}

const STATUS_STYLES: Record<ReportStatus, string> = {
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  ready_to_submit: 'bg-blue-50 text-blue-800 border-blue-200',
  submitted_externally: 'bg-amber-50 text-amber-900 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  archived: 'bg-slate-200 text-slate-600 border-slate-300',
};

export function ReportsView({ t, refreshTrigger, onStartNew }: ReportsViewProps) {
  const [reports, setReports] = useState<CivicReport[]>([]);
  const [storageNotice, setStorageNotice] = useState('');
  const [usedFallback, setUsedFallback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showSamples, setShowSamples] = useState(true);

  const [selected, setSelected] = useState<CivicReport | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchReports({
        q: query,
        status: statusFilter,
        category: categoryFilter,
        includeSamples: showSamples,
      });
      setReports(data.reports);
      setStorageNotice(data.storageNotice);
      setUsedFallback(Boolean(data.usedBrowserFallback));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter, categoryFilter, showSamples]);

  useEffect(() => {
    const timer = setTimeout(load, 150);
    return () => clearTimeout(timer);
  }, [load, refreshTrigger]);

  const handleStatusChange = async (report: CivicReport, newStatus: ReportStatus) => {
    if (report.isSample) return;
    try {
      const { report: updated } = await patchReport(report.id, { status: newStatus });
      setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      if (selected?.id === updated.id) setSelected(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  const handleDelete = async (report: CivicReport) => {
    if (report.isSample) return;
    if (!window.confirm(t.reports.deleteConfirm)) return;
    try {
      await removeReport(report.id);
      setReports((prev) => prev.filter((r) => r.id !== report.id));
      if (selected?.id === report.id) setSelected(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete report.');
    }
  };

  const handleCopyDraft = async (report: CivicReport) => {
    if (!report.generatedDraft?.content) return;
    try {
      await navigator.clipboard.writeText(report.generatedDraft.content);
      setCopiedId(report.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError('Clipboard access was blocked by the browser. Please select and copy the draft manually.');
    }
  };

  return (
    <div className="animate-civic-fade space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-[#0f2942]">{t.reports.title}</h1>
          <p className="text-sm text-slate-600">{t.reports.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115e59] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {t.reports.startNew}
        </button>
      </div>

      {/* Honest Storage Notice */}
      {storageNotice && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
            usedFallback
              ? 'border-amber-300 bg-amber-50 text-amber-950'
              : 'border-slate-200 bg-slate-50 text-slate-700'
          }`}
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{storageNotice}</span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.reports.searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#0f766e] focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f766e] focus:outline-none"
          >
            <option value="all">{t.reports.allStatuses}</option>
            {(Object.keys(t.statuses) as ReportStatus[]).map((st) => (
              <option key={st} value={st}>
                {t.statuses[st]}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f766e] focus:outline-none"
          >
            <option value="all">{t.reports.allCategories}</option>
            {(Object.keys(t.categories) as Array<keyof typeof t.categories>)
              .filter((k) => k !== 'auto')
              .map((k) => (
                <option key={k} value={k}>
                  {t.categories[k]}
                </option>
              ))}
          </select>
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={showSamples}
            onChange={(e) => setShowSamples(e.target.checked)}
            className="rounded border-slate-300 accent-[#0f766e]"
          />
          {t.reports.showSamples}
        </label>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          {t.common.loading}
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <FileText className="mx-auto h-8 w-8 text-slate-400" />
          <div className="text-base font-bold text-[#0f2942]">{t.reports.emptyTitle}</div>
          <p className="mx-auto max-w-md text-xs text-slate-600">{t.reports.emptyBody}</p>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115e59] cursor-pointer"
          >
            {t.reports.startNew}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <article
              key={report.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-slate-300"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        STATUS_STYLES[report.status]
                      }`}
                    >
                      {t.statuses[report.status] || report.status}
                    </span>
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800 border border-teal-100">
                      {report.category}
                    </span>
                    {report.isSample && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        {t.reports.sampleBadge}
                      </span>
                    )}
                    {report.isLocalOnly && (
                      <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-semibold text-purple-900">
                        {t.reports.localBadge}
                      </span>
                    )}
                  </div>

                  <h2 className="text-base font-bold text-[#0f2942]">{report.title}</h2>
                  <p className="text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {report.summary || report.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    {report.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {report.location}
                      </span>
                    )}
                    <span>
                      Updated: {new Date(report.updatedAt || report.createdAt).toLocaleString()}
                    </span>
                    <span>Mode: {report.engineMode}</span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {!report.isSample && (
                    <select
                      value={report.status}
                      onChange={(e) =>
                        handleStatusChange(report, e.target.value as ReportStatus)
                      }
                      aria-label="Update report status"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      {(Object.keys(t.statuses) as ReportStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {t.statuses[st]}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelected(report)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f2942] hover:bg-slate-50 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {t.common.view}
                  </button>

                  {!report.isSample && (
                    <button
                      type="button"
                      onClick={() => handleDelete(report)}
                      className="inline-flex items-center justify-center rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete report"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Report Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Report details"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      STATUS_STYLES[selected.status]
                    }`}
                  >
                    {t.statuses[selected.status]}
                  </span>
                  {selected.isSample && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                      {t.reports.sampleBadge}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-[#0f2942]">{selected.title}</h2>
                <p className="text-xs text-slate-500">
                  ID: <span className="font-mono">{selected.id}</span> · Created{' '}
                  {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Description
                </div>
                <p className="rounded-lg bg-slate-50 p-3 text-slate-700 leading-relaxed">
                  {selected.description}
                </p>
              </div>

              {selected.location && (
                <div className="text-xs text-slate-600">
                  <strong className="text-[#0f2942]">Location:</strong> {selected.location}
                </div>
              )}

              {selected.verifiedSources && selected.verifiedSources.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Associated Official Sources
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selected.verifiedSources.map((src) => (
                      <a
                        key={src.id}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:underline"
                      >
                        {src.issuingOrganization}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {selected.generatedDraft && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Saved Draft ({selected.generatedDraft.documentType})
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyDraft(selected)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0f2942] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                    >
                      {copiedId === selected.id ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <ClipboardCopy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === selected.id ? 'Copied' : 'Copy Draft'}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 max-h-72 overflow-y-auto">
                    {selected.generatedDraft.content}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
