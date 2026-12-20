const MAX_DIMENSION_PX = 1800;
const OPTIMIZE_THRESHOLD_BYTES = 900 * 1024;
const JPEG_QUALITY = 0.88;

export interface OptimizedUpload {
  blob: Blob;
  fileName: string;
  mimeType: string;
}

/**
 * Downscales and compresses oversized raster images before upload so phone photos
 * do not stall or trigger proxy payload/timeout drops. PDFs and compact images
 * pass through untouched. Falls back safely to the original file on any error.
 */
export async function optimizeImageForUpload(
  file: File,
  resolvedMime: string,
  originalName: string
): Promise<OptimizedUpload> {
  if (
    resolvedMime === 'application/pdf' ||
    !resolvedMime.startsWith('image/') ||
    typeof document === 'undefined'
  ) {
    return { blob: file, fileName: originalName, mimeType: resolvedMime };
  }

  // Keep already-compact images untouched to preserve crispness
  if (file.size <= OPTIMIZE_THRESHOLD_BYTES) {
    return { blob: file, fileName: originalName, mimeType: resolvedMime };
  }

  let objectUrl: string | null = null;
  try {
    objectUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = objectUrl as string;
    });

    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) {
      return { blob: file, fileName: originalName, mimeType: resolvedMime };
    }

    const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { blob: file, fileName: originalName, mimeType: resolvedMime };
    }

    // Fill white background so transparent PNGs remain crisp when exported as JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const compressed = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', JPEG_QUALITY);
    });

    if (compressed && compressed.size > 0 && compressed.size < file.size) {
      const baseName = originalName.replace(/\.[^.]+$/, '') || 'document';
      return {
        blob: compressed,
        fileName: `${baseName}.jpg`,
        mimeType: 'image/jpeg',
      };
    }

    return { blob: file, fileName: originalName, mimeType: resolvedMime };
  } catch {
    return { blob: file, fileName: originalName, mimeType: resolvedMime };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
