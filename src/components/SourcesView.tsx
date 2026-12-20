import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  Map,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';
import type { CivicSource, HealthResponse, LiveWebResult } from '../types';
import type { Translations } from '../i18n/translations';
import { searchLiveOfficialWeb, searchOfficialSources } from '../lib/api';
import { CivicMap } from './CivicMap';

interface SourcesViewProps {
  t: Translations;
  health: HealthResponse | null;
  onSelectMapLocation: (locationLabel: string) => void;
}

const SCOPE_FILTERS = [
  { id: 'all', label: 'All Jurisdictions' },
  { id: 'kolkata', label: 'Kolkata / KMC' },
  { id: 'sector v', label: 'Salt Lake Sector V (NDITA)' },
  { id: 'bidhannagar', label: 'Salt Lake Residential (BMC)' },
  { id: 'west bengal', label: 'West Bengal State' },
  { id: 'india', label: 'All India' },
];

export function SourcesView({ t, health, onSelectMapLocation }: SourcesViewProps) {
  const [subView, setSubView] = useState<'directory' | 'map'>('directory');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [scope, setScope] = useState('all');
  const [sources, setSources] = useState<CivicSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Optional live official-domain search (Tavily)
  const [liveResults, setLiveResults] = useState<LiveWebResult[]>([]);
  const [liveMsg, setLiveMsg] = useState('');
  const [liveLoading, setLiveLoading] = useState(false);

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

  const handleLiveSearch = async () => {
    if (query.trim().length < 3) {
      setLiveMsg('Enter at least 3 characters above to run live official-domain web search.');
      return;
    }
    setLiveLoading(true);
    setLiveMsg('');
    setLiveResults([]);
    try {
      const res = await searchLiveOfficialWeb({
        q: query.trim(),
        location: scope === 'all' ? 'West Bengal India' : scope,
      });
      setLiveResults(res.results);
      if (res.message) setLiveMsg(res.message);
    } catch (err) {
      setLiveMsg(err instanceof Error ? err.message : 'Live web search unavailable.');
    } finally {
      setLiveLoading(false);
    }
  };

  return (
    <div className="animate-civic-fade space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 max-w-3xl">
          <h1 className="text-3xl font-bold text-[#0c2340]">{t.sourcesPage.title}</h1>
          <p className="text-sm text-slate-600">{t.sourcesPage.subtitle}</p>
        </div>

        {/* Sub-view Switcher: Directory vs Interactive Map */}
        <div className="inline-flex shrink-0 rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setSubView('directory')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              subView === 'directory'
                ? 'bg-[#0c2340] text-white'
                : 'text-slate-600 hover:text-[#0c2340]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Verified Directory
          </button>
          <button
            type="button"
            onClick={() => setSubView('map')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              subView === 'map'
                ? 'bg-[#0c2340] text-white'
                : 'text-slate-600 hover:text-[#0c2340]'
            }`}
          >
            <Map className="h-3.5 w-3.5" />
            Interactive Civic Map
          </button>
        </div>
      </div>

      {subView === 'map' ? (
        <CivicMap onSelectLocation={onSelectMapLocation} />
      ) : (
        <>
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{t.sourcesPage.scopeNote}</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-6">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.sourcesPage.searchPlaceholder}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-[#0d6e66] focus:outline-none"
                />
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm md:col-span-3 focus:border-[#0d6e66] focus:outline-none"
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

              <button
                type="button"
                onClick={handleLiveSearch}
                disabled={liveLoading}
                className="md:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0c2340] bg-white px-3 py-2.5 text-xs font-semibold text-[#0c2340] transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
                title={
                  health?.search?.liveWebConfigured
                    ? 'Search live official .gov.in / municipal portals via Tavily'
                    : 'Requires SEARCH_API_KEY in server .env'
                }
              >
                {liveLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )}
                {health?.search?.liveWebConfigured
                  ? 'Live Official Web Search'
                  : 'Check Live Web Search'}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SCOPE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setScope(f.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    scope === f.id
                      ? 'bg-[#0c2340] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Web Search Panel */}
          {(liveMsg || liveResults.length > 0) && (
            <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0c2340] inline-flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-[#0d6e66]" />
                  Live Official-Domain Web Results (.gov.in / wb.gov.in / kmcgov.in / ndita.org)
                </span>
                <span className="text-[11px] text-slate-500">Tavily Official Filter</span>
              </div>
              {liveMsg && (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  {liveMsg}
                </p>
              )}
              {liveResults.length > 0 && (
                <div className="grid gap-3 md:grid-cols-2">
                  {liveResults.map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-slate-200 p-3 hover:border-[#0d6e66] transition space-y-1 block"
                    >
                      <div className="text-xs font-bold text-[#0c2340] flex items-center justify-between gap-2">
                        <span className="truncate">{item.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#0d6e66]" />
                      </div>
                      <div className="text-[10px] font-mono text-emerald-700">{item.domain}</div>
                      <p className="text-xs text-slate-600 line-clamp-2">{item.snippet}</p>
                    </a>
                  ))}
                </div>
              )}
            </section>
          )}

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
              <p className="text-sm font-semibold text-[#0c2340]">{t.sourcesPage.noMatches}</p>
              <p className="text-xs text-slate-600">
                Try clearing filters, or verify directly on{' '}
                <a
                  href="https://wb.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#0d6e66] underline"
                >
                  wb.gov.in
                </a>{' '}
                or{' '}
                <a
                  href="https://www.myscheme.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#0d6e66] underline"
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
                      <h2 className="text-base font-bold text-[#0c2340] leading-snug">
                        {src.title}
                      </h2>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        {src.issuingOrganization}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0d6e66]" />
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
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0d6e66] hover:text-[#0a5751] hover:underline"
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
        </>
      )}
    </div>
  );
}
