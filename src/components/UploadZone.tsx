import { useRef, useState } from 'react';
import {
  Camera,
  FileText,
  FileUp,
  ArrowRight,
  Trash2,
  Landmark,
  Zap,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import type { LanguageCode, SampleDocId, SelectedDocument } from '../types';
import type { UIStrings } from '../utils/i18n';
import { formatFileSize } from '../utils/kagazLogic';
import { SAMPLE_DOCUMENTS } from '../utils/sampleDocs';
import { CameraModal } from './CameraModal';

interface UploadZoneProps {
  language: LanguageCode;
  copy: UIStrings;
  selectedDoc: SelectedDocument | null;
  isAnalyzing: boolean;
  isGeneratingSample: SampleDocId | null;
  uploadError: string | null;
  compactMode?: boolean;
  onSelectFile: (file: File) => void;
  onSelectSample: (sampleId: SampleDocId) => void;
  onRemoveFile: () => void;
  onAnalyze: () => void;
}

const SAMPLE_ICONS: Record<SampleDocId, typeof Landmark> = {
  'mahadbt-scholarship': Landmark,
  'msedcl-bill': Zap,
  'pm-surya-ekyc': ShieldCheck,
};

export function UploadZone({
  language,
  copy,
  selectedDoc,
  isAnalyzing,
  isGeneratingSample,
  uploadError,
  compactMode = false,
  onSelectFile,
  onSelectSample,
  onRemoveFile,
  onAnalyze,
}: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mobileCameraRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  const handleCameraClick = () => {
    // Use native camera capture input on narrow touch devices, modal on desktop/supported browsers
    const isMobileTouch =
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 767px)').matches &&
      'ontouchstart' in window;
    if (isMobileTouch) {
      mobileCameraRef.current?.click();
    } else {
      setCameraModalOpen(true);
    }
  };

  const isPdf = selectedDoc?.mimeType === 'application/pdf';

  if (compactMode && selectedDoc) {
    return (
      <div className="rounded-2xl border border-[#E6E2D8] bg-white p-4 shadow-[0_1px_3px_rgba(20,33,61,0.04)] no-print">
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#14213D]" title={selectedDoc.name}>
              {selectedDoc.name}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#646D7E] tabular-nums">
              <span>{isPdf ? copy.pdfBadge : 'PNG / Image'}</span>
              <span aria-hidden="true">·</span>
              <span>{formatFileSize(selectedDoc.sizeBytes)}</span>
              {selectedDoc.isSample && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#B45309]">{copy.sampleBadge}</span>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onRemoveFile}
            disabled={isAnalyzing}
            aria-label={copy.removeFile}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#646D7E] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {isPdf ? (
          <div className="flex aspect-[3/4] max-h-[420px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#14213D] text-white">
              <FileText className="h-7 w-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#14213D]">{copy.pdfBadge}</p>
              <p className="mt-1 text-xs text-[#646D7E] tabular-nums">{formatFileSize(selectedDoc.sizeBytes)}</p>
            </div>
          </div>
        ) : (
          selectedDoc.previewUrl && (
            <div className="overflow-hidden rounded-xl border border-[#E6E2D8] bg-[#FAF8F4]">
              <img
                src={selectedDoc.previewUrl}
                alt={selectedDoc.name}
                referrerPolicy="no-referrer"
                className="max-h-[460px] w-full object-contain"
              />
            </div>
          )
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelectFile(file);
          e.target.value = '';
        }}
      />
      <input
        ref={mobileCameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelectFile(file);
          e.target.value = '';
        }}
      />

      {!selectedDoc ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed bg-white p-6 text-center transition-colors sm:p-8 ${
            isDragging
              ? 'border-[#D97706] bg-[#FFFBEB]'
              : 'border-[#D4CEC0] hover:border-[#14213D]/50'
          }`}
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F1EA] text-[#14213D]">
            <FileUp className="h-6 w-6" />
          </div>
          <h2 className="mt-3.5 text-lg font-semibold text-[#14213D] sm:text-xl">
            {copy.dropzoneTitle}
          </h2>
          <p className="mt-1 text-sm text-[#646D7E]">{copy.dropzoneHint}</p>

          <div className="mt-5 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#14213D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E3157] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] whitespace-nowrap"
            >
              <FileUp className="h-4 w-4" />
              <span>{copy.browseFiles}</span>
            </button>
            <button
              type="button"
              onClick={handleCameraClick}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D4CEC0] bg-[#FAF8F4] px-6 py-2.5 text-sm font-semibold text-[#14213D] transition-colors hover:bg-[#F4F1EA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] whitespace-nowrap"
            >
              <Camera className="h-4 w-4" />
              <span>{copy.takePhoto}</span>
            </button>
          </div>

          {uploadError && (
            <p
              role="alert"
              className="mx-auto mt-4 max-w-md rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#B91C1C]"
            >
              {uploadError}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="w-full shrink-0 sm:w-44">
              {isPdf ? (
                <div className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2.5 rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#14213D] text-white">
                    <FileText className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-semibold text-[#14213D]">{copy.pdfBadge}</span>
                  <span className="text-xs text-[#646D7E] tabular-nums">
                    {formatFileSize(selectedDoc.sizeBytes)}
                  </span>
                </div>
              ) : (
                selectedDoc.previewUrl && (
                  <div className="overflow-hidden rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-1.5">
                    <img
                      src={selectedDoc.previewUrl}
                      alt={selectedDoc.name}
                      referrerPolicy="no-referrer"
                      className="max-h-56 w-full rounded-lg object-contain"
                    />
                  </div>
                )
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-[#14213D] sm:text-lg" title={selectedDoc.name}>
                      {selectedDoc.name}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#646D7E] tabular-nums">
                      <span>{isPdf ? copy.pdfBadge : selectedDoc.mimeType.replace('image/', '').toUpperCase()}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatFileSize(selectedDoc.sizeBytes)}</span>
                      {selectedDoc.isSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#B45309]">{copy.sampleBadge}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onRemoveFile}
                    disabled={isAnalyzing}
                    aria-label={copy.removeFile}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E6E2D8] text-[#646D7E] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#B91C1C] disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {uploadError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#B91C1C]"
                  >
                    {uploadError}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={onAnalyze}
                  disabled={isAnalyzing}
                  className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#D97706] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B45309] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] whitespace-nowrap"
                >
                  {isAnalyzing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                  <span>{copy.explainButton}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAnalyzing}
                  className="min-h-[48px] rounded-xl border border-[#D4CEC0] bg-[#FAF8F4] px-4 py-3 text-sm font-medium text-[#14213D] transition-colors hover:bg-[#F4F1EA] disabled:opacity-50 whitespace-nowrap"
                >
                  {copy.browseFiles}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sample Documents Grid */}
      <section id="samples" aria-labelledby="sample-docs-heading" className="scroll-mt-24 pt-1">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 id="sample-docs-heading" className="text-sm font-semibold text-[#14213D]">
            {copy.sampleSectionTitle}
          </h3>
          <span className="text-xs text-[#646D7E]">{copy.sampleHint}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {SAMPLE_DOCUMENTS.map((sample) => {
            const Icon = SAMPLE_ICONS[sample.id];
            const isSelected = selectedDoc?.sampleId === sample.id;
            const isBusy = isGeneratingSample === sample.id;

            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample.id)}
                disabled={isAnalyzing || Boolean(isGeneratingSample)}
                className={`group flex h-full flex-col items-start rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] disabled:opacity-60 ${
                  isSelected
                    ? 'border-[#D97706] bg-[#FFFBEB]'
                    : 'border-[#E6E2D8] bg-white hover:border-[#14213D]/40 hover:bg-[#FAF8F4]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F1EA] text-[#14213D] transition-colors group-hover:bg-[#14213D] group-hover:text-white">
                    {isBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </span>
                  <span className="text-[11px] font-medium text-[#B45309] whitespace-nowrap">
                    {copy.sampleBadge}
                  </span>
                </div>

                <div className="mt-3 flex flex-1 flex-col">
                  <p className="text-sm font-semibold leading-snug text-[#14213D]">
                    {sample.title[language] ?? sample.title.en}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#646D7E]">
                    {sample.subtitle[language] ?? sample.subtitle.en}
                  </p>
                  <p className="mt-auto pt-2.5 text-[11px] font-medium text-[#424D63]">
                    {sample.categoryLabel[language] ?? sample.categoryLabel.en} · {sample.accentTag}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <CameraModal
        open={cameraModalOpen}
        copy={copy}
        onClose={() => setCameraModalOpen(false)}
        onCapture={onSelectFile}
        onFallbackToFileInput={() => fileInputRef.current?.click()}
      />
    </div>
  );
}
