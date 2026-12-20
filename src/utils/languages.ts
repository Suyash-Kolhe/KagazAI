import type { LanguageCode } from '../types';

export interface LanguageMeta {
  code: LanguageCode;
  label: string;
  englishName: string;
  region: string;
  bcp47: string;
  isDevanagari: boolean;
  isRtl: boolean;
  scriptNote: string;
}

/**
 * All 22 Eighth Schedule languages of India plus English (23 total).
 * Shared as the single source of truth across frontend and server.ts.
 */
export const INDIAN_LANGUAGES: LanguageMeta[] = [
  {
    code: 'mr',
    label: 'मराठी',
    englishName: 'Marathi',
    region: 'Maharashtra & Goa',
    bcp47: 'mr-IN',
    isDevanagari: true,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Marathi using Devanagari script (मराठी).',
  },
  {
    code: 'hi',
    label: 'हिंदी',
    englishName: 'Hindi',
    region: 'North & Central India',
    bcp47: 'hi-IN',
    isDevanagari: true,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Hindi using Devanagari script (हिंदी).',
  },
  {
    code: 'en',
    label: 'English',
    englishName: 'English',
    region: 'All India',
    bcp47: 'en-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in clear, simple Indian English.',
  },
  {
    code: 'bn',
    label: 'বাংলা',
    englishName: 'Bengali',
    region: 'West Bengal & Tripura',
    bcp47: 'bn-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Bengali using Bengali script (বাংলা).',
  },
  {
    code: 'te',
    label: 'తెలుగు',
    englishName: 'Telugu',
    region: 'Andhra Pradesh & Telangana',
    bcp47: 'te-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Telugu using Telugu script (తెలుగు).',
  },
  {
    code: 'ta',
    label: 'தமிழ்',
    englishName: 'Tamil',
    region: 'Tamil Nadu & Puducherry',
    bcp47: 'ta-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Tamil using Tamil script (தமிழ்).',
  },
  {
    code: 'gu',
    label: 'ગુજરાતી',
    englishName: 'Gujarati',
    region: 'Gujarat & Daman',
    bcp47: 'gu-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Gujarati using Gujarati script (ગુજરાતી).',
  },
  {
    code: 'ur',
    label: 'اردو',
    englishName: 'Urdu',
    region: 'All India',
    bcp47: 'ur-IN',
    isDevanagari: false,
    isRtl: true,
    scriptNote: 'Write all user-facing values in clear, everyday Urdu using Perso-Arabic Nastaliq/Urdu script (اردو).',
  },
  {
    code: 'kn',
    label: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    region: 'Karnataka',
    bcp47: 'kn-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Kannada using Kannada script (ಕನ್ನಡ).',
  },
  {
    code: 'or',
    label: 'ଓଡ଼ିଆ',
    englishName: 'Odia',
    region: 'Odisha',
    bcp47: 'or-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Odia using Odia script (ଓଡ଼ିଆ).',
  },
  {
    code: 'ml',
    label: 'മലയാളം',
    englishName: 'Malayalam',
    region: 'Kerala & Lakshadweep',
    bcp47: 'ml-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Malayalam using Malayalam script (മലയാളം).',
  },
  {
    code: 'pa',
    label: 'ਪੰਜਾਬੀ',
    englishName: 'Punjabi',
    region: 'Punjab & Chandigarh',
    bcp47: 'pa-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Punjabi using Gurmukhi script (ਪੰਜਾਬੀ).',
  },
  {
    code: 'as',
    label: 'অসমীয়া',
    englishName: 'Assamese',
    region: 'Assam',
    bcp47: 'as-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Assamese using Assamese script (অসমীয়া).',
  },
  {
    code: 'mai',
    label: 'मैथिली',
    englishName: 'Maithili',
    region: 'Bihar & Jharkhand',
    bcp47: 'mai-IN',
    isDevanagari: true,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Maithili using Devanagari script (मैथिली).',
  },
  {
    code: 'sat',
    label: 'ᱥᱟᱱᱛᱟᱲᱤ',
    englishName: 'Santali',
    region: 'Jharkhand, Odisha & WB',
    bcp47: 'sat-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in clear Santali using Ol Chiki script (ᱥᱟᱱᱛᱟᱲᱤ). Keep numbers and printed URLs exact.',
  },
  {
    code: 'ks',
    label: 'کٲشُر',
    englishName: 'Kashmiri',
    region: 'Jammu & Kashmir',
    bcp47: 'ks-IN',
    isDevanagari: false,
    isRtl: true,
    scriptNote: 'Write all user-facing values in clear Kashmiri using Perso-Arabic script (کٲشُر).',
  },
  {
    code: 'ne',
    label: 'नेपाली',
    englishName: 'Nepali',
    region: 'Sikkim & West Bengal',
    bcp47: 'ne-IN',
    isDevanagari: true,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Nepali using Devanagari script (नेपाली).',
  },
  {
    code: 'kok',
    label: 'कोंकणी',
    englishName: 'Konkani',
    region: 'Goa, Karnataka & Kerala',
    bcp47: 'kok-IN',
    isDevanagari: true,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Konkani using Devanagari script (कोंकणी).',
  },
  {
    code: 'sd',
    label: 'सिंधी',
    englishName: 'Sindhi',
    region: 'Gujarat, Maharashtra & RJ',
    bcp47: 'sd-IN',
    isDevanagari: true,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Sindhi using Devanagari script (सिंधी).',
  },
  {
    code: 'doi',
    label: 'डोगरी',
    englishName: 'Dogri',
    region: 'Jammu & Himachal',
    bcp47: 'doi-IN',
    isDevanagari: true,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural, everyday Dogri using Devanagari script (डोगरी).',
  },
  {
    code: 'mni',
    label: 'মৈতৈলোন্',
    englishName: 'Manipuri (Meitei)',
    region: 'Manipur',
    bcp47: 'mni-IN',
    isDevanagari: false,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural Manipuri (Meitei) using Bengali script (মৈতৈলোন্) for broad readability.',
  },
  {
    code: 'brx',
    label: 'बड़ो',
    englishName: 'Bodo',
    region: 'Assam & Northeast',
    bcp47: 'brx-IN',
    isDevanagari: true,
    isRtl: false,
    scriptNote: 'Write all user-facing values in natural Bodo using Devanagari script (बड़ो).',
  },
  {
    code: 'sa',
    label: 'संस्कृतम्',
    englishName: 'Sanskrit',
    region: 'Classical / Pan-India',
    bcp47: 'sa-IN',
    isDevanagari: true,
    isRtl: false,
    scriptNote: 'Write all user-facing values in clear, simple modern Sanskrit using Devanagari script (संस्कृतम्).',
  },
];

const LANGUAGE_BY_CODE = new Map<LanguageCode, LanguageMeta>(
  INDIAN_LANGUAGES.map((lang) => [lang.code, lang])
);

export function isValidLanguageCode(raw: unknown): raw is LanguageCode {
  return typeof raw === 'string' && LANGUAGE_BY_CODE.has(raw.toLowerCase().trim() as LanguageCode);
}

export function resolveLanguageMeta(raw: unknown): LanguageMeta {
  if (typeof raw === 'string') {
    const key = raw.toLowerCase().trim() as LanguageCode;
    const match = LANGUAGE_BY_CODE.get(key);
    if (match) return match;
  }
  return LANGUAGE_BY_CODE.get('en')!;
}
