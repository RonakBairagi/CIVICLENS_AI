import { useEffect, useState } from 'react';
import { CivicBackdrop, type BackdropIntensity } from './components/CivicBackdrop';
import { Header, type NavTab } from './components/Header';
import { LandingView } from './components/LandingView';
import { WorkspaceView } from './components/WorkspaceView';
import { SourcesView } from './components/SourcesView';
import { DocumentExplainerView } from './components/DocumentExplainerView';
import { DraftGeneratorView } from './components/DraftGeneratorView';
import { ReportsView } from './components/ReportsView';
import { AboutView } from './components/AboutView';
import { TRANSLATIONS } from './i18n/translations';
import { fetchHealth } from './lib/api';
import type { CivicAnalysisResult, CivicCategory, HealthResponse, Language } from './types';

const LANG_STORAGE_KEY = 'civiclens_language_pref';
const MOTION_STORAGE_KEY = 'civiclens_reduced_motion';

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
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      return localStorage.getItem(MOTION_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [health, setHealth] = useState<HealthResponse | null>(null);

  // Shared civic workflow state (preserved across language switches and tab navigation!)
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CivicCategory>('auto');
  const [location, setLocation] = useState('');
  const [analysisResult, setAnalysisResult] = useState<CivicAnalysisResult | null>(null);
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
    try {
      localStorage.setItem(MOTION_STORAGE_KEY, String(reducedMotion));
    } catch {
      // Ignore storage restrictions
    }
  }, [reducedMotion]);

  useEffect(() => {
    fetchHealth()
      .then((h) => setHealth(h))
      .catch(() => setHealth(null));
  }, []);

  const navigateTo = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadIntoAssistant = (payload: {
    description: string;
    category: CivicCategory;
    location: string;
  }) => {
    setDescription(payload.description);
    setCategory(payload.category);
    setLocation(payload.location);
    setAnalysisResult(null);
    navigateTo('assistant');
  };

  const handleSelectMapLocation = (locLabel: string) => {
    setLocation(locLabel);
    navigateTo('assistant');
  };

  // Page-specific subtle animated background intensity
  const backdropIntensity: BackdropIntensity =
    activeTab === 'home'
      ? 'hero'
      : activeTab === 'assistant' || activeTab === 'services'
        ? 'workspace'
        : 'reading';

  return (
    <div className="relative min-h-screen flex flex-col text-[#0f172a]">
      <CivicBackdrop intensity={backdropIntensity} reducedMotion={reducedMotion} />

      <Header
        activeTab={activeTab}
        onSelectTab={navigateTo}
        language={language}
        onChangeLanguage={setLanguage}
        t={t}
        health={health}
      />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8">
        {activeTab === 'home' && (
          <LandingView
            t={t}
            health={health}
            onStartAssistant={() => navigateTo('assistant')}
            onSelectTab={navigateTo}
            onLoadScenario={handleLoadIntoAssistant}
          />
        )}

        {activeTab === 'assistant' && (
          <WorkspaceView
            t={t}
            language={language}
            description={description}
            setDescription={setDescription}
            category={category}
            setCategory={setCategory}
            location={location}
            setLocation={setLocation}
            result={analysisResult}
            setResult={setAnalysisResult}
            onOpenGenerator={() => navigateTo('generator')}
            onReportSaved={() => setReportsRefresh((n) => n + 1)}
          />
        )}

        {activeTab === 'services' && (
          <SourcesView
            t={t}
            health={health}
            onSelectMapLocation={handleSelectMapLocation}
          />
        )}

        {activeTab === 'documents' && (
          <DocumentExplainerView
            language={language}
            onSendToAssistant={handleLoadIntoAssistant}
          />
        )}

        {activeTab === 'generator' && (
          <DraftGeneratorView
            t={t}
            language={language}
            activeContext={{
              description,
              category,
              location,
              analysis: analysisResult,
            }}
            onReportSaved={() => setReportsRefresh((n) => n + 1)}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            t={t}
            refreshTrigger={reportsRefresh}
            onStartNew={() => navigateTo('assistant')}
          />
        )}

        {activeTab === 'settings' && (
          <AboutView
            health={health}
            language={language}
            onChangeLanguage={setLanguage}
            reducedMotion={reducedMotion}
            onToggleReducedMotion={setReducedMotion}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-slate-200/90 bg-white/90 backdrop-blur-xs no-print">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <strong className="text-[#0c2340]">CivicLens AI</strong> — {t.tagline} · MLH HackDay
            TIU 2026
          </div>
          <div>
            Not a government agency. Always verify official portals, eligibility, and contacts
            before acting.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
