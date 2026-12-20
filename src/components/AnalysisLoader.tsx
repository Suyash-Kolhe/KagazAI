import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import type { UIStrings } from '../utils/i18n';

interface AnalysisLoaderProps {
  copy: UIStrings;
}

export function AnalysisLoader({ copy }: AnalysisLoaderProps) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    setActiveStep(0);
    const t1 = window.setTimeout(() => setActiveStep(1), 2200);
    const t2 = window.setTimeout(() => setActiveStep(2), 4800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [copy]);

  return (
    <div
      className="animate-fade-up rounded-2xl border border-[#E6E2D8] bg-white p-6 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-8"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#D97706]">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#14213D] sm:text-lg">
            {copy.loadingSteps[activeStep]}
          </h2>
          <p className="text-xs text-[#646D7E] sm:text-sm">{copy.loadingSubtitle}</p>
        </div>
      </div>

      <ol className="mt-6 space-y-3 border-t border-[#E6E2D8] pt-5">
        {copy.loadingSteps.map((label, idx) => {
          const isDone = idx < activeStep;
          const isCurrent = idx === activeStep;
          return (
            <li key={label} className="flex items-center gap-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors ${
                  isDone
                    ? 'bg-[#0F766E] text-white'
                    : isCurrent
                      ? 'bg-[#D97706] text-white'
                      : 'bg-[#F4F1EA] text-[#646D7E]'
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              <span
                className={`text-sm ${
                  isCurrent
                    ? 'font-semibold text-[#14213D] animate-pulse-subtle'
                    : isDone
                      ? 'font-medium text-[#0F766E]'
                      : 'text-[#646D7E]'
                }`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
