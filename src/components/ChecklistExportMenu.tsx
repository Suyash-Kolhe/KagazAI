import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  FileImage,
  FileText,
  Image as ImageIcon,
  Loader2,
  Printer,
} from 'lucide-react';
import type { KagazAnalysis, LanguageCode } from '../types';
import {
  exportChecklist,
  type ChecklistExportFormat,
} from '../utils/exportChecklist';

interface ChecklistExportMenuProps {
  analysis: KagazAnalysis;
  checkedDocs: Record<number, boolean>;
  language: LanguageCode;
  label: string;
}

const FORMAT_OPTIONS: {
  id: ChecklistExportFormat;
  title: string;
  hint: string;
  icon: typeof FileText;
}[] = [
  { id: 'pdf', title: 'Download PDF (.pdf)', hint: 'Best for printing & sharing', icon: FileText },
  { id: 'png', title: 'Download PNG (.png)', hint: 'Crisp lossless image', icon: FileImage },
  { id: 'jpeg', title: 'Download JPEG (.jpg)', hint: 'Lightweight photo format', icon: ImageIcon },
  { id: 'webp', title: 'Download WebP (.webp)', hint: 'Compact modern image', icon: ImageIcon },
  { id: 'txt', title: 'Download Text (.txt)', hint: 'Plain offline checklist', icon: FileText },
];

export function ChecklistExportMenu({
  analysis,
  checkedDocs,
  language,
  label,
}: ChecklistExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [busyFormat, setBusyFormat] = useState<ChecklistExportFormat | null>(null);
  const [savedFormat, setSavedFormat] = useState<ChecklistExportFormat | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const savedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  const handleExport = async (format: ChecklistExportFormat) => {
    if (busyFormat) return;
    setErrorMsg(null);
    setBusyFormat(format);
    try {
      await exportChecklist(format, { analysis, checkedDocs, language });
      setSavedFormat(format);
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
      savedTimerRef.current = window.setTimeout(() => {
        setSavedFormat(null);
        savedTimerRef.current = null;
      }, 2200);
      setOpen(false);
    } catch {
      setErrorMsg('Could not generate file. Please try again.');
    } finally {
      setBusyFormat(null);
    }
  };

  return (
    <div ref={containerRef} className="relative" dir="ltr">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={Boolean(busyFormat)}
        aria-haspopup="menu"
        aria-expanded={open}
        data-testid="export-menu-trigger"
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D4CEC0] bg-[#FAF8F4] px-4 py-2 text-sm font-semibold text-[#14213D] transition-colors hover:bg-[#F4F1EA] disabled:opacity-60 whitespace-nowrap sm:w-auto"
      >
        {busyFormat ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : savedFormat ? (
          <Check className="h-4 w-4 text-[#0F766E]" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        <span>{savedFormat ? `Saved ${savedFormat.toUpperCase()}!` : label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#646D7E] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Export checklist formats"
          className="absolute bottom-full left-0 z-40 mb-2 w-64 overflow-hidden rounded-2xl border border-[#D4CEC0] bg-white p-1.5 shadow-[0_16px_40px_rgba(20,33,61,0.16)] sm:left-0"
        >
          {FORMAT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitem"
                data-testid={`export-${opt.id}`}
                onClick={() => handleExport(opt.id)}
                className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#F4F1EA]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FAF8F4] text-[#14213D] border border-[#E6E2D8]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#14213D]">
                    {opt.title}
                  </span>
                  <span className="block text-[11px] text-[#646D7E]">{opt.hint}</span>
                </span>
              </button>
            );
          })}

          <div className="my-1 border-t border-[#E6E2D8]" />

          <button
            type="button"
            role="menuitem"
            data-testid="export-print"
            onClick={() => handleExport('print')}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#F4F1EA]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FAF8F4] text-[#424D63] border border-[#E6E2D8]">
              <Printer className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-[#14213D]">Print Page</span>
              <span className="block text-[11px] text-[#646D7E]">Open system print dialog</span>
            </span>
          </button>

          {errorMsg && (
            <p role="alert" className="px-3 py-1.5 text-xs font-medium text-[#B91C1C]">
              {errorMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
