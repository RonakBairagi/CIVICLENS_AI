import { useEffect, useState } from 'react';
import { Header, type NavTab } from './components/Header';
import { LandingView } from './components/LandingView';
import { WorkspaceView } from './components/WorkspaceView';
import { SourcesView } from './components/SourcesView';
import { ReportsView } from './components/ReportsView';
import { AboutView } from './components/AboutView';
import { TRANSLATIONS } from './i18n/translations';
import { fetchHealth } from './lib/api';
import type { CivicCategory, HealthResponse, Language } from './types';

const LANG_STORAGE_KEY = 'civiclens_language_pref';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'hi' || saved === 'bn') return saved;
    } catch {
      // Ignore storage restrictions
    }
    return 'en';
  });
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [prefill, setPrefill] = useState<{
    description: string;
    category: CivicCategory;
    location: string;
    nonce: number;
  } | null>(null);
  const [reportsRefresh, setReportsRefresh] = useState(0);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage restrictions
    }
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    fetchHealth()
      .then((h) => setHealth(h))
      .catch(() => setHealth(null));
  }, []);

  const handleLoadScenario = (scenario: {
    description: string;
    category: CivicCategory;
    location: string;
  }) => {
    setPrefill({ ...scenario, nonce: Date.now() });
    setActiveTab('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8fa] text-[#0f172a]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        language={language}
        onChangeLanguage={setLanguage}
        t={t}
        health={health}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8">
        {activeTab === 'home' && (
          <LandingView
            t={t}
            health={health}
            onStartWorkspace={() => {
              setActiveTab('workspace');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectTab={setActiveTab}
            onLoadScenario={handleLoadScenario}
          />
        )}

        {activeTab === 'workspace' && (
          <WorkspaceView
            t={t}
            language={language}
            prefill={prefill}
            onReportSaved={() => setReportsRefresh((n) => n + 1)}
          />
        )}

        {activeTab === 'sources' && <SourcesView t={t} />}

        {activeTab === 'reports' && (
          <ReportsView
            t={t}
            refreshTrigger={reportsRefresh}
            onStartNew={() => {
              setActiveTab('workspace');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'about' && <AboutView health={health} />}
      </main>

      <footer className="border-t border-slate-200 bg-white no-print">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <strong className="text-[#0f2942]">CivicLens AI</strong> — {t.tagline} · MLH HackDay
            TIU 2026
          </div>
          <div>
            Not a government portal. Always verify eligibility, fees, and contacts on official
            sources before acting.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
