import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, FileCheck2, Moon, RotateCcw, Sun } from 'lucide-react';
import type {
  AnalyzeResponse,
  KagazAnalysis,
  LanguageCode,
  SampleDocId,
  SelectedDocument,
} from './types';
import { UI_COPY, getLanguageMeta } from './utils/i18n';
import { isValidLanguageCode } from './utils/languages';
import { computeDocumentHash, resolveUploadMimeType, validateUploadFile } from './utils/kagazLogic';
import { optimizeImageForUpload } from './utils/imageOptimize';
import { generateSampleDocument } from './utils/sampleDocs';
import { LandingPage } from './components/LandingPage';
import { LanguageSelector } from './components/LanguageSelector';
import { UploadZone } from './components/UploadZone';
import { AnalysisLoader } from './components/AnalysisLoader';
import { ResultsDashboard } from './components/ResultsDashboard';

const LANG_STORAGE_KEY = 'kagaz_preferred_lang';
const WORKSPACE_THEME_KEY = 'kagaz_workspace_theme';

type AppRoute = 'landing' | 'workspace';
type WorkspaceTheme = 'light' | 'dark';
type TransitionPhase = 'idle' | 'exiting' | 'entering';
type TransitionDirection = 'to-workspace' | 'to-landing';

const EXIT_DURATION_MS = 260;
const ENTER_DURATION_MS = 560;

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return 'landing';
  return window.location.hash === '#/workspace' ? 'workspace' : 'landing';
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('idle');
  const [transitionDirection, setTransitionDirection] = useState<TransitionDirection>('to-workspace');
  const routeRef = useRef<AppRoute>(route);
  const exitTimerRef = useRef<number | null>(null);
  const enterTimerRef = useRef<number | null>(null);
  const analysisAbortRef = useRef<AbortController | null>(null);
  const userCancelledRef = useRef(false);
  const [workspaceTheme, setWorkspaceTheme] = useState<WorkspaceTheme>(() => {
    try {
      const saved = window.localStorage.getItem(WORKSPACE_THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage failures
    }
    return 'light';
  });
  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (isValidLanguageCode(saved)) return saved;
    } catch {
      // Ignore storage failures
    }
    return 'mr';
  });

  const [selectedDoc, setSelectedDoc] = useState<SelectedDocument | null>(null);
  const [isGeneratingSample, setIsGeneratingSample] = useState<SampleDocId | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<KagazAnalysis | null>(null);
  const [analyzedLanguage, setAnalyzedLanguage] = useState<LanguageCode>('mr');

  const copy = UI_COPY[language];
  const langMeta = getLanguageMeta(language);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  const clearTransitionTimers = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
  }, []);

  const cancelPendingAnalysis = useCallback(() => {
    if (analysisAbortRef.current) {
      userCancelledRef.current = true;
      analysisAbortRef.current.abort();
      analysisAbortRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTransitionTimers();
      cancelPendingAnalysis();
    };
  }, [clearTransitionTimers, cancelPendingAnalysis]);

  const navigateToRoute = useCallback(
    (nextRoute: AppRoute, syncHistory = true) => {
      if (nextRoute === routeRef.current && transitionPhase === 'idle') {
        return;
      }

      const nextHash = nextRoute === 'workspace' ? '#/workspace' : '#/';
      if (syncHistory && window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }

      clearTransitionTimers();

      if (prefersReducedMotion()) {
        routeRef.current = nextRoute;
        setRoute(nextRoute);
        setTransitionPhase('idle');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      setTransitionDirection(nextRoute === 'workspace' ? 'to-workspace' : 'to-landing');
      setTransitionPhase('exiting');

      exitTimerRef.current = window.setTimeout(() => {
        routeRef.current = nextRoute;
        setRoute(nextRoute);
        window.scrollTo({ top: 0, behavior: 'auto' });
        setTransitionPhase('entering');

        enterTimerRef.current = window.setTimeout(() => {
          setTransitionPhase('idle');
          enterTimerRef.current = null;
        }, ENTER_DURATION_MS);

        exitTimerRef.current = null;
      }, EXIT_DURATION_MS);
    },
    [clearTransitionTimers, transitionPhase]
  );

  useEffect(() => {
    const onHashChange = () => {
      const target: AppRoute = window.location.hash === '#/workspace' ? 'workspace' : 'landing';
      if (target !== routeRef.current) {
        navigateToRoute(target, false);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [navigateToRoute]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WORKSPACE_THEME_KEY, workspaceTheme);
    } catch {
      // Ignore storage failures
    }
  }, [workspaceTheme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage failures
    }
    document.documentElement.lang = route === 'workspace' ? langMeta.bcp47 : 'en';
  }, [language, langMeta.bcp47, route]);

  // Revoke object URLs cleanly whenever selectedDoc is replaced or unmounted
  useEffect(() => {
    const url = selectedDoc?.previewUrl;
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [selectedDoc?.previewUrl]);

  const handleSelectFile = useCallback(
    (file: File) => {
      cancelPendingAnalysis();
      setIsAnalyzing(false);
      setUploadError(null);
      setAnalysisError(null);

      const resolvedMime = resolveUploadMimeType(file.type, file.name);
      const check = validateUploadFile(resolvedMime, file.size, file.name);
      if (!check.ok) {
        setUploadError(check.reason === 'type' ? copy.fileTypeError : copy.fileSizeError);
        return;
      }

      const previewUrl = resolvedMime.startsWith('image/') ? URL.createObjectURL(file) : null;
      const docHash = computeDocumentHash(`${file.name}:${file.size}:${file.lastModified}`);

      setAnalysis(null);
      setSelectedDoc({
        file,
        name: file.name,
        mimeType: resolvedMime,
        sizeBytes: file.size,
        previewUrl,
        isSample: false,
        docHash,
      });
    },
    [cancelPendingAnalysis, copy.fileSizeError, copy.fileTypeError]
  );

  const handleSelectSample = useCallback(
    async (sampleId: SampleDocId) => {
      cancelPendingAnalysis();
      setIsAnalyzing(false);
      setUploadError(null);
      setAnalysisError(null);
      setIsGeneratingSample(sampleId);

      try {
        const sampleDoc = await generateSampleDocument(sampleId);
        setAnalysis(null);
        setSelectedDoc(sampleDoc);
      } catch {
        setUploadError(copy.genericAnalyzeError);
      } finally {
        setIsGeneratingSample(null);
      }
    },
    [cancelPendingAnalysis, copy.genericAnalyzeError]
  );

  const handleOpenWorkspaceFromLanding = useCallback(
    async (sampleId?: SampleDocId, preferredLang?: LanguageCode) => {
      if (preferredLang && isValidLanguageCode(preferredLang)) {
        setLanguage(preferredLang);
      }
      navigateToRoute('workspace');
      if (sampleId) {
        await handleSelectSample(sampleId);
      }
    },
    [handleSelectSample, navigateToRoute]
  );

  const handleRemoveFile = useCallback(() => {
    cancelPendingAnalysis();
    setIsAnalyzing(false);
    setSelectedDoc(null);
    setAnalysis(null);
    setUploadError(null);
    setAnalysisError(null);
  }, [cancelPendingAnalysis]);

  const runAnalysis = useCallback(
    async (targetLang: LanguageCode) => {
      if (!selectedDoc || isAnalyzing) return;

      setIsAnalyzing(true);
      setAnalysisError(null);
      setUploadError(null);
      userCancelledRef.current = false;

      try {
        const optimized = await optimizeImageForUpload(
          selectedDoc.file,
          selectedDoc.mimeType,
          selectedDoc.name
        );

        if (userCancelledRef.current) return;

        const buildFormData = () => {
          const formData = new FormData();
          formData.append('document', optimized.blob, optimized.fileName);
          formData.append('language', targetLang);
          return formData;
        };

        const postAnalyze = async () => {
          const controller = new AbortController();
          analysisAbortRef.current = controller;
          const timeoutId = window.setTimeout(() => controller.abort(), 95_000);
          try {
            return await fetch('/api/analyze', {
              method: 'POST',
              body: buildFormData(),
              signal: controller.signal,
            });
          } finally {
            window.clearTimeout(timeoutId);
            if (analysisAbortRef.current === controller) {
              analysisAbortRef.current = null;
            }
          }
        };

        let response: Response;
        try {
          response = await postAnalyze();
          // Retry once on transient proxy/gateway blips (skip 503 when server sends JSON API_KEY_ISSUE)
          if (!userCancelledRef.current && (response.status === 502 || response.status === 504)) {
            await new Promise((resolve) => window.setTimeout(resolve, 1200));
            if (userCancelledRef.current) return;
            response = await postAnalyze();
          }
        } catch (err) {
          const isAbort = err instanceof DOMException && err.name === 'AbortError';
          if (userCancelledRef.current || isAbort || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
            throw err;
          }
          // One automatic retry for transient connection resets / reverse-proxy drops
          await new Promise((resolve) => window.setTimeout(resolve, 1200));
          if (userCancelledRef.current) return;
          response = await postAnalyze();
        }

        if (userCancelledRef.current) return;

        let payload: Partial<AnalyzeResponse & { code?: string }> = {};
        try {
          payload = await response.json();
        } catch {
          // Non-JSON response (e.g., reverse-proxy gateway timeout page)
        }

        if (userCancelledRef.current) return;

        if (!response.ok || !payload.success || !payload.data) {
          if (response.status === 429 || payload.code === 'RATE_LIMIT') {
            setAnalysisError(UI_COPY[targetLang].rateLimitError);
          } else if (response.status === 413 || payload.code === 'FILE_TOO_LARGE') {
            setAnalysisError(UI_COPY[targetLang].fileSizeError);
          } else if (payload.error) {
            setAnalysisError(payload.error);
          } else if (response.status === 502 || response.status === 503 || response.status === 504) {
            setAnalysisError(UI_COPY[targetLang].networkError);
          } else {
            setAnalysisError(UI_COPY[targetLang].genericAnalyzeError);
          }
          return;
        }

        setAnalyzedLanguage(targetLang);
        setAnalysis(payload.data);
      } catch (err) {
        if (userCancelledRef.current) return;
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        if (isAbort) {
          setAnalysisError(
            targetLang === 'hi'
              ? 'दस्तावेज़ पढ़ने में बहुत समय लग गया। कृपया स्पष्ट या छोटी फोटो/PDF के साथ दोबारा प्रयास करें।'
              : targetLang === 'mr'
                ? 'कागदपत्र वाचण्यास खूप वेळ लागला. कृपया स्पष्ट किंवा लहान फोटो/PDF अपलोड करून पुन्हा प्रयत्न करा.'
                : 'The document took too long to process. Please retry or try a smaller, clearer photo or PDF.'
          );
        } else {
          setAnalysisError(UI_COPY[targetLang].networkError);
        }
      } finally {
        if (!userCancelledRef.current) {
          setIsAnalyzing(false);
        }
      }
    },
    [isAnalyzing, selectedDoc]
  );

  const isDarkWorkspace = workspaceTheme === 'dark';

  const transitionVeilClass = [
    'page-transition-veil no-print',
    transitionDirection === 'to-workspace'
      ? isDarkWorkspace
        ? 'is-to-workspace-dark'
        : 'is-to-workspace'
      : 'is-to-landing',
    transitionPhase === 'exiting' ? 'is-visible' : '',
    transitionPhase === 'entering' ? 'is-fading-out' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const transitionVeil = (
    <div
      className={transitionVeilClass}
      aria-hidden="true"
      data-testid="page-transition-veil"
      data-phase={transitionPhase}
    >
      <div className="page-transition-mark">
        <span
          className={
            transitionDirection === 'to-workspace' && !isDarkWorkspace
              ? 'flex h-9 w-9 items-center justify-center rounded-xl bg-[#14213D] text-white shadow-sm'
              : 'flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#111111] shadow-sm'
          }
        >
          <FileCheck2 className="h-5 w-5" />
        </span>
        <span>KagazAI</span>
      </div>
    </div>
  );

  const landingShellClass = [
    'page-view-shell',
    transitionPhase === 'exiting' ? 'is-exiting' : '',
    transitionPhase === 'entering' && transitionDirection === 'to-landing'
      ? 'is-entering-landing'
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (route === 'landing') {
    return (
      <>
        <div className={landingShellClass} data-view="landing">
          <LandingPage onOpenWorkspace={handleOpenWorkspaceFromLanding} />
        </div>
        {transitionVeil}
      </>
    );
  }

  const showDashboardView = Boolean(selectedDoc && (isAnalyzing || analysis || analysisError));

  const workspaceShellClass = [
    'kagaz-workspace lang-devanagari page-view-shell flex min-h-screen flex-col',
    isDarkWorkspace ? 'is-dark' : '',
    transitionPhase === 'exiting' ? 'is-exiting' : '',
    transitionPhase === 'entering' && transitionDirection === 'to-workspace'
      ? 'is-entering-workspace'
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
    <div
      className={workspaceShellClass}
      data-theme={workspaceTheme}
      data-view={showDashboardView ? (isAnalyzing ? 'analyzing' : analysis ? 'results' : 'error') : 'upload'}
    >
      {/* Compact Sticky Workspace Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6E2D8] bg-[#FAF8F4]/95 backdrop-blur-md no-print">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateToRoute('landing')}
              aria-label="Back to home page"
              className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-white px-2.5 py-1 text-xs font-medium text-[#424D63] transition-colors hover:border-[#14213D]/30 hover:text-[#14213D] whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Home</span>
            </button>

            <button
              type="button"
              onClick={handleRemoveFile}
              className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14213D]"
              aria-label="KagazAI Workspace Home"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14213D] text-white">
                <FileCheck2 className="h-4.5 w-4.5" />
              </span>
              <span className="text-lg font-bold tracking-tight text-[#14213D]">KagazAI</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setWorkspaceTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={isDarkWorkspace ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={isDarkWorkspace}
              title={isDarkWorkspace ? 'Switch to light mode' : 'Switch to dark mode'}
              data-testid="workspace-theme-toggle"
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-[#D4CEC0] bg-white text-[#14213D] shadow-[0_1px_2px_rgba(20,33,61,0.05)] transition-colors hover:border-[#14213D]/40 hover:bg-[#FAF8F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D]"
            >
              {isDarkWorkspace ? (
                <Sun className="h-4 w-4 text-[#FBBF24]" />
              ) : (
                <Moon className="h-4 w-4 text-[#424D63]" />
              )}
            </button>

            {/* Searchable 23-Language Selector */}
            <LanguageSelector
              value={language}
              onChange={setLanguage}
              ariaLabel={copy.languageChangedHint}
            />
          </div>
        </div>
      </header>

      {/* Main Workspace Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 print-full-width">
        {!showDashboardView ? (
          <div className="mx-auto max-w-4xl">
            <div className="mb-6 max-w-2xl sm:mb-7">
              <p className="text-xs font-semibold text-[#B45309] sm:text-sm">{copy.tagline}</p>
              <h1 className="mt-1.5 text-2xl font-bold leading-tight tracking-tight text-[#14213D] sm:text-[2.15rem]">
                {copy.heroTitle}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#424D63] sm:text-base">
                {copy.heroSubtitle}
              </p>
            </div>

            <UploadZone
              language={language}
              copy={copy}
              selectedDoc={selectedDoc}
              isAnalyzing={isAnalyzing}
              isGeneratingSample={isGeneratingSample}
              uploadError={uploadError}
              onSelectFile={handleSelectFile}
              onSelectSample={handleSelectSample}
              onRemoveFile={handleRemoveFile}
              onAnalyze={() => runAnalysis(language)}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start print-full-width">
            {/* Left Sticky Preview Column */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4 no-print">
              <UploadZone
                language={language}
                copy={copy}
                selectedDoc={selectedDoc}
                isAnalyzing={isAnalyzing}
                isGeneratingSample={isGeneratingSample}
                uploadError={uploadError}
                compactMode
                onSelectFile={handleSelectFile}
                onSelectSample={handleSelectSample}
                onRemoveFile={handleRemoveFile}
                onAnalyze={() => runAnalysis(language)}
              />
            </aside>

            {/* Right Dashboard Column */}
            <div className="lg:col-span-8 print-full-width">
              {isAnalyzing && <AnalysisLoader copy={copy} />}

              {!isAnalyzing && analysisError && (
                <div
                  role="alert"
                  className="animate-fade-up rounded-2xl border border-[#FECACA] bg-white p-6 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-8"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#B91C1C]">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-semibold text-[#14213D] sm:text-lg">
                        {copy.unreadableTitle}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#424D63]">
                        {analysisError}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => runAnalysis(language)}
                          className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D97706] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B45309] whitespace-nowrap"
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span>{copy.explainButton}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          className="min-h-[44px] rounded-xl border border-[#D4CEC0] bg-[#FAF8F4] px-5 py-2 text-sm font-semibold text-[#14213D] transition-colors hover:bg-[#F4F1EA] whitespace-nowrap"
                        >
                          {copy.tryAgain}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!isAnalyzing && !analysisError && analysis && !analysis.isValidDocument && (
                <div
                  role="alert"
                  className="animate-fade-up rounded-2xl border border-[#FDE68A] bg-white p-6 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-8"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#D97706]">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-[#14213D] sm:text-lg">
                        {copy.unreadableTitle}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#424D63]">
                        {analysis.unreadableReason || copy.genericAnalyzeError}
                      </p>
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="mt-5 min-h-[44px] rounded-xl bg-[#14213D] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E3157] whitespace-nowrap"
                      >
                        {copy.tryAgain}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {!isAnalyzing && !analysisError && analysis && analysis.isValidDocument && selectedDoc && (
                <ResultsDashboard
                  analysis={analysis}
                  analyzedLanguage={analyzedLanguage}
                  language={language}
                  copy={copy}
                  selectedDoc={selectedDoc}
                  onReanalyze={() => runAnalysis(language)}
                  onReset={handleRemoveFile}
                  isReanalyzing={isAnalyzing}
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Transparency Footer */}
      <footer
        id="privacy"
        className="border-t border-[#E6E2D8] bg-[#FAF8F4] px-4 py-5 text-center sm:px-6 no-print"
      >
        <p className="mx-auto max-w-3xl text-xs leading-relaxed text-[#646D7E]">
          {copy.footerDisclaimer}
        </p>
      </footer>
    </div>
    {transitionVeil}
    </>
  );
}
