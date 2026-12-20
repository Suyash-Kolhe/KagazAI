import type {
  EligibilityAnswer,
  EligibilityCheckItem,
  EligibilityStatus,
  KagazAnalysis,
  LanguageCode,
  UrgencyLevel,
} from '../types';

export const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const EXTENSION_MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

export function resolveUploadMimeType(mimeType: string, fileName?: string): string {
  const normalizedMime = (mimeType || '').toLowerCase().trim();
  if (ALLOWED_MIME_TYPES.has(normalizedMime)) {
    return normalizedMime;
  }
  if (normalizedMime === 'image/jpg' || normalizedMime === 'image/pjpeg') {
    return 'image/jpeg';
  }
  if (fileName && typeof fileName === 'string') {
    const lowerName = fileName.toLowerCase().trim();
    const dotIdx = lowerName.lastIndexOf('.');
    if (dotIdx !== -1) {
      const ext = lowerName.slice(dotIdx);
      if (EXTENSION_MIME_MAP[ext]) {
        return EXTENSION_MIME_MAP[ext];
      }
    }
  }
  return normalizedMime;
}

export function validateUploadFile(
  mimeType: string,
  sizeBytes: number,
  fileName?: string
): { ok: true } | { ok: false; reason: 'type' | 'size' } {
  const resolvedMime = resolveUploadMimeType(mimeType, fileName);
  if (!ALLOWED_MIME_TYPES.has(resolvedMime)) {
    return { ok: false, reason: 'type' };
  }
  if (sizeBytes <= 0 || sizeBytes > MAX_FILE_SIZE_BYTES) {
    return { ok: false, reason: 'size' };
  }
  return { ok: true };
}

export function validateExternalUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function computeDocumentHash(input: string): string {
  // Fast deterministic FNV-1a 32-bit hash for localStorage checklist keys
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `kagaz_${(hash >>> 0).toString(16)}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface EligibilityEvaluation {
  status: EligibilityStatus;
  matchedCount: number;
  failedRules: string[];
  unsureRules: string[];
  unansweredCount: number;
}

export function computeEligibilityStatus(
  checks: EligibilityCheckItem[],
  answers: Record<number, EligibilityAnswer>
): EligibilityEvaluation {
  if (!checks || checks.length === 0) {
    return {
      status: 'key_facts',
      matchedCount: 0,
      failedRules: [],
      unsureRules: [],
      unansweredCount: 0,
    };
  }

  let matchedCount = 0;
  let unansweredCount = 0;
  const failedRules: string[] = [];
  const unsureRules: string[] = [];

  checks.forEach((check, idx) => {
    const ans = answers[idx];
    if (!ans) {
      unansweredCount += 1;
      return;
    }
    if (ans === 'unsure') {
      unsureRules.push(check.ruleCitation || check.question);
      return;
    }
    if (ans === check.expectedAnswerForEligible) {
      matchedCount += 1;
    } else {
      failedRules.push(check.ruleCitation || check.question);
    }
  });

  if (failedRules.length > 0) {
    return {
      status: 'may_not_qualify',
      matchedCount,
      failedRules,
      unsureRules,
      unansweredCount,
    };
  }

  if (unansweredCount === checks.length) {
    return {
      status: 'unanswered',
      matchedCount,
      failedRules,
      unsureRules,
      unansweredCount,
    };
  }

  if (unsureRules.length > 0 || unansweredCount > 0) {
    return {
      status: 'needs_review',
      matchedCount,
      failedRules,
      unsureRules,
      unansweredCount,
    };
  }

  return {
    status: 'likely_eligible',
    matchedCount,
    failedRules,
    unsureRules,
    unansweredCount,
  };
}

export function parseAnalysisPayload(raw: unknown): KagazAnalysis | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const isValidDocument = Boolean(obj.isValidDocument);
  const urgencyRaw = String(obj.urgencyLevel ?? 'info').toLowerCase();
  const urgencyLevel: UrgencyLevel =
    urgencyRaw === 'urgent' || urgencyRaw === 'upcoming' || urgencyRaw === 'info'
      ? urgencyRaw
      : 'info';

  const eligibilityChecks: EligibilityCheckItem[] = Array.isArray(obj.eligibilityChecks)
    ? obj.eligibilityChecks
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
        .map((item): EligibilityCheckItem => ({
          question: String(item.question ?? '').trim(),
          expectedAnswerForEligible: item.expectedAnswerForEligible === 'no' ? 'no' : 'yes',
          ruleCitation: String(item.ruleCitation ?? '').trim(),
        }))
        .filter((item) => item.question.length > 0)
    : [];

  const requiredDocuments = Array.isArray(obj.requiredDocuments)
    ? obj.requiredDocuments
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
        .map((item) => ({
          item: String(item.item ?? '').trim(),
          note: String(item.note ?? '').trim(),
        }))
        .filter((item) => item.item.length > 0)
    : [];

  const actionSteps = Array.isArray(obj.actionSteps)
    ? obj.actionSteps.map((s) => String(s ?? '').trim()).filter(Boolean)
    : [];

  const warningsOrPenalties = Array.isArray(obj.warningsOrPenalties)
    ? obj.warningsOrPenalties.map((s) => String(s ?? '').trim()).filter(Boolean)
    : [];

  const safeStringOrNull = (val: unknown): string | null => {
    if (typeof val !== 'string') return null;
    const trimmed = val.trim();
    if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'n/a') {
      return null;
    }
    return trimmed;
  };

  return {
    isValidDocument,
    unreadableReason: safeStringOrNull(obj.unreadableReason),
    documentTitle: safeStringOrNull(obj.documentTitle) ?? 'Untitled Document',
    documentCategory: safeStringOrNull(obj.documentCategory) ?? 'Other',
    issuingAuthority: safeStringOrNull(obj.issuingAuthority),
    urgencyLevel,
    plainSummary: safeStringOrNull(obj.plainSummary) ?? '',
    keyDeadline: safeStringOrNull(obj.keyDeadline),
    amountOrFee: safeStringOrNull(obj.amountOrFee),
    officialPortalUrl: validateExternalUrl(safeStringOrNull(obj.officialPortalUrl)),
    eligibilityChecks,
    requiredDocuments,
    actionSteps,
    warningsOrPenalties,
  };
}

export function formatWhatsAppBrief(
  analysis: KagazAnalysis,
  checkedDocs: Record<number, boolean>,
  language: LanguageCode
): string {
  const labels =
    language === 'mr'
      ? {
          deadline: 'अंतिम तारीख',
          amount: 'रक्कम / शुल्क',
          summary: 'सारांश',
          docs: 'कागदपत्रे',
          steps: 'पुढील पायऱ्या',
          warnings: 'काळजी / दंड',
          portal: 'अधिकृत पोर्टल',
          footer: 'KagazAI ने तयार केलेली सोपी माहिती (कृपया मूळ नोटीसवर खात्री करा)',
        }
      : language === 'hi'
        ? {
            deadline: 'अंतिम तिथि',
            amount: 'राशि / शुल्क',
            summary: 'सारांश',
            docs: 'आवश्यक दस्तावेज़',
            steps: 'अगले कदम',
            warnings: 'जुर्माना / सावधानी',
            portal: 'आधिकारिक पोर्टल',
            footer: 'KagazAI द्वारा तैयार संक्षिप्त जानकारी (कृपया मूल नोटिस से पुष्टि करें)',
          }
        : {
            deadline: 'Deadline',
            amount: 'Amount / Fee',
            summary: 'Summary',
            docs: 'Checklist',
            steps: 'Action Steps',
            warnings: 'Warnings / Penalties',
            portal: 'Official Portal',
            footer: 'Summary prepared with KagazAI — always verify on the original notice.',
          };

  const lines: string[] = [];
  lines.push(`*${analysis.documentTitle}*`);
  if (analysis.issuingAuthority) {
    lines.push(analysis.issuingAuthority);
  }
  lines.push('');

  if (analysis.keyDeadline) {
    lines.push(`*${labels.deadline}:* ${analysis.keyDeadline}`);
  }
  if (analysis.amountOrFee) {
    lines.push(`*${labels.amount}:* ${analysis.amountOrFee}`);
  }
  if (analysis.keyDeadline || analysis.amountOrFee) {
    lines.push('');
  }

  if (analysis.plainSummary) {
    lines.push(`*${labels.summary}:*`);
    lines.push(analysis.plainSummary);
    lines.push('');
  }

  if (analysis.requiredDocuments.length > 0) {
    lines.push(`*${labels.docs}:*`);
    analysis.requiredDocuments.forEach((doc, idx) => {
      const mark = checkedDocs[idx] ? '[x]' : '[ ]';
      lines.push(`${mark} ${doc.item}`);
    });
    lines.push('');
  }

  if (analysis.actionSteps.length > 0) {
    lines.push(`*${labels.steps}:*`);
    analysis.actionSteps.forEach((step, idx) => {
      lines.push(`${idx + 1}. ${step}`);
    });
    lines.push('');
  }

  if (analysis.warningsOrPenalties.length > 0) {
    lines.push(`*${labels.warnings}:*`);
    analysis.warningsOrPenalties.forEach((w) => {
      lines.push(`- ${w}`);
    });
    lines.push('');
  }

  const validUrl = validateExternalUrl(analysis.officialPortalUrl);
  if (validUrl) {
    lines.push(`*${labels.portal}:* ${validUrl}`);
    lines.push('');
  }

  lines.push(labels.footer);
  return lines.join('\n').trim();
}
