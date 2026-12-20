import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  IndianRupee,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  EligibilityAnswer,
  KagazAnalysis,
  LanguageCode,
  SelectedDocument,
} from '../types';
import { getLanguageMeta, type UIStrings } from '../utils/i18n';
import {
  computeEligibilityStatus,
  formatWhatsAppBrief,
  validateExternalUrl,
} from '../utils/kagazLogic';
import { FollowUpChat } from './FollowUpChat';
import { ConfettiShower } from './ConfettiShower';
import { ChecklistExportMenu } from './ChecklistExportMenu';

interface ResultsDashboardProps {
  analysis: KagazAnalysis;
  analyzedLanguage: LanguageCode;
  language: LanguageCode;
  copy: UIStrings;
  selectedDoc: SelectedDocument;
  onReanalyze: () => void;
  onReset: () => void;
  isReanalyzing: boolean;
}

type AudioState = 'idle' | 'loading' | 'playing_server' | 'playing_browser';

export function ResultsDashboard({
  analysis,
  analyzedLanguage,
  language,
  copy,
  selectedDoc,
  onReanalyze,
  onReset,
  isReanalyzing,
}: ResultsDashboardProps) {
  const storageKey = `kagaz_checklist_${selectedDoc.docHash}`;
  const analyzedMeta = getLanguageMeta(analyzedLanguage);
  const isRtl = analyzedMeta.isRtl;

  const [eligibilityAnswers, setEligibilityAnswers] = useState<Record<number, EligibilityAnswer>>({});
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return saved ? (JSON.parse(saved) as Record<number, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [copied, setCopied] = useState(false);
  const [audioState, setAudioState] = useState<AudioState>('idle');
  const [confettiKey, setConfettiKey] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const audioAbortRef = useRef<AbortController | null>(null);
  const audioReqIdRef = useRef(0);
  const copyTimerRef = useRef<number | null>(null);
  const prevCompletedRef = useRef<number | null>(null);

  // Sync checklist state when document changes
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      setCheckedDocs(saved ? (JSON.parse(saved) as Record<number, boolean>) : {});
    } catch {
      setCheckedDocs({});
    }
    setEligibilityAnswers({});
    setShowConfetti(false);
    prevCompletedRef.current = null;
  }, [storageKey]);

  // Persist checklist state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(checkedDocs));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, checkedDocs]);

  const stopAudio = useCallback(() => {
    audioReqIdRef.current += 1;
    if (audioAbortRef.current) {
      audioAbortRef.current.abort();
      audioAbortRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      audioElRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioState('idle');
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, [stopAudio, analysis]);

  const handleListenAloud = async () => {
    if (audioState !== 'idle') {
      stopAudio();
      return;
    }

    const spokenText = [analysis.documentTitle, analysis.plainSummary]
      .filter(Boolean)
      .join('. ');
    if (!spokenText) return;

    const reqId = audioReqIdRef.current + 1;
    audioReqIdRef.current = reqId;
    const controller = new AbortController();
    audioAbortRef.current = controller;
    setAudioState('loading');

    const fallbackToBrowserSpeech = () => {
      if (audioReqIdRef.current !== reqId) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setAudioState('idle');
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(spokenText);
        const langMeta = getLanguageMeta(analyzedLanguage);
        utterance.lang = langMeta.bcp47;
        const voices = window.speechSynthesis.getVoices();
        const match =
          voices.find((v) => v.lang.toLowerCase() === langMeta.bcp47.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(analyzedLanguage));
        if (match) {
          utterance.voice = match;
        }
        utterance.rate = 0.96;
        utterance.onend = () => {
          if (audioReqIdRef.current === reqId) setAudioState('idle');
        };
        utterance.onerror = () => {
          if (audioReqIdRef.current === reqId) setAudioState('idle');
        };
        setAudioState('playing_browser');
        window.speechSynthesis.speak(utterance);
      } catch {
        setAudioState('idle');
      }
    };

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: spokenText,
          language: analyzedLanguage,
        }),
      });

      if (audioReqIdRef.current !== reqId) return;

      if (!response.ok) {
        fallbackToBrowserSpeech();
        return;
      }

      const data = await response.json();
      if (audioReqIdRef.current !== reqId) return;

      if (!data?.audioBase64) {
        fallbackToBrowserSpeech();
        return;
      }

      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;

      const audio = new Audio(url);
      audioElRef.current = audio;
      audio.onended = () => {
        if (audioReqIdRef.current === reqId) stopAudio();
      };
      audio.onerror = () => {
        if (audioReqIdRef.current !== reqId) return;
        if (audioUrlRef.current) {
          URL.revokeObjectURL(audioUrlRef.current);
          audioUrlRef.current = null;
        }
        audioElRef.current = null;
        fallbackToBrowserSpeech();
      };
      setAudioState('playing_server');
      await audio.play();
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (audioReqIdRef.current !== reqId) return;
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      fallbackToBrowserSpeech();
    } finally {
      if (audioAbortRef.current === controller) {
        audioAbortRef.current = null;
      }
    }
  };

  const eligibilityEval = useMemo(
    () => computeEligibilityStatus(analysis.eligibilityChecks, eligibilityAnswers),
    [analysis.eligibilityChecks, eligibilityAnswers]
  );

  const completedDocsCount = useMemo(
    () =>
      analysis.requiredDocuments.reduce(
        (acc, _item, idx) => acc + (checkedDocs[idx] ? 1 : 0),
        0
      ),
    [analysis.requiredDocuments, checkedDocs]
  );

  const totalDocs = analysis.requiredDocuments.length;
  const progressPct = totalDocs > 0 ? Math.round((completedDocsCount / totalDocs) * 100) : 0;

  // Trigger a 5-second confetti shower only when user newly completes all checkboxes
  useEffect(() => {
    if (prevCompletedRef.current === null) {
      prevCompletedRef.current = completedDocsCount;
      return;
    }
    if (
      totalDocs > 0 &&
      completedDocsCount === totalDocs &&
      prevCompletedRef.current < totalDocs
    ) {
      setConfettiKey((prev) => prev + 1);
      setShowConfetti(true);
    }
    prevCompletedRef.current = completedDocsCount;
  }, [completedDocsCount, totalDocs]);

  const validPortalUrl = validateExternalUrl(analysis.officialPortalUrl);
  const languageChanged = language !== analyzedLanguage;
  const activeLangMeta = getLanguageMeta(language);

  const handleCopyWhatsApp = async () => {
    const brief = formatWhatsAppBrief(analysis, checkedDocs, analyzedLanguage);
    const markCopied = () => {
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2200);
    };

    try {
      await navigator.clipboard.writeText(brief);
      markCopied();
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = brief;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        markCopied();
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const urgencyBadgeStyles =
    analysis.urgencyLevel === 'urgent'
      ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
      : analysis.urgencyLevel === 'upcoming'
        ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
        : 'border-[#E6E2D8] bg-[#F4F1EA] text-[#14213D]';

  const urgencyLabel = copy.urgencyLabels[analysis.urgencyLevel];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="animate-fade-up devanagari-prose space-y-5"
    >
      {showConfetti && (
        <ConfettiShower
          key={confettiKey}
          durationMs={5_000}
          onComplete={() => setShowConfetti(false)}
        />
      )}
      {/* Language changed prompt */}
      {languageChanged && (
        <div
          dir="ltr"
          className="flex flex-col gap-3 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4 sm:flex-row sm:items-center sm:justify-between no-print"
        >
          <div>
            <p className="text-sm font-semibold text-[#92400E]">
              {copy.reanalyzeBannerTitle(`${activeLangMeta.label} (${activeLangMeta.englishName})`)}
            </p>
            <p className="mt-0.5 text-xs text-[#78350F]">{copy.reanalyzeBannerDesc}</p>
          </div>
          <button
            type="button"
            onClick={onReanalyze}
            disabled={isReanalyzing}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B45309] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isReanalyzing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>{copy.reanalyzeButton(activeLangMeta.label)}</span>
          </button>
        </div>
      )}

      {/* Document Header Card */}
      <article className="print-card rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#646D7E]">
            <span className="font-semibold text-[#14213D]">{analysis.documentCategory}</span>
            {analysis.issuingAuthority && (
              <>
                <span aria-hidden="true">·</span>
                <span>{analysis.issuingAuthority}</span>
              </>
            )}
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${urgencyBadgeStyles}`}
          >
            {analysis.urgencyLevel === 'urgent' ? (
              <AlertTriangle className="h-3.5 w-3.5" />
            ) : (
              <Info className="h-3.5 w-3.5" />
            )}
            <span>{urgencyLabel}</span>
          </span>
        </div>

        <h2 className="text-xl font-bold leading-snug text-[#14213D] sm:text-2xl">
          {analysis.documentTitle}
        </h2>

        {/* Deadline & Amount Callout Bar */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E6E2D8] pt-5 sm:grid-cols-2">
          <div
            className={`rounded-xl border p-4 ${
              analysis.keyDeadline
                ? analysis.urgencyLevel === 'urgent'
                  ? 'border-[#FECACA] bg-[#FEF2F2]'
                  : 'border-[#FDE68A] bg-[#FFFBEB]'
                : 'border-[#E6E2D8] bg-[#FAF8F4]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#646D7E]">
              <CalendarClock className="h-4 w-4 shrink-0" />
              <span>{copy.deadlineLabel}</span>
            </div>
            <p
              className={`mt-1.5 text-base font-bold tabular-nums ${
                analysis.keyDeadline
                  ? analysis.urgencyLevel === 'urgent'
                    ? 'text-[#B91C1C]'
                    : 'text-[#92400E]'
                  : 'text-[#424D63]'
              }`}
            >
              {analysis.keyDeadline ?? copy.noDeadline}
            </p>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              analysis.amountOrFee
                ? 'border-[#99F6E4] bg-[#F0FDFA]'
                : 'border-[#E6E2D8] bg-[#FAF8F4]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#646D7E]">
              <IndianRupee className="h-4 w-4 shrink-0" />
              <span>{copy.amountLabel}</span>
            </div>
            <p
              className={`mt-1.5 text-base font-bold tabular-nums ${
                analysis.amountOrFee ? 'text-[#0F766E]' : 'text-[#424D63]'
              }`}
            >
              {analysis.amountOrFee ?? copy.noAmount}
            </p>
          </div>
        </div>
      </article>

      {/* Plain-Language Summary + Listen Aloud */}
      <section
        aria-labelledby="summary-heading"
        className="print-card rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="summary-heading" className="text-base font-semibold text-[#14213D]">
            {copy.summaryTitle}
          </h3>
          <button
            type="button"
            onClick={handleListenAloud}
            className={`no-print flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm ${
              audioState === 'idle'
                ? 'border-[#D4CEC0] bg-[#FAF8F4] text-[#14213D] hover:bg-[#F4F1EA]'
                : 'border-[#D97706] bg-[#FFFBEB] text-[#B45309]'
            }`}
          >
            {audioState === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{copy.loadingAudio}</span>
              </>
            ) : audioState === 'playing_server' || audioState === 'playing_browser' ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>{copy.stopAudio}</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                <span>{copy.listenAloud}</span>
              </>
            )}
          </button>
        </div>

        <p className="mt-3 text-[15px] leading-[1.75] text-[#1E293B] sm:text-base">
          {analysis.plainSummary}
        </p>

        {audioState === 'playing_browser' && (
          <p className="no-print mt-2 text-xs text-[#646D7E]">{copy.speechFallbackNotice}</p>
        )}
      </section>

      {/* Interactive Eligibility Checker OR Key Facts Check */}
      <section
        aria-labelledby="eligibility-heading"
        className="print-card rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="eligibility-heading" className="text-base font-semibold text-[#14213D]">
            {analysis.eligibilityChecks.length > 0 ? copy.eligibilityTitle : copy.keyFactsTitle}
          </h3>

          {analysis.eligibilityChecks.length > 0 && (
            <span
              data-testid="eligibility-status"
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                eligibilityEval.status === 'likely_eligible'
                  ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                  : eligibilityEval.status === 'may_not_qualify'
                    ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                    : eligibilityEval.status === 'needs_review'
                      ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
                      : 'border-[#E6E2D8] bg-[#F4F1EA] text-[#424D63]'
              }`}
            >
              {eligibilityEval.status === 'likely_eligible'
                ? copy.statusLikelyEligible
                : eligibilityEval.status === 'may_not_qualify'
                  ? copy.statusMayNotQualify
                  : eligibilityEval.status === 'needs_review'
                    ? copy.statusNeedsReview
                    : copy.statusUnanswered}
            </span>
          )}
        </div>

        {analysis.eligibilityChecks.length === 0 ? (
          <p className="mt-3 text-sm leading-relaxed text-[#424D63]">{copy.keyFactsDesc}</p>
        ) : (
          <div className="mt-4 space-y-4">
            {analysis.eligibilityChecks.map((check, idx) => {
              const selected = eligibilityAnswers[idx];
              return (
                <div
                  key={`${idx}-${check.question}`}
                  className="border-t border-[#E6E2D8] pt-4 first:border-t-0 first:pt-0"
                >
                  <p className="text-sm font-medium leading-relaxed text-[#14213D]">
                    {check.question}
                  </p>
                  {check.ruleCitation && (
                    <p className="mt-1 text-xs text-[#646D7E]">{check.ruleCitation}</p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2 no-print" role="group" aria-label={check.question}>
                    {(['yes', 'no', 'unsure'] as const).map((option) => {
                      const active = selected === option;
                      const label =
                        option === 'yes' ? copy.yes : option === 'no' ? copy.no : copy.unsure;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            setEligibilityAnswers((prev) => ({
                              ...prev,
                              [idx]: option,
                            }))
                          }
                          aria-pressed={active}
                          className={`min-h-[40px] rounded-xl border px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                            active
                              ? option === 'unsure'
                                ? 'border-[#D97706] bg-[#FFFBEB] text-[#92400E]'
                                : option === check.expectedAnswerForEligible
                                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                  : 'border-[#B91C1C] bg-[#B91C1C] text-white'
                              : 'border-[#D4CEC0] bg-[#FAF8F4] text-[#14213D] hover:bg-[#F4F1EA]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {(eligibilityEval.failedRules.length > 0 || eligibilityEval.unsureRules.length > 0) && (
              <div
                className={`rounded-xl border p-3.5 text-xs leading-relaxed sm:text-sm ${
                  eligibilityEval.failedRules.length > 0
                    ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                    : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                }`}
              >
                {eligibilityEval.failedRules.length > 0
                  ? eligibilityEval.failedRules.join(' · ')
                  : eligibilityEval.unsureRules.join(' · ')}
              </div>
            )}

            <p className="text-xs text-[#646D7E]">{copy.eligibilityHint}</p>
          </div>
        )}
      </section>

      {/* Required Documents Checklist */}
      <section
        aria-labelledby="checklist-heading"
        className="print-card rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-[#0F766E]" />
            <h3 id="checklist-heading" className="text-base font-semibold text-[#14213D]">
              {copy.checklistTitle}
            </h3>
          </div>
          {totalDocs > 0 && (
            <span
              data-testid="checklist-progress"
              className="text-sm font-semibold text-[#0F766E] tabular-nums"
            >
              {copy.checklistReady(completedDocsCount, totalDocs)}
            </span>
          )}
        </div>

        {totalDocs === 0 ? (
          <p className="mt-3 text-sm text-[#424D63]">{copy.checklistEmpty}</p>
        ) : (
          <>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F4F1EA]">
              <div
                className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <ul className="mt-4 divide-y divide-[#E6E2D8]">
              {analysis.requiredDocuments.map((doc, idx) => {
                const isChecked = Boolean(checkedDocs[idx]);
                const checkboxId = `doc-check-${idx}`;
                return (
                  <li key={`${idx}-${doc.item}`} className="py-3 first:pt-1 last:pb-1">
                    <label
                      htmlFor={checkboxId}
                      className="flex min-h-[44px] cursor-pointer items-start gap-3.5"
                    >
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() =>
                          setCheckedDocs((prev) => ({
                            ...prev,
                            [idx]: !prev[idx],
                          }))
                        }
                        className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded accent-[#0F766E]"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm font-semibold transition-colors ${
                            isChecked ? 'text-[#646D7E] line-through' : 'text-[#14213D]'
                          }`}
                        >
                          {doc.item}
                        </span>
                        {doc.note && (
                          <span className="mt-0.5 block text-xs leading-relaxed text-[#646D7E]">
                            {doc.note}
                          </span>
                        )}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>

            {totalDocs > 0 && completedDocsCount === totalDocs && (
              <div
                role="status"
                aria-live="polite"
                className="no-print mt-3 flex items-center gap-2 rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-3.5 py-2 text-xs font-semibold text-[#0F766E] sm:text-sm"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {analyzedLanguage === 'hi'
                    ? 'सभी आवश्यक दस्तावेज़ तैयार हैं!'
                    : analyzedLanguage === 'mr'
                      ? 'सर्व आवश्यक कागदपत्रे तयार आहेत!'
                      : 'All required documents are ready!'}
                </span>
              </div>
            )}

            <p className="no-print mt-3 text-xs text-[#646D7E]">{copy.checklistSavedNote}</p>
          </>
        )}
      </section>

      {/* Step-by-Step Action Plan */}
      <section
        aria-labelledby="action-plan-heading"
        className="print-card rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-6"
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-[#14213D]" />
          <h3 id="action-plan-heading" className="text-base font-semibold text-[#14213D]">
            {copy.actionPlanTitle}
          </h3>
        </div>

        <ol className="mt-4 space-y-3.5">
          {analysis.actionSteps.map((step, idx) => (
            <li key={`${idx}-${step.slice(0, 20)}`} className="flex items-start gap-3.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#14213D] text-xs font-bold text-white tabular-nums">
                {idx + 1}
              </span>
              <p className="pt-0.5 text-sm leading-relaxed text-[#1E293B] sm:text-[15px]">
                {step}
              </p>
            </li>
          ))}
        </ol>

        {validPortalUrl && (
          <div className="mt-5 border-t border-[#E6E2D8] pt-4">
            <a
              href={validPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#14213D]/20 bg-[#FAF8F4] px-4 py-2 text-sm font-semibold text-[#14213D] transition-colors hover:bg-[#14213D] hover:text-white"
            >
              <span>{copy.officialPortalLabel}</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
            <p className="mt-1.5 break-all text-xs text-[#646D7E]">{validPortalUrl}</p>
          </div>
        )}
      </section>

      {/* Amber Warnings & Penalties Card */}
      {analysis.warningsOrPenalties.length > 0 && (
        <section
          aria-labelledby="warnings-heading"
          className="print-card rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 text-[#92400E]">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <h3 id="warnings-heading" className="text-base font-semibold">
              {copy.warningsTitle}
            </h3>
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#78350F]">
            {analysis.warningsOrPenalties.map((warning, idx) => (
              <li key={`${idx}-${warning.slice(0, 18)}`} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Follow-Up Document Q&A */}
      <FollowUpChat
        language={language}
        copy={copy}
        analysis={analysis}
        selectedDoc={selectedDoc}
      />

      {/* Export / Share Action Bar */}
      <div className="no-print flex flex-col gap-2.5 rounded-2xl border border-[#E6E2D8] bg-white p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0D625B] whitespace-nowrap"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? copy.copiedWhatsApp : copy.copyWhatsApp}</span>
          </button>

          <ChecklistExportMenu
            analysis={analysis}
            checkedDocs={checkedDocs}
            language={analyzedLanguage}
            label={copy.printChecklist}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            stopAudio();
            onReset();
          }}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#424D63] transition-colors hover:bg-[#F4F1EA] hover:text-[#14213D] whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" />
          <span>{copy.analyzeAnother}</span>
        </button>
      </div>
    </div>
  );
}
