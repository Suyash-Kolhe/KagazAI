import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import type { LanguageCode } from '../types';
import { LANGUAGES, getLanguageMeta } from '../utils/i18n';

interface LanguageSelectorProps {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  ariaLabel?: string;
}

export function LanguageSelector({
  value,
  onChange,
  ariaLabel = 'Select language',
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selected = getLanguageMeta(value);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      (lang) =>
        lang.englishName.toLowerCase().includes(q) ||
        lang.label.toLowerCase().includes(q) ||
        lang.region.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  const handleSelect = (code: LanguageCode) => {
    onChange(code);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${selected.englishName}`}
        className="flex min-h-[38px] items-center gap-2 rounded-xl border border-[#D4CEC0] bg-white px-3 py-1.5 text-sm font-semibold text-[#14213D] shadow-[0_1px_2px_rgba(20,33,61,0.05)] transition-colors hover:border-[#14213D]/40 hover:bg-[#FAF8F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D]"
      >
        <Globe className="h-4 w-4 shrink-0 text-[#B45309]" />
        <span className="lang-devanagari max-w-[110px] truncate sm:max-w-none">
          {selected.label}
        </span>
        <span className="hidden text-xs font-medium text-[#646D7E] sm:inline">
          · {selected.englishName}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#646D7E] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose Indian language"
          className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-2xl border border-[#D4CEC0] bg-white shadow-[0_18px_42px_rgba(20,33,61,0.18)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[440px]"
        >
          {/* Header & Search */}
          <div className="border-b border-[#E6E2D8] bg-[#FAF8F4] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#14213D]">
                All Indian Languages ({LANGUAGES.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQuery('');
                }}
                aria-label="Close language picker"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#646D7E] transition-colors hover:bg-[#E6E2D8]/60 hover:text-[#14213D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646D7E]" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Tamil, Bengali, Urdu, Punjabi..."
                className="w-full rounded-xl border border-[#D4CEC0] bg-white py-2 pl-9 pr-8 text-sm text-[#14213D] placeholder:text-[#646D7E]/80 focus:border-[#14213D] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#646D7E] hover:text-[#14213D]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Language Grid */}
          <div
            role="listbox"
            aria-label="Available Indian languages"
            className="grid max-h-[340px] grid-cols-1 gap-1 overflow-y-auto p-2 sm:grid-cols-2"
          >
            {filteredLanguages.length === 0 ? (
              <p className="col-span-full py-6 text-center text-sm text-[#646D7E]">
                No language matches &ldquo;{query}&rdquo;
              </p>
            ) : (
              filteredLanguages.map((lang) => {
                const isSelected = lang.code === value;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(lang.code)}
                    className={`flex min-h-[52px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#14213D] text-white'
                        : 'text-[#14213D] hover:bg-[#F4F1EA]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        dir={lang.isRtl ? 'rtl' : 'ltr'}
                        className="lang-devanagari truncate text-sm font-semibold leading-snug"
                      >
                        {lang.label}
                      </div>
                      <div
                        className={`truncate text-[11px] ${
                          isSelected ? 'text-white/75' : 'text-[#646D7E]'
                        }`}
                      >
                        {lang.englishName} · {lang.region}
                      </div>
                    </div>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-[#FDE68A]" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
