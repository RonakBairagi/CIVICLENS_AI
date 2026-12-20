import { useState } from 'react';
import {
  Globe,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  X,
  Home,
  MessageSquareText,
  Compass,
  FileSearch,
  FilePenLine,
  FolderKanban,
  SlidersHorizontal,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { AuthButton } from './AuthButton';
import type { HealthResponse, Language } from '../types';
import type { Translations } from '../i18n/translations';

export type NavTab =
  | 'home'
  | 'assistant'
  | 'services'
  | 'documents'
  | 'generator'
  | 'reports'
  | 'settings';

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
  const { theme, toggleTheme } = useTheme();

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'assistant', label: t.nav.assistant, icon: MessageSquareText },
    { id: 'services', label: t.nav.services, icon: Compass },
    { id: 'documents', label: t.nav.documents, icon: FileSearch },
    { id: 'generator', label: t.nav.generator, icon: FilePenLine },
    { id: 'reports', label: t.nav.reports, icon: FolderKanban },
    { id: 'settings', label: t.nav.settings, icon: SlidersHorizontal },
  ];

  const handleNav = (id: NavTab) => {
    onSelectTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/92 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex shrink-0 items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0c2340] text-white transition group-hover:bg-[#0d6e66]">
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div className="hidden sm:block min-w-0">
            <div className="text-sm font-bold tracking-tight text-[#0c2340] leading-tight">
              {t.appName}
            </div>
            <div className="text-[10px] font-medium text-slate-500 leading-tight truncate">
              {t.tagline}
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-0.5" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#0c2340] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0c2340]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {health?.ai && (
            <button
              type="button"
              onClick={() => handleNav('settings')}
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                health.ai?.geminiConfigured
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
              }`}
              title="Open Settings to view AI and search integration status"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  health.ai?.geminiConfigured ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
              />
              {health.ai?.geminiConfigured ? 'Live AI' : 'Local Mode'}
            </button>
          )}

          {/* Language Switcher (preserves form state) */}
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
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  language === opt.code
                    ? 'bg-white text-[#0c2340] shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                aria-pressed={language === opt.code}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Dark / Light Theme Switch */}
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#0c2340]" aria-hidden="true" />
            )}
          </button>

          {/* Firebase Google Sign-In */}
          <AuthButton />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex xl:hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 xl:hidden">
          <nav className="grid gap-1 sm:grid-cols-2" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-left transition cursor-pointer ${
                    active
                      ? 'bg-[#0c2340] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
