import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  FilePenLine,
  MessageSquareText,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { CivicCategory, HealthResponse } from '../types';
import { DEMO_SCENARIOS, type Translations } from '../i18n/translations';
import type { NavTab } from './Header';

interface LandingViewProps {
  t: Translations;
  health: HealthResponse | null;
  onStartWorkspace: () => void;
  onSelectTab: (tab: NavTab) => void;
  onLoadScenario: (scenario: {
    description: string;
    category: CivicCategory;
    location: string;
  }) => void;
}

export function LandingView({
  t,
  health,
  onStartWorkspace,
  onSelectTab,
  onLoadScenario,
}: LandingViewProps) {
  const steps = [
    {
      num: '01',
      label: t.workflow.describe,
      icon: MessageSquareText,
      desc: 'Explain your issue or question in ordinary words — English, Hindi, or Bengali.',
    },
    {
      num: '02',
      label: t.workflow.understand,
      icon: Sparkles,
      desc: 'Get a plain-language summary, likely department, and missing-info checklist.',
    },
    {
      num: '03',
      label: t.workflow.verify,
      icon: BookOpenCheck,
      desc: 'See matched official portals with jurisdiction scope notes and last-verified dates.',
    },
    {
      num: '04',
      label: t.workflow.act,
      icon: FilePenLine,
      desc: 'Generate an editable complaint, enquiry, or checklist with clear placeholders.',
    },
    {
      num: '05',
      label: t.workflow.track,
      icon: ClipboardCheck,
      desc: 'Save your report and track progress privately — no fake auto-submission claims.',
    },
  ];

  return (
    <div className="animate-civic-fade space-y-12 pb-8">
      {/* Hero Section */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t.hero.badge}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#0f2942] sm:text-5xl sm:leading-[1.12]">
              {t.hero.title}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartWorkspace}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0f766e] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#115e59] cursor-pointer"
              >
                {t.hero.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('sources')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0f2942] transition hover:bg-slate-50 cursor-pointer"
              >
                {t.hero.secondaryCta}
              </button>
            </div>
          </div>

          {/* Right Grounding Card (real honest stats only, zero fake metrics) */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50/90 p-5 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Platform Status (Live)
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div>
                  <div className="text-sm font-semibold text-[#0f2942]">
                    {health?.sources.count ?? 17} Curated Official Portals
                  </div>
                  <div className="text-xs text-slate-600">
                    KMC, Salt Lake Sector V (NDITA), Bidhannagar (BMC), WB State & India portals.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" />
                <div>
                  <div className="text-sm font-semibold text-[#0f2942]">
                    Strict Source Separation
                  </div>
                  <div className="text-xs text-slate-600">
                    Verified official links are visually separated from AI-generated guidance and user input.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0f2942]" />
                <div>
                  <div className="text-sm font-semibold text-[#0f2942]">
                    English · हिंदी · বাংলা
                  </div>
                  <div className="text-xs text-slate-600">
                    Accessible multilingual workflow preserving exact official names and URLs.
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-3 text-xs text-slate-600">
              AI Mode:{' '}
              <span className="font-semibold text-[#0f2942]">
                {health?.ai.geminiConfigured
                  ? `Live Gemini (${health.ai.model})`
                  : 'Verified Local Rule-Based Engine'}
              </span>
              {!health?.ai.geminiConfigured && (
                <p className="mt-1 text-[11px] text-amber-800">
                  Add a free-tier <code className="font-mono">GEMINI_API_KEY</code> in{' '}
                  <code className="font-mono">.env</code> to unlock live LLM & vision analysis.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5-Step Defining Workflow */}
      <section className="space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#0f2942]">{t.hero.workflowTitle}</h2>
            <p className="text-sm text-slate-600">{t.hero.forWhoBody}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f2942]/6 text-[#0f2942]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-wider text-slate-400">
                    {step.num}
                  </span>
                </div>
                <div className="text-sm font-bold text-[#0f2942]">{step.label}</div>
                <p className="text-xs leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Clickable Demo Scenarios */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-[#0f2942]">{t.hero.examplesTitle}</h2>
          <p className="text-sm text-slate-600">{t.hero.examplesSubtitle}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {DEMO_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() =>
                onLoadScenario({
                  description: sc.description,
                  category: sc.category,
                  location: sc.location,
                })
              }
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-2xs transition hover:border-[#0f766e] hover:shadow-sm cursor-pointer"
            >
              <div className="space-y-2">
                <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 group-hover:bg-teal-50 group-hover:text-teal-800">
                  {sc.tag}
                </span>
                <div className="text-base font-bold text-[#0f2942]">{sc.title}</div>
                <p className="text-sm leading-relaxed text-slate-600">{sc.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                <span>Location: {sc.location}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0f766e]">
                  Try in Workspace
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
