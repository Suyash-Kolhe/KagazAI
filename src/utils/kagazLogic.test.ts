import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDocumentHash,
  computeEligibilityStatus,
  formatFileSize,
  formatWhatsAppBrief,
  parseAnalysisPayload,
  validateExternalUrl,
  validateUploadFile,
} from './kagazLogic';
import type { KagazAnalysis } from '../types';

test('validateUploadFile accepts valid MIME types under 10 MB and rejects others', () => {
  assert.deepEqual(validateUploadFile('image/jpeg', 500_000), { ok: true });
  assert.deepEqual(validateUploadFile('image/png', 1024), { ok: true });
  assert.deepEqual(validateUploadFile('image/webp', 2048), { ok: true });
  assert.deepEqual(validateUploadFile('application/pdf', 9 * 1024 * 1024), { ok: true });

  assert.deepEqual(validateUploadFile('text/html', 1000), { ok: false, reason: 'type' });
  assert.deepEqual(validateUploadFile('image/svg+xml', 1000), { ok: false, reason: 'type' });
  assert.deepEqual(validateUploadFile('application/pdf', 11 * 1024 * 1024), { ok: false, reason: 'size' });
  assert.deepEqual(validateUploadFile('image/png', 0), { ok: false, reason: 'size' });
  assert.deepEqual(validateUploadFile('application/octet-stream', 50_000, 'notice.PDF'), { ok: true });
  assert.deepEqual(validateUploadFile('', 50_000, 'bill.jpg'), { ok: true });
  assert.deepEqual(validateUploadFile('application/octet-stream', 50_000, 'script.html'), { ok: false, reason: 'type' });
});

test('validateExternalUrl allows only http and https URLs', () => {
  assert.equal(
    validateExternalUrl('https://mahadbt.maharashtra.gov.in'),
    'https://mahadbt.maharashtra.gov.in/'
  );
  assert.equal(validateExternalUrl('http://example.gov.in/notice'), 'http://example.gov.in/notice');
  assert.equal(validateExternalUrl('javascript:alert(1)'), null);
  assert.equal(validateExternalUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(validateExternalUrl('not-a-url'), null);
  assert.equal(validateExternalUrl(null), null);
});

test('computeEligibilityStatus handles all states accurately', () => {
  assert.equal(computeEligibilityStatus([], {}).status, 'key_facts');

  const checks = [
    {
      question: 'Is family income below Rs 8 lakh?',
      expectedAnswerForEligible: 'yes' as const,
      ruleCitation: 'Annual income limit Rs. 8,00,000',
    },
    {
      question: 'Have you already received another central scholarship?',
      expectedAnswerForEligible: 'no' as const,
      ruleCitation: 'No duplicate scholarship allowed',
    },
  ];

  assert.equal(computeEligibilityStatus(checks, {}).status, 'unanswered');
  assert.equal(computeEligibilityStatus(checks, { 0: 'yes' }).status, 'needs_review');
  assert.equal(computeEligibilityStatus(checks, { 0: 'yes', 1: 'unsure' }).status, 'needs_review');
  assert.equal(computeEligibilityStatus(checks, { 0: 'yes', 1: 'no' }).status, 'likely_eligible');

  const failed = computeEligibilityStatus(checks, { 0: 'no', 1: 'no' });
  assert.equal(failed.status, 'may_not_qualify');
  assert.deepEqual(failed.failedRules, ['Annual income limit Rs. 8,00,000']);
});

test('parseAnalysisPayload sanitizes URLs and handles optional/null fields', () => {
  const parsed = parseAnalysisPayload({
    isValidDocument: true,
    unreadableReason: 'null',
    documentTitle: 'MahaDBT Scholarship Circular',
    documentCategory: 'Scholarship',
    issuingAuthority: 'Govt. of Maharashtra',
    urgencyLevel: 'urgent',
    plainSummary: 'Apply before the cutoff date.',
    keyDeadline: '31 March 2027',
    amountOrFee: 'Full tuition reimbursement',
    officialPortalUrl: 'javascript:alert(1)',
    eligibilityChecks: [
      { question: 'Resident of Maharashtra?', expectedAnswerForEligible: 'yes', ruleCitation: 'Domicile rule' },
    ],
    requiredDocuments: [{ item: 'Income Certificate', note: 'Issued by Tahsildar' }],
    actionSteps: ['Register online', 'Upload documents'],
    warningsOrPenalties: ['Late applications will be rejected'],
  });

  assert.ok(parsed);
  assert.equal(parsed.isValidDocument, true);
  assert.equal(parsed.unreadableReason, null);
  assert.equal(parsed.officialPortalUrl, null);
  assert.equal(parsed.requiredDocuments.length, 1);
  assert.equal(parsed.actionSteps.length, 2);
});

test('formatWhatsAppBrief produces clean multilingual share text', () => {
  const sample: KagazAnalysis = {
    isValidDocument: true,
    unreadableReason: null,
    documentTitle: 'Electricity Bill Notice',
    documentCategory: 'Utility Bill',
    issuingAuthority: 'MSEDCL',
    urgencyLevel: 'urgent',
    plainSummary: 'Your monthly bill is due soon.',
    keyDeadline: '28 December 2026',
    amountOrFee: 'Rs. 4,820',
    officialPortalUrl: 'https://wss.mahadiscom.in/wss/wss',
    eligibilityChecks: [],
    requiredDocuments: [{ item: 'Consumer Number', note: 'Printed top right' }],
    actionSteps: ['Pay online before due date'],
    warningsOrPenalties: ['1.5% delayed payment charge'],
  };

  const en = formatWhatsAppBrief(sample, { 0: true }, 'en');
  assert.match(en, /\*Electricity Bill Notice\*/);
  assert.match(en, /\[x\] Consumer Number/);
  assert.match(en, /https:\/\/wss\.mahadiscom\.in\/wss\/wss/);

  const mr = formatWhatsAppBrief(sample, { 0: false }, 'mr');
  assert.match(mr, /अंतिम तारीख/);
  assert.match(mr, /\[ \] Consumer Number/);

  const hi = formatWhatsAppBrief(sample, { 0: true }, 'hi');
  assert.match(hi, /आवश्यक दस्तावेज़/);
});

test('computeDocumentHash and formatFileSize are deterministic', () => {
  assert.equal(computeDocumentHash('abc'), computeDocumentHash('abc'));
  assert.notEqual(computeDocumentHash('abc'), computeDocumentHash('abd'));
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
});

test('INDIAN_LANGUAGES includes all 22 Scheduled Languages plus English with unique codes', async () => {
  const { INDIAN_LANGUAGES, isValidLanguageCode, resolveLanguageMeta } = await import('./languages');
  assert.equal(INDIAN_LANGUAGES.length, 23);
  const uniqueCodes = new Set(INDIAN_LANGUAGES.map((l) => l.code));
  assert.equal(uniqueCodes.size, 23);
  assert.equal(isValidLanguageCode('ta'), true);
  assert.equal(isValidLanguageCode('sat'), true);
  assert.equal(isValidLanguageCode('ur'), true);
  assert.equal(isValidLanguageCode('xx'), false);
  assert.equal(resolveLanguageMeta('kn').englishName, 'Kannada');
  assert.equal(resolveLanguageMeta('ur').isRtl, true);
  assert.equal(resolveLanguageMeta('ks').isRtl, true);
  assert.equal(resolveLanguageMeta('unknown').code, 'en');
});
