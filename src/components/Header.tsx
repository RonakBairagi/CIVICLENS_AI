import { useState } from 'react';
import {
  Globe,
  Menu,
  ShieldCheck,
  X,
  Compass,
  FileText,
  Home,
  BookOpen,
  Info,
} from 'lucide-react';
import type { HealthResponse, Language } from '../types';
import type { Translations } from '../i18n/translations';

export type NavTab = 'home' | 'workspace' | 'sources' | 'reports' | 'about';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  t: Translations;
  health: HealthResponse | null;
}

const LANG_OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'bn', label: 'বাং' },
];

export function Header({
  activeTab,
  onSelectTab,
  language,
  onChangeLanguage,
  t,
  health,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'workspace', label: t.nav.workspace, icon: Compass },
    { id: 'sources', label: t.nav.sources, icon: BookOpen },
    { id: 'reports', label: t.nav.reports, icon: FileText },
    { id: 'about', label: t.nav.about, icon: Info },
  ];

  const handleNav = (id: NavTab) => {
    onSelectTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0f2942] text-white shadow-xs transition group-hover:bg-[#0f766e]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold tracking-tight text-[#0f2942] leading-tight">
              {t.appName}
            </div>
            <div className="text-[11px] font-medium text-slate-500 leading-tight truncate">
              {t.tagline}
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#0f2942]/8 text-[#0f2942]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0f2942]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {health && (
            <span
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                health.ai.geminiConfigured
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
              title={
                health.ai.geminiConfigured
                  ? `Live Gemini AI connected (${health.ai.model})`
                  : 'Running in verified local rule-based mode (no GEMINI_API_KEY configured)'
              }
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  health.ai.geminiConfigured ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
              />
              {health.ai.geminiConfigured ? 'Live AI Ready' : 'Local Verified Mode'}
            </span>
          )}

          {/* Language Switcher */}
          <div
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            role="group"
            aria-label="Language selection"
          >
            <Globe className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition cursor-pointer ${
                  language === opt.code
                    ? 'bg-white text-[#0f2942] shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                aria-pressed={language === opt.code}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-left transition cursor-pointer ${
                    active
                      ? 'bg-[#0f2942]/8 text-[#0f2942]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          {health && (
            <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
              Engine:{' '}
              <span className="font-semibold text-[#0f2942]">
                {health.ai.geminiConfigured
                  ? `Live Gemini (${health.ai.model})`
                  : 'Verified Local Rule-Based Mode'}
              </span>{' '}
              · {health.sources.count} curated official portals
            </div>
          )}
        </div>
      )}
    </header>
  );
}
