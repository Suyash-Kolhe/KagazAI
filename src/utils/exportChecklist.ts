import { jsPDF } from 'jspdf';
import type { KagazAnalysis, LanguageCode } from '../types';
import { getLanguageMeta, UI_COPY } from './i18n';
import { formatWhatsAppBrief, validateExternalUrl } from './kagazLogic';

export type ChecklistExportFormat = 'pdf' | 'png' | 'jpeg' | 'webp' | 'txt' | 'print';

export interface ChecklistExportOptions {
  analysis: KagazAnalysis;
  checkedDocs: Record<number, boolean>;
  language: LanguageCode;
}

const FONT_STACK =
  '"Noto Sans Devanagari", "Noto Sans Bengali", "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Gujarati", "Noto Sans Kannada", "Noto Sans Malayalam", "Noto Sans Gurmukhi", "Noto Sans Oriya", "Noto Sans Arabic", "Noto Sans Ol Chiki", "Inter", system-ui, sans-serif';

export function buildExportFilename(title: string, ext: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const slug = cleaned || 'kagazai-checklist';
  return `${slug}.${ext}`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        // Break oversized single tokens (e.g., long URLs) safely
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) lines.push(chunk);
              chunk = ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }

  return lines;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Renders the structured KagazAI guide & checklist onto a high-resolution HTML5 canvas
 * using the browser's native Indic/RTL font shaping engine.
 */
function renderChecklistCanvas({
  analysis,
  checkedDocs,
  language,
}: ChecklistExportOptions): HTMLCanvasElement {
  const scale = 2; // Crisp 2x retina output (2400px wide)
  const W = 1200;
  const PAD = 64;
  const INNER = W - PAD * 2;
  const langMeta = getLanguageMeta(language);
  const copy = UI_COPY[language];
  const isRtl = langMeta.isRtl;
  const validUrl = validateExternalUrl(analysis.officialPortalUrl);

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d')!;

  // Compute exact dynamic height with a dry-run pass
  const measurePass = (ctx: CanvasRenderingContext2D, draw: boolean): number => {
    ctx.direction = isRtl ? 'rtl' : 'ltr';
    ctx.textBaseline = 'top';
    const textX = isRtl ? W - PAD : PAD;
    const align: CanvasTextAlign = isRtl ? 'right' : 'left';

    let y = 0;

    // 1. Header Banner
    const headerH = 128;
    if (draw) {
      ctx.fillStyle = '#14213D';
      ctx.fillRect(0, 0, W, headerH);

      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#F59E0B';
      drawRoundedRect(ctx, PAD, 38, 44, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#14213D';
      ctx.font = `700 24px ${FONT_STACK}`;
      ctx.fillText('K', PAD + 14, 48);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 32px ${FONT_STACK}`;
      ctx.fillText('KagazAI', PAD + 60, 38);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = `500 18px ${FONT_STACK}`;
      ctx.fillText(copy.tagline, PAD + 60, 74);

      const badgeText = `${langMeta.label} · ${langMeta.englishName}`;
      ctx.font = `600 17px ${FONT_STACK}`;
      const badgeW = ctx.measureText(badgeText).width + 32;
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      drawRoundedRect(ctx, W - PAD - badgeW, 44, badgeW, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(badgeText, W - PAD - badgeW + 16, 54);
      ctx.direction = isRtl ? 'rtl' : 'ltr';
    }
    y = headerH + 44;

    // 2. Document Title & Authority
    ctx.font = `700 34px ${FONT_STACK}`;
    const titleLines = wrapLines(ctx, analysis.documentTitle, INNER - 20);
    if (draw) {
      ctx.textAlign = align;
      ctx.fillStyle = '#14213D';
      titleLines.forEach((line, idx) => {
        ctx.fillText(line, textX, y + idx * 44);
      });
    }
    y += titleLines.length * 44 + 8;

    const metaBits = [analysis.documentCategory, analysis.issuingAuthority]
      .filter(Boolean)
      .join('  ·  ');
    if (metaBits) {
      ctx.font = `500 19px ${FONT_STACK}`;
      const metaLines = wrapLines(ctx, metaBits, INNER);
      if (draw) {
        ctx.textAlign = align;
        ctx.fillStyle = '#475569';
        metaLines.forEach((line, idx) => ctx.fillText(line, textX, y + idx * 28));
      }
      y += metaLines.length * 28 + 14;
    }

    // 3. Key Deadline & Amount Bar
    if (analysis.keyDeadline || analysis.amountOrFee) {
      const gap = 20;
      const boxW = analysis.keyDeadline && analysis.amountOrFee ? (INNER - gap) / 2 : INNER;

      ctx.font = `700 22px ${FONT_STACK}`;
      const dlLines = analysis.keyDeadline ? wrapLines(ctx, analysis.keyDeadline, boxW - 44) : [];
      const amtLines = analysis.amountOrFee ? wrapLines(ctx, analysis.amountOrFee, boxW - 44) : [];
      const maxCardLines = Math.max(dlLines.length, amtLines.length, 1);
      const barH = 54 + maxCardLines * 30;

      if (draw) {
        let bx = PAD;
        if (analysis.keyDeadline) {
          ctx.fillStyle = '#FFFBEB';
          ctx.strokeStyle = '#FCD34D';
          ctx.lineWidth = 2;
          drawRoundedRect(ctx, bx, y, boxW, barH, 16);
          ctx.fill();
          ctx.stroke();

          ctx.direction = isRtl ? 'rtl' : 'ltr';
          ctx.textAlign = align;
          const innerTextX = isRtl ? bx + boxW - 22 : bx + 22;
          ctx.fillStyle = '#B45309';
          ctx.font = `600 15px ${FONT_STACK}`;
          ctx.fillText(copy.deadlineLabel.toUpperCase(), innerTextX, y + 18);
          ctx.fillStyle = '#78350F';
          ctx.font = `700 22px ${FONT_STACK}`;
          dlLines.forEach((line, idx) => ctx.fillText(line, innerTextX, y + 44 + idx * 30));
          bx += boxW + gap;
        }
        if (analysis.amountOrFee) {
          ctx.fillStyle = '#F0FDFA';
          ctx.strokeStyle = '#5EEAD4';
          ctx.lineWidth = 2;
          drawRoundedRect(ctx, bx, y, boxW, barH, 16);
          ctx.fill();
          ctx.stroke();

          ctx.direction = isRtl ? 'rtl' : 'ltr';
          ctx.textAlign = align;
          const innerTextX = isRtl ? bx + boxW - 22 : bx + 22;
          ctx.fillStyle = '#0F766E';
          ctx.font = `600 15px ${FONT_STACK}`;
          ctx.fillText(copy.amountLabel.toUpperCase(), innerTextX, y + 18);
          ctx.fillStyle = '#134E4A';
          ctx.font = `700 22px ${FONT_STACK}`;
          amtLines.forEach((line, idx) => ctx.fillText(line, innerTextX, y + 44 + idx * 30));
        }
      }
      y += barH + 28;
    } else {
      y += 18;
    }

    // 4. Plain-Language Summary
    if (analysis.plainSummary) {
      ctx.font = `400 20px ${FONT_STACK}`;
      const sumLines = wrapLines(ctx, analysis.plainSummary, INNER - 56);
      const cardH = 74 + sumLines.length * 32;
      if (draw) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#E6E2D8';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, PAD, y, INNER, cardH, 18);
        ctx.fill();
        ctx.stroke();

        const cx = isRtl ? W - PAD - 28 : PAD + 28;
        ctx.textAlign = align;
        ctx.fillStyle = '#14213D';
        ctx.font = `700 22px ${FONT_STACK}`;
        ctx.fillText(copy.summaryTitle, cx, y + 22);

        ctx.fillStyle = '#334155';
        ctx.font = `400 20px ${FONT_STACK}`;
        sumLines.forEach((line, idx) => ctx.fillText(line, cx, y + 58 + idx * 32));
      }
      y += cardH + 24;
    }

    // 5. Required Documents Checklist
    if (analysis.requiredDocuments.length > 0) {
      const doneCount = analysis.requiredDocuments.reduce(
        (acc, _item, idx) => acc + (checkedDocs[idx] ? 1 : 0),
        0
      );
      const docRows = analysis.requiredDocuments.map((doc) => {
        ctx.font = `600 20px ${FONT_STACK}`;
        const itemLines = wrapLines(ctx, doc.item, INNER - 104);
        ctx.font = `400 17px ${FONT_STACK}`;
        const noteLines = doc.note ? wrapLines(ctx, doc.note, INNER - 104) : [];
        const rowH = Math.max(46, itemLines.length * 29 + noteLines.length * 24 + 22);
        return { doc, itemLines, noteLines, rowH };
      });
      const rowsTotal = docRows.reduce((s, r) => s + r.rowH, 0);
      const cardH = 74 + rowsTotal + 16;

      if (draw) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#E6E2D8';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, PAD, y, INNER, cardH, 18);
        ctx.fill();
        ctx.stroke();

        const cx = isRtl ? W - PAD - 28 : PAD + 28;
        ctx.textAlign = align;
        ctx.fillStyle = '#0F766E';
        ctx.font = `700 22px ${FONT_STACK}`;
        ctx.fillText(copy.checklistTitle, cx, y + 22);

        // Progress badge opposite side
        ctx.direction = 'ltr';
        const statusStr = copy.checklistReady(doneCount, analysis.requiredDocuments.length);
        ctx.font = `700 17px ${FONT_STACK}`;
        const sw = ctx.measureText(statusStr).width + 26;
        const badgeX = isRtl ? PAD + 28 : W - PAD - 28 - sw;
        ctx.fillStyle = '#F0FDFA';
        ctx.strokeStyle = '#99F6E4';
        ctx.lineWidth = 1.5;
        drawRoundedRect(ctx, badgeX, y + 20, sw, 34, 17);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#0F766E';
        ctx.fillText(statusStr, badgeX + 13, y + 28);
        ctx.direction = isRtl ? 'rtl' : 'ltr';

        let ry = y + 70;
        docRows.forEach(({ itemLines, noteLines, rowH }, idx) => {
          const isChecked = Boolean(checkedDocs[idx]);
          // Subtle divider
          if (idx > 0) {
            ctx.strokeStyle = '#EFECE4';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(PAD + 28, ry - 4);
            ctx.lineTo(W - PAD - 28, ry - 4);
            ctx.stroke();
          }

          const boxSize = 26;
          const bx = isRtl ? W - PAD - 28 - boxSize : PAD + 28;
          const by = ry + 6;
          if (isChecked) {
            ctx.fillStyle = '#0F766E';
            drawRoundedRect(ctx, bx, by, boxSize, boxSize, 6);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(bx + 6, by + 13);
            ctx.lineTo(bx + 11, by + 19);
            ctx.lineTo(bx + 20, by + 8);
            ctx.stroke();
          } else {
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#94A3B8';
            ctx.lineWidth = 2.2;
            drawRoundedRect(ctx, bx, by, boxSize, boxSize, 6);
            ctx.fill();
            ctx.stroke();
          }

          const tx = isRtl ? bx - 16 : bx + boxSize + 16;
          ctx.textAlign = align;
          ctx.font = `600 20px ${FONT_STACK}`;
          ctx.fillStyle = isChecked ? '#64748B' : '#14213D';
          itemLines.forEach((line, lIdx) => {
            ctx.fillText(line, tx, ry + 6 + lIdx * 29);
          });

          if (noteLines.length > 0) {
            ctx.font = `400 17px ${FONT_STACK}`;
            ctx.fillStyle = '#64748B';
            noteLines.forEach((line, nIdx) => {
              ctx.fillText(line, tx, ry + 6 + itemLines.length * 29 + nIdx * 24);
            });
          }

          ry += rowH;
        });
      }
      y += cardH + 24;
    }

    // 6. Action Steps
    if (analysis.actionSteps.length > 0) {
      const stepRows = analysis.actionSteps.map((step) => {
        ctx.font = `400 19px ${FONT_STACK}`;
        const sLines = wrapLines(ctx, step, INNER - 104);
        const rowH = Math.max(44, sLines.length * 28 + 18);
        return { sLines, rowH };
      });
      const portalBlockH = validUrl ? 62 : 0;
      const cardH = 74 + stepRows.reduce((s, r) => s + r.rowH, 0) + portalBlockH + 14;

      if (draw) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#E6E2D8';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, PAD, y, INNER, cardH, 18);
        ctx.fill();
        ctx.stroke();

        const cx = isRtl ? W - PAD - 28 : PAD + 28;
        ctx.textAlign = align;
        ctx.fillStyle = '#14213D';
        ctx.font = `700 22px ${FONT_STACK}`;
        ctx.fillText(copy.actionPlanTitle, cx, y + 22);

        let sy = y + 68;
        stepRows.forEach(({ sLines, rowH }, idx) => {
          const numX = isRtl ? W - PAD - 44 : PAD + 44;
          ctx.fillStyle = '#14213D';
          ctx.beginPath();
          ctx.arc(numX, sy + 16, 15, 0, Math.PI * 2);
          ctx.fill();

          ctx.direction = 'ltr';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `700 16px ${FONT_STACK}`;
          ctx.fillText(String(idx + 1), numX, sy + 8);
          ctx.direction = isRtl ? 'rtl' : 'ltr';

          const tx = isRtl ? numX - 28 : numX + 28;
          ctx.textAlign = align;
          ctx.fillStyle = '#1E293B';
          ctx.font = `400 19px ${FONT_STACK}`;
          sLines.forEach((line, lIdx) => {
            ctx.fillText(line, tx, sy + 4 + lIdx * 28);
          });
          sy += rowH;
        });

        if (validUrl) {
          ctx.strokeStyle = '#EFECE4';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(PAD + 28, sy + 4);
          ctx.lineTo(W - PAD - 28, sy + 4);
          ctx.stroke();

          ctx.direction = 'ltr';
          ctx.textAlign = 'left';
          ctx.fillStyle = '#14213D';
          ctx.font = `600 16px ${FONT_STACK}`;
          ctx.fillText(copy.officialPortalLabel, PAD + 28, sy + 18);
          ctx.fillStyle = '#0F766E';
          ctx.font = `500 16px ${FONT_STACK}`;
          ctx.fillText(validUrl.slice(0, 88), PAD + 28, sy + 40);
          ctx.direction = isRtl ? 'rtl' : 'ltr';
        }
      }
      y += cardH + 24;
    }

    // 7. Warnings & Penalties
    if (analysis.warningsOrPenalties.length > 0) {
      const warnRows = analysis.warningsOrPenalties.map((wText) => {
        ctx.font = `500 18px ${FONT_STACK}`;
        const lines = wrapLines(ctx, wText, INNER - 84);
        return { lines, rowH: Math.max(32, lines.length * 27 + 12) };
      });
      const cardH = 68 + warnRows.reduce((s, r) => s + r.rowH, 0) + 16;

      if (draw) {
        ctx.fillStyle = '#FFFBEB';
        ctx.strokeStyle = '#FCD34D';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, PAD, y, INNER, cardH, 18);
        ctx.fill();
        ctx.stroke();

        const cx = isRtl ? W - PAD - 28 : PAD + 28;
        ctx.textAlign = align;
        ctx.fillStyle = '#92400E';
        ctx.font = `700 21px ${FONT_STACK}`;
        ctx.fillText(copy.warningsTitle, cx, y + 20);

        let wy = y + 60;
        warnRows.forEach(({ lines, rowH }) => {
          const dotX = isRtl ? W - PAD - 32 : PAD + 32;
          ctx.fillStyle = '#D97706';
          ctx.beginPath();
          ctx.arc(dotX, wy + 12, 4, 0, Math.PI * 2);
          ctx.fill();

          const tx = isRtl ? dotX - 16 : dotX + 16;
          ctx.fillStyle = '#78350F';
          ctx.font = `500 18px ${FONT_STACK}`;
          lines.forEach((line, lIdx) => ctx.fillText(line, tx, wy + 2 + lIdx * 27));
          wy += rowH;
        });
      }
      y += cardH + 24;
    }

    // 8. Footer
    if (draw) {
      ctx.direction = 'ltr';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748B';
      ctx.font = `400 15px ${FONT_STACK}`;
      ctx.fillText(
        'Generated by KagazAI · Always double-check final details on the official portal or original notice.',
        W / 2,
        y + 12
      );
    }
    return y + 54;
  };

  const totalHeight = Math.ceil(measurePass(mctx, false));
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = totalHeight * scale;

  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  // Warm civic paper background
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(0, 0, W, totalHeight);

  measurePass(ctx, true);
  return canvas;
}

async function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not export image.'));
      },
      mimeType,
      quality
    );
  });
}

export async function exportChecklist(
  format: ChecklistExportFormat,
  opts: ChecklistExportOptions
): Promise<void> {
  if (format === 'print') {
    window.print();
    return;
  }

  if (format === 'txt') {
    const text = formatWhatsAppBrief(opts.analysis, opts.checkedDocs, opts.language);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    triggerBlobDownload(blob, buildExportFilename(opts.analysis.documentTitle, 'txt'));
    return;
  }

  // Wait briefly for web fonts so Indic scripts shape cleanly on the exported canvas
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = renderChecklistCanvas(opts);

  if (format === 'png') {
    const blob = await canvasToBlob(canvas, 'image/png');
    triggerBlobDownload(blob, buildExportFilename(opts.analysis.documentTitle, 'png'));
    return;
  }

  if (format === 'jpeg') {
    const blob = await canvasToBlob(canvas, 'image/jpeg', 0.94);
    triggerBlobDownload(blob, buildExportFilename(opts.analysis.documentTitle, 'jpg'));
    return;
  }

  if (format === 'webp') {
    let blob: Blob;
    try {
      blob = await canvasToBlob(canvas, 'image/webp', 0.92);
      if (blob.type !== 'image/webp') {
        blob = await canvasToBlob(canvas, 'image/png');
        triggerBlobDownload(blob, buildExportFilename(opts.analysis.documentTitle, 'png'));
        return;
      }
    } catch {
      blob = await canvasToBlob(canvas, 'image/png');
      triggerBlobDownload(blob, buildExportFilename(opts.analysis.documentTitle, 'png'));
      return;
    }
    triggerBlobDownload(blob, buildExportFilename(opts.analysis.documentTitle, 'webp'));
    return;
  }

  // Multi-page A4 PDF using jsPDF + high-res sliced PNG frames for crisp Indic scripts
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const pxPerPt = canvas.width / pageWidth;
  const sliceHeightPx = Math.floor(pageHeight * pxPerPt);

  let offsetY = 0;
  let pageIndex = 0;

  while (offsetY < canvas.height) {
    const currentSliceH = Math.min(sliceHeightPx, canvas.height - offsetY);
    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = canvas.width;
    pageCanvas.height = currentSliceH;

    const pctx = pageCanvas.getContext('2d')!;
    pctx.fillStyle = '#FAF8F4';
    pctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
    pctx.drawImage(
      canvas,
      0,
      offsetY,
      canvas.width,
      currentSliceH,
      0,
      0,
      canvas.width,
      currentSliceH
    );

    const imgData = pageCanvas.toDataURL('image/jpeg', 0.95);
    const renderedH = currentSliceH / pxPerPt;

    if (pageIndex > 0) pdf.addPage();
    pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, renderedH, undefined, 'FAST');

    offsetY += currentSliceH;
    pageIndex += 1;
  }

  pdf.save(buildExportFilename(opts.analysis.documentTitle, 'pdf'));
}
