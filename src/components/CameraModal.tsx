import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, X } from 'lucide-react';
import type { UIStrings } from '../utils/i18n';

interface CameraModalProps {
  open: boolean;
  copy: UIStrings;
  onClose: () => void;
  onCapture: (file: File) => void;
  onFallbackToFileInput: () => void;
}

export function CameraModal({
  open,
  copy,
  onClose,
  onCapture,
  onFallbackToFileInput,
}: CameraModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setReady(false);
  }, []);

  useEffect(() => {
    if (!open) {
      stopStream();
      setError(null);
      return;
    }

    let cancelled = false;

    async function startCamera() {
      stopStream();
      setError(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError(copy.cameraFallbackError);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1600 },
            height: { ideal: 2000 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          if (!cancelled) {
            setReady(true);
          }
        }
      } catch {
        if (!cancelled) {
          setError(copy.cameraFallbackError);
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [open, facingMode, copy.cameraFallbackError, stopStream]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !ready) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 1600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `kagaz-capture-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        stopStream();
        onCapture(file);
        onClose();
      },
      'image/jpeg',
      0.9
    );
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14213D]/70 p-4 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E6E2D8] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E6E2D8] px-5 py-3.5">
          <h2 id="camera-modal-title" className="text-base font-semibold text-[#14213D]">
            {copy.cameraModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.cameraCancel}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#424D63] transition-colors hover:bg-[#F4F1EA] hover:text-[#14213D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-[#14213D]">
          {error ? (
            <div className="flex max-w-sm flex-col items-center gap-4 px-6 text-center text-white">
              <Camera className="h-10 w-10 text-[#FCD34D]" />
              <p className="text-sm leading-relaxed text-[#E2E8F0]">{error}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onFallbackToFileInput();
                }}
                className="min-h-[44px] rounded-xl bg-[#D97706] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B45309] whitespace-nowrap"
              >
                {copy.browseFiles}
              </button>
            </div>
          ) : (
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="h-full w-full object-cover"
            />
          )}
        </div>

        {!error && (
          <div className="flex items-center justify-between gap-3 border-t border-[#E6E2D8] bg-[#FAF8F4] px-5 py-4">
            <button
              type="button"
              onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4CEC0] bg-white px-4 py-2 text-sm font-medium text-[#14213D] transition-colors hover:bg-[#F4F1EA] whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{copy.cameraSwitch}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-[#424D63] transition-colors hover:bg-[#E6E2D8]/60 whitespace-nowrap"
              >
                {copy.cameraCancel}
              </button>
              <button
                type="button"
                disabled={!ready}
                onClick={handleCapture}
                className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D97706] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B45309] disabled:opacity-50 whitespace-nowrap"
              >
                <Camera className="h-4 w-4" />
                <span>{copy.cameraCapture}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
