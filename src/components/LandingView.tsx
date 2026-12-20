import {
  ArrowRight,
  BookOpenCheck,
  ClipboardCheck,
  FilePenLine,
  FileSearch,
  Map,
  MessageSquareText,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { CivicCategory, HealthResponse } from '../types';
import { DEMO_SCENARIOS, type Translations } from '../i18n/translations';
import type { NavTab } from './Header';

interface LandingViewProps {
  t: Translations;
  health: HealthResponse | null;
  onStartAssistant: () => void;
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
  onStartAssistant,
  onSelectTab,
  onLoadScenario,
}: LandingViewProps) {
  const steps = [
    {
      num: '01',
      label: t.workflow.describe,
      icon: MessageSquareText,
      desc: 'Explain your concern in plain English, Hindi, or Bengali — no jargon required.',
    },
    {
      num: '02',
      label: t.workflow.understand,
      icon: Sparkles,
      desc: 'Structured summary, likely department, and missing-info checklist.',
    },
    {
      num: '03',
      label: t.workflow.verify,
      icon: BookOpenCheck,
      desc: 'Official portals matched with scope notes and last-verified dates.',
    },
    {
      num: '04',
      label: t.workflow.act,
      icon: FilePenLine,
      desc: 'Editable complaint, enquiry, or checklist with explicit [PLACEHOLDER] tags.',
    },
    {
      num: '05',
      label: t.workflow.track,
      icon: ClipboardCheck,
      desc: 'Save and revisit reports privately — never falsely marked submitted.',
    },
  ];

  const capabilities = [
    {
      icon: MessageSquareText,
      title: 'Civic Assistant',
      desc: 'Natural-language intake, structured explanations, and contextual follow-up chat.',
      tab: 'assistant' as NavTab,
    },
    {
      icon: FileSearch,
      title: 'Document Explainer',
      desc: 'Separate visibly extracted notice facts, dates, and terms from AI guidance.',
      tab: 'documents' as NavTab,
    },
    {
      icon: Map,
      title: 'Jurisdiction Map',
      desc: 'Open-source Leaflet map distinguishing KMC, Sector V (NDITA), and Salt Lake (BMC).',
      tab: 'services' as NavTab,
    },
  ];

  return (
    <div className="animate-civic-fade space-y-14 pb-10">
      {/* Editorial Hero (uses open whitespace so subtle backdrop shines calmly) */}
      <section className="pt-4 sm:pt-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/85 px-3 py-1 text-xs font-medium text-slate-700 backdrop-blur-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0d6e66]" aria-hidden="true" />
            {t.hero.badge}
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-[#0c2340] sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
            {t.hero.title}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {t.hero.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartAssistant}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0c2340] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0d6e66] cursor-pointer"
            >
              {t.hero.primaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('services')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-5 py-3 text-sm font-semibold text-[#0c2340] transition hover:bg-slate-50 cursor-pointer"
            >
              {t.hero.secondaryCta}
            </button>
          </div>
        </div>

        {/* Minimal Trust Ledger (honest live state only) */}
        <div className="mt-8 lg:mt-0 lg:col-span-4 rounded-2xl border border-slate-200/90 bg-white/90 p-5 shadow-xs backdrop-blur-xs space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Live System Transparency
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">AI Engine</span>
              <span className="font-semibold text-[#0c2340]">
                {health?.ai?.geminiConfigured ? `Gemini (${health.ai.model})` : 'Local Rule Engine'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">Verified Registry</span>
              <span className="font-semibold text-[#0c2340]">
                {health?.sources?.count ?? 17} Official Portals
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">Live Web Search</span>
              <span className="font-semibold text-[#0c2340]">
                {health?.search?.liveWebConfigured ? 'Tavily Active' : 'Registry Only'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">Civic Map</span>
              <span className="font-semibold text-[#0c2340]">OpenStreetMap (Free)</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">Languages</span>
              <span className="font-semibold text-[#0c2340]">EN · हिंदी · বাংলা</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0d6e66] hover:underline cursor-pointer"
          >
            <Scale className="h-3.5 w-3.5" />
            View configuration & responsible-AI details
          </button>
        </div>
      </section>

      {/* Subtle Divider Rule */}
      <hr className="border-slate-200/80" />

      {/* 3 Core Product Pillars */}
      <section className="grid gap-6 md:grid-cols-3">
        {capabilities.map((cap) => {
          const Icon = cap.icon;
          return (
            <button
              key={cap.title}
              type="button"
              onClick={() => onSelectTab(cap.tab)}
              className="group space-y-2.5 rounded-xl border border-slate-200/80 bg-white/85 p-5 text-left transition hover:border-[#0d6e66] cursor-pointer"
            >
              <Icon className="h-5 w-5 text-[#0d6e66]" aria-hidden="true" />
              <div className="text-base font-bold text-[#0c2340] flex items-center justify-between">
                {cap.title}
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#0d6e66]" />
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{cap.desc}</p>
            </button>
          );
        })}
      </section>

      {/* 5-Step Workflow Strip */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-[#0c2340]">{t.hero.workflowTitle}</h2>
          <p className="text-sm text-slate-600">{t.hero.forWhoBody}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="space-y-2 border-t-2 border-slate-200 pt-3.5 transition hover:border-[#0d6e66]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-[#0d6e66]">
                    {step.num}
                  </span>
                  <Icon className="h-4 w-4 text-slate-500" aria-hidden="true" />
                </div>
                <div className="text-sm font-bold text-[#0c2340]">{step.label}</div>
                <p className="text-xs leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Realistic Kolkata Scenarios */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-[#0c2340]">{t.hero.examplesTitle}</h2>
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
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white/90 p-5 text-left transition hover:border-[#0c2340] cursor-pointer"
            >
              <div className="space-y-2">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-[#0d6e66]">
                  {sc.tag}
                </span>
                <div className="text-base font-bold text-[#0c2340]">{sc.title}</div>
                <p className="text-sm leading-relaxed text-slate-600">{sc.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{sc.location}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0c2340] group-hover:text-[#0d6e66]">
                  Try scenario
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
