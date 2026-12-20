import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Info,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { CivicSource } from '../types';
import type { Translations } from '../i18n/translations';
import { searchOfficialSources } from '../lib/api';

interface SourcesViewProps {
  t: Translations;
}

const SCOPE_FILTERS = [
  { id: 'all', label: 'All Jurisdictions' },
  { id: 'kolkata', label: 'Kolkata / KMC' },
  { id: 'sector v', label: 'Salt Lake Sector V (NDITA)' },
  { id: 'bidhannagar', label: 'Salt Lake Residential (BMC)' },
  { id: 'west bengal', label: 'West Bengal State' },
  { id: 'india', label: 'All India' },
];

export function SourcesView({ t }: SourcesViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [scope, setScope] = useState('all');
  const [sources, setSources] = useState<CivicSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await searchOfficialSources({
          q: query,
          category,
          location: scope === 'all' ? '' : scope,
          limit: 30,
        });
        if (active) setSources(res.sources);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load sources.');
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, category, scope]);

  return (
    <div className="animate-civic-fade space-y-6 pb-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#0f2942]">{t.sourcesPage.title}</h1>
        <p className="max-w-3xl text-sm text-slate-600">{t.sourcesPage.subtitle}</p>
      </div>

      {/* Transparency Disclosure */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>{t.sourcesPage.scopeNote}</span>
      </div>

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.sourcesPage.searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f766e] focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#0f766e] focus:outline-none"
            aria-label="Filter by category"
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

        <div className="flex flex-wrap gap-1.5">
          {SCOPE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setScope(f.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                scope === f.id
                  ? 'bg-[#0f2942] text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          {t.common.loading}
        </div>
      ) : sources.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-[#0f2942]">{t.sourcesPage.noMatches}</p>
          <p className="text-xs text-slate-600">
            Try clearing filters, or search directly on{' '}
            <a
              href="https://wb.gov.in"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#0f766e] underline"
            >
              wb.gov.in
            </a>{' '}
            or{' '}
            <a
              href="https://www.myscheme.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#0f766e] underline"
            >
              myscheme.gov.in
            </a>
            .
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sources.map((src) => (
            <article
              key={src.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
                    <ShieldCheck className="h-3 w-3" />
                    {src.sourceType.replace('-', ' ')}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {t.sourcesPage.lastVerified}: {src.lastVerified}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#0f2942] leading-snug">
                    {src.title}
                  </h2>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    {src.issuingOrganization}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0f766e]" />
                  <span>{src.jurisdictionLabel}</span>
                </div>

                <p className="text-sm leading-relaxed text-slate-600">{src.summary}</p>

                {src.channels?.length > 0 && (
                  <div className="rounded-lg bg-slate-50 p-3 space-y-1">
                    {src.channels.slice(0, 4).map((ch, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                        <Phone className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />
                        <span>
                          <span className="font-semibold">{ch.label}:</span>{' '}
                          <span className="break-all">{ch.value}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50/70 p-2.5 text-[11px] leading-relaxed text-amber-900">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span>{src.limitations}</span>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between gap-3">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f766e] hover:text-[#115e59] hover:underline"
                >
                  {t.results.openPortal}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <span className="text-[11px] font-mono text-slate-400 truncate max-w-[180px]">
                  {src.url.replace(/^https?:\/\//, '')}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
