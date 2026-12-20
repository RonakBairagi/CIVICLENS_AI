import {
  CheckCircle2,
  Cpu,
  Lock,
  Scale,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { HealthResponse } from '../types';

interface AboutViewProps {
  health: HealthResponse | null;
}

export function AboutView({ health }: AboutViewProps) {
  return (
    <div className="animate-civic-fade space-y-8 pb-10">
      <div className="space-y-2 max-w-3xl">
        <h1 className="text-3xl font-bold text-[#0f2942]">
          About CivicLens AI, Methodology & Responsible AI
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Built for <strong>MLH HackDay TIU 2026</strong> at Techno India University, Kolkata.
          CivicLens AI transforms confusing public information into simple, verified, and actionable
          guidance — helping citizens understand issues, verify official channels, prepare editable
          documents, and track their next steps.
        </p>
      </div>

      {/* 3 Pillars */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          <h2 className="text-base font-bold text-[#0f2942]">Source-Grounded First</h2>
          <p className="text-xs leading-relaxed text-slate-600">
            Every AI output is validated against a strict JSON schema, and any cited source ID must
            exist in our curated registry of verified official portals. Unknown or hallucinated
            source IDs are automatically stripped on the server.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
          <Lock className="h-5 w-5 text-[#0f766e]" />
          <h2 className="text-base font-bold text-[#0f2942]">Privacy & Security</h2>
          <p className="text-xs leading-relaxed text-slate-600">
            API keys live strictly on the Node/Express backend — never in frontend bundles.
            Uploaded photos and documents are validated in memory (5 MB cap, strict MIME allowlist)
            and are never saved to public disk or exposed to other users.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
          <Scale className="h-5 w-5 text-[#0f2942]" />
          <h2 className="text-base font-bold text-[#0f2942]">Honest Boundaries</h2>
          <p className="text-xs leading-relaxed text-slate-600">
            CivicLens AI never claims a complaint has been submitted automatically, never fabricates
            eligibility criteria or fees, and clearly marks placeholder details so users review
            every fact before sending anything to an authority.
          </p>
        </div>
      </div>

      {/* Architecture Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-[#0f766e]" />
          <h2 className="text-xl font-bold text-[#0f2942]">System Architecture (Hackathon MVP)</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-4 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
            <div className="font-bold text-[#0f2942]">1. Frontend UI</div>
            <p className="text-slate-600">
              React 19 + TypeScript + Vite + Tailwind CSS v4. Multilingual EN/HI/BN dictionary and
              accessible mobile-first layout.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
            <div className="font-bold text-[#0f2942]">2. Express 5 API</div>
            <p className="text-slate-600">
              Zod request validation, Multer v2 memory-only uploads, security headers, and clean
              REST endpoints under <code className="font-mono">/api/*</code>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
            <div className="font-bold text-[#0f2942]">3. Hybrid AI Engine</div>
            <p className="text-slate-600">
              Live Gemini API (text + vision) when <code className="font-mono">GEMINI_API_KEY</code>{' '}
              is set, with transparent fallback to our deterministic source-grounded rule engine.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
            <div className="font-bold text-[#0f2942]">4. Verified Registry & Store</div>
            <p className="text-slate-600">
              {health?.sources.count ?? 17} curated official Kolkata/WB/India portals + atomic local
              JSON report storage (with explicit browser fallback).
            </p>
          </div>
        </div>
      </section>

      {/* Live AI Setup */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-5 w-5 text-[#0f2942]" />
          <h2 className="text-xl font-bold text-[#0f2942]">Enabling Live Gemini AI (Free Tier)</h2>
        </div>
        <p className="text-xs leading-relaxed text-slate-600">
          Current server status:{' '}
          <strong className={health?.ai.geminiConfigured ? 'text-emerald-700' : 'text-amber-800'}>
            {health?.ai.geminiConfigured
              ? `Connected (${health.ai.model})`
              : 'Running in Local Verified Rule-Based Mode'}
          </strong>
        </p>
        <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-700">
          <li>Generate a free-tier API key from Google AI Studio (aistudio.google.com).</li>
          <li>
            Copy <code className="font-mono bg-slate-100 px-1 rounded">.env.example</code> to{' '}
            <code className="font-mono bg-slate-100 px-1 rounded">.env</code> in the project root.
          </li>
          <li>
            Set <code className="font-mono bg-slate-100 px-1 rounded">GEMINI_API_KEY=your_key</code>{' '}
            (do NOT add a <code className="font-mono">VITE_</code> prefix — keep secrets server-side!).
          </li>
          <li>Restart the server. CivicLens AI automatically switches to live Gemini text & vision.</li>
        </ol>
      </section>

      {/* Clear Limitations */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 space-y-2.5">
        <h2 className="text-lg font-bold text-amber-950">Known MVP Limitations</h2>
        <ul className="space-y-1.5 text-xs text-amber-950">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>
              Curated dataset covers 17 verified official portals focused on Kolkata, West Bengal,
              and major national portals — not all Indian municipalities.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>
              No live automated filing into government grievance portals (authorized government API
              access would be required).
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>
              Reports are stored locally on the server instance (JSON file) or browser fallback —
              not yet multi-user authenticated cloud sync (Firebase/Supabase roadmap).
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
