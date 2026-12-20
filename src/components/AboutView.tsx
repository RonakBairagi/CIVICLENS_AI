import { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Globe,
  Loader2,
  Lock,
  Moon,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
  Sun,
  Terminal,
  UserCheck,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { fetchHealth } from '../lib/api';
import type { HealthResponse, Language, ServiceHealthState } from '../types';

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
  const { theme, setTheme } = useTheme();
  const { user, configured: firebaseReady, signInWithGoogle, signOut, error: authError } = useAuth();
  const [liveHealth, setLiveHealth] = useState<HealthResponse | null>(health);
  const [probing, setProbing] = useState(false);
  const [probeError, setProbeError] = useState('');

  const activeHealth = liveHealth ?? health;

  const handleProbe = async () => {
    setProbing(true);
    setProbeError('');
    try {
      const fresh = await fetchHealth(true);
      setLiveHealth(fresh);
    } catch (err) {
      setProbeError(err instanceof Error ? err.message : 'Unable to run live health check.');
    } finally {
      setProbing(false);
    }
  };

  const badgeMeta: Record<ServiceHealthState, { label: string; className: string }> = {
    ready: { label: 'Ready', className: 'bg-emerald-100 text-emerald-800' },
    configured: { label: 'Configured', className: 'bg-blue-50 text-blue-800 border border-blue-200' },
    not_configured: { label: 'Not configured', className: 'bg-slate-100 text-slate-700' },
    fallback: { label: 'Fallback', className: 'bg-amber-100 text-amber-900' },
    error: { label: 'Error / Degraded', className: 'bg-red-50 text-red-800 border border-red-200' },
  };

  const aiState: ServiceHealthState = activeHealth?.ai?.status
    ? activeHealth.ai.status
    : activeHealth?.ai?.geminiConfigured
      ? 'configured'
      : 'not_configured';

  const searchState: ServiceHealthState = activeHealth?.search?.status
    ? activeHealth.search.status
    : activeHealth?.search?.liveWebConfigured
      ? 'configured'
      : 'not_configured';

  const firebaseState: ServiceHealthState = authError
    ? 'error'
    : firebaseReady
      ? user
        ? 'ready'
        : 'configured'
      : 'not_configured';

  const integrations: Array<{
    name: string;
    state: ServiceHealthState;
    status: string;
    envVar: string;
  }> = [
    {
      name: 'Google Gemini (LLM, Vision & Chat)',
      state: aiState,
      status:
        activeHealth?.ai?.message ||
        (activeHealth?.ai?.geminiConfigured
          ? `Key configured (${activeHealth.ai.model}) — click Check Live Connections`
          : 'GEMINI_API_KEY not set — local rule engine active'),
      envVar: 'GEMINI_API_KEY + GEMINI_MODEL (gemini-3.5-flash-lite)',
    },
    {
      name: 'Tavily Official-Domain Web Search',
      state: searchState,
      status:
        activeHealth?.search?.message ||
        (activeHealth?.search?.liveWebConfigured
          ? `Key detected (${activeHealth.search.envVarDetected || 'server secret'}) — click Check Live Connections`
          : 'TAVILY_API_KEY / SEARCH_API_KEY not set — curated 17-portal registry active'),
      envVar: 'TAVILY_API_KEY or SEARCH_API_KEY',
    },
    {
      name: 'Firebase Google Authentication',
      state: firebaseState,
      status: authError
        ? authError
        : firebaseReady
          ? user
            ? `Signed in as ${user.email || user.displayName}`
            : 'Configured — user is currently signed out'
          : 'Not configured — set VITE_FIREBASE_* build variables',
      envVar: 'VITE_FIREBASE_API_KEY, AUTH_DOMAIN, PROJECT_ID, APP_ID',
    },
    {
      name: 'Interactive Civic Map (Leaflet + OSM)',
      state: 'ready',
      status: 'Active (OpenStreetMap, zero API key required)',
      envVar: 'None required',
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
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0c2340]">
            {theme === 'dark' ? (
              <Moon className="h-4 w-4 text-amber-400" />
            ) : (
              <Sun className="h-4 w-4 text-[#0d6e66]" />
            )}
            Appearance (Theme)
          </div>
          <p className="text-xs text-slate-600">
            Persists across refreshes and follows your system theme by default.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                theme === 'light'
                  ? 'border-[#0c2340] bg-[#0c2340] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                theme === 'dark'
                  ? 'border-[#0d6e66] bg-[#0d6e66] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0c2340]">
            <UserCheck className="h-4 w-4 text-[#0d6e66]" />
            Account (Firebase Google)
          </div>
          {user ? (
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-[#0c2340]">{user.displayName || 'Signed in'}</div>
              <div className="text-slate-600 truncate">{user.email}</div>
              <button
                type="button"
                onClick={signOut}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-600">
                {firebaseReady
                  ? 'Sign in with your Google account using Firebase Authentication.'
                  : 'Set VITE_FIREBASE_* variables to enable Google sign-in.'}
              </p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="rounded-lg bg-[#0c2340] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0d6e66] cursor-pointer"
              >
                Continue with Google
              </button>
              {authError && <p className="text-[11px] text-amber-900">{authError}</p>}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0c2340]">
            <Sparkles className="h-4 w-4 text-[#0d6e66]" />
            Background Motion
          </div>
          <p className="text-xs text-slate-600">
            Obeys <code className="font-mono">prefers-reduced-motion</code> and pauses when the tab
            is hidden.
          </p>
          <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => onToggleReducedMotion(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#0d6e66]"
            />
            Pause animated background
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0c2340]">
          <Globe className="h-4 w-4 text-[#0d6e66]" />
          Interface & AI Language
        </div>
        <p className="text-xs text-slate-600">
          Changing language preserves entered text and official portal names/URLs.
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
      </section>

      {/* Integration Status Grid */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-[#0d6e66]" />
            <h2 className="text-xl font-bold text-[#0c2340]">Live Integration Status</h2>
          </div>
          <button
            type="button"
            onClick={handleProbe}
            disabled={probing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0c2340] hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
          >
            {probing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Check Live Connections
          </button>
        </div>

        {probeError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {probeError}
          </p>
        )}

        <div className="grid gap-3 md:grid-cols-2">
          {integrations.map((intg) => {
            const meta = badgeMeta[intg.state] || badgeMeta.not_configured;
            return (
              <div
                key={intg.name}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#0c2340]">{intg.name}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.className}`}>
                    {meta.label}
                  </span>
                </div>
                <div className="text-slate-600">{intg.status}</div>
                <div className="font-mono text-[10px] text-slate-500">Env: {intg.envVar}</div>
              </div>
            );
          })}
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
            <code className="font-mono bg-slate-100 px-1 rounded">GEMINI_MODEL=gemini-3.5-flash-lite</code>{' '}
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
