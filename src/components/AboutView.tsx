import {
  CheckCircle2,
  Cpu,
  Globe,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { HealthResponse, Language } from '../types';

interface AboutViewProps {
  health: HealthResponse | null;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: (val: boolean) => void;
}

export function AboutView({
  health,
  language,
  onChangeLanguage,
  reducedMotion,
  onToggleReducedMotion,
}: AboutViewProps) {
  const integrations = [
    {
      name: 'Google Gemini (LLM, Vision & Chat)',
      ready: Boolean(health?.ai?.geminiConfigured),
      status: health?.ai?.geminiConfigured
        ? `Connected (${health.ai.model})`
        : 'Not configured — Local rule engine active',
      envVar: 'GEMINI_API_KEY',
    },
    {
      name: 'Tavily Official-Domain Web Search',
      ready: Boolean(health?.search?.liveWebConfigured),
      status: health?.search?.liveWebConfigured
        ? 'Connected (official .gov.in domains only)'
        : 'Optional — Curated 17-portal registry active',
      envVar: 'SEARCH_API_KEY',
    },
    {
      name: 'Interactive Civic Map (Leaflet + OSM)',
      ready: true,
      status: 'Active (OpenStreetMap, zero API key required)',
      envVar: 'None required',
    },
    {
      name: 'Personal Report Storage',
      ready: true,
      status: 'Local atomic JSON file (browser fallback if API unreachable)',
      envVar: 'REPORTS_DB_PATH (optional)',
    },
  ];

  return (
    <div className="animate-civic-fade space-y-8 pb-10">
      <div className="space-y-1.5 max-w-3xl">
        <h1 className="text-3xl font-bold text-[#0c2340]">
          Settings, Integrations & Responsible AI
        </h1>
        <p className="text-sm text-slate-600">
          Manage language and accessibility preferences, inspect live integration status, and review
          how CivicLens AI keeps public information grounded and private.
        </p>
      </div>

      {/* Preferences Row */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0c2340]">
            <Globe className="h-4 w-4 text-[#0d6e66]" />
            Interface & AI Language
          </div>
          <p className="text-xs text-slate-600">
            Changing language updates navigation, guidance, and drafts without losing what you have
            already typed. Official portal names and URLs are preserved verbatim.
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिन्दी (Hindi)' },
                { code: 'bn', label: 'বাংলা (Bengali)' },
              ] as Array<{ code: Language; label: string }>
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  language === opt.code
                    ? 'border-[#0c2340] bg-[#0c2340] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0c2340]">
            <Sparkles className="h-4 w-4 text-[#0d6e66]" />
            Background Motion Accessibility
          </div>
          <p className="text-xs text-slate-600">
            CivicLens AI automatically obeys your OS <code className="font-mono">prefers-reduced-motion</code>{' '}
            setting and pauses when the tab is hidden. You can also pause background motion here.
          </p>
          <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => onToggleReducedMotion(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#0d6e66]"
            />
            Pause ambient background motion
          </label>
        </div>
      </section>

      {/* Integration Status Grid */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-[#0d6e66]" />
          <h2 className="text-xl font-bold text-[#0c2340]">Live Integration Status</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {integrations.map((intg) => (
            <div
              key={intg.name}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#0c2340]">{intg.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    intg.ready
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {intg.ready ? 'Ready' : 'Fallback'}
                </span>
              </div>
              <div className="text-slate-600">{intg.status}</div>
              <div className="font-mono text-[10px] text-slate-500">Env: {intg.envVar}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Local Secret Setup Guide */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-5 w-5 text-[#0c2340]" />
          <h2 className="text-xl font-bold text-[#0c2340]">
            Configuring API Keys Safely (Server-Side Only)
          </h2>
        </div>
        <ol className="list-decimal pl-5 space-y-1.5 text-xs leading-relaxed text-slate-700">
          <li>
            Copy <code className="font-mono bg-slate-100 px-1 rounded">.env.example</code> to{' '}
            <code className="font-mono bg-slate-100 px-1 rounded">.env</code> locally (never commit{' '}
            <code className="font-mono">.env</code> — it is already in <code className="font-mono">.gitignore</code>).
          </li>
          <li>
            Set <code className="font-mono bg-slate-100 px-1 rounded">GEMINI_API_KEY</code> and{' '}
            <code className="font-mono bg-slate-100 px-1 rounded">GEMINI_MODEL=gemini-2.5-flash</code>{' '}
            (do NOT add a <code className="font-mono">VITE_</code> prefix).
          </li>
          <li>
            Optionally set <code className="font-mono bg-slate-100 px-1 rounded">SEARCH_API_KEY</code>{' '}
            for live official-domain Tavily search.
          </li>
          <li>
            For deployment (Render / Railway / Fly), paste these variables into your host’s
            encrypted environment-variable settings — never inside client bundles or GitHub.
          </li>
        </ol>
      </section>

      {/* Responsible AI Pillars */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          <h3 className="text-sm font-bold text-[#0c2340]">Verified Citation Guard</h3>
          <p className="text-xs leading-relaxed text-slate-600">
            AI outputs are schema-validated via Zod, and unknown/invented source IDs are stripped
            server-side before display.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
          <Lock className="h-5 w-5 text-[#0d6e66]" />
          <h3 className="text-sm font-bold text-[#0c2340]">Privacy & Memory-Only Uploads</h3>
          <p className="text-xs leading-relaxed text-slate-600">
            Uploaded photos and notices are checked against a 5 MB MIME allowlist in RAM and never
            saved to disk. Untrusted file content cannot override system instructions.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
          <Scale className="h-5 w-5 text-[#0c2340]" />
          <h3 className="text-sm font-bold text-[#0c2340]">Honest Boundaries</h3>
          <p className="text-xs leading-relaxed text-slate-600">
            No fake submission receipts, no fabricated eligibility rules, and clear separation
            between verified official links, AI interpretation, and user input.
          </p>
        </div>
      </div>

      {/* Limitations */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-2 text-xs text-amber-950">
        <div className="font-bold text-sm">Known MVP Limitations</div>
        <ul className="space-y-1.5">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>
              Curated dataset covers 17 official portals focused on Kolkata, West Bengal, and major
              national services — not comprehensive coverage of all Indian municipalities.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>
              Reports use a local server JSON file (or browser fallback), not multi-user
              authenticated cloud sync (Supabase/Firebase integration planned post-hackathon).
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
