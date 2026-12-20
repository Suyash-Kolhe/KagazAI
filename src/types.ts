export type LanguageCode =
  | 'en'
  | 'hi'
  | 'mr'
  | 'bn'
  | 'te'
  | 'ta'
  | 'gu'
  | 'ur'
  | 'kn'
  | 'or'
  | 'ml'
  | 'pa'
  | 'as'
  | 'mai'
  | 'sat'
  | 'ks'
  | 'ne'
  | 'kok'
  | 'sd'
  | 'doi'
  | 'mni'
  | 'brx'
  | 'sa';

export type UrgencyLevel = 'urgent' | 'upcoming' | 'info';

export type EligibilityAnswer = 'yes' | 'no' | 'unsure';

export type EligibilityStatus = 'likely_eligible' | 'needs_review' | 'may_not_qualify' | 'unanswered' | 'key_facts';

export interface EligibilityCheckItem {
  question: string;
  expectedAnswerForEligible: 'yes' | 'no';
  ruleCitation: string;
}

export interface RequiredDocumentItem {
  item: string;
  note: string;
}

export interface KagazAnalysis {
  isValidDocument: boolean;
  unreadableReason: string | null;
  documentTitle: string;
  documentCategory: string;
  issuingAuthority: string | null;
  urgencyLevel: UrgencyLevel;
  plainSummary: string;
  keyDeadline: string | null;
  amountOrFee: string | null;
  officialPortalUrl: string | null;
  eligibilityChecks: EligibilityCheckItem[];
  requiredDocuments: RequiredDocumentItem[];
  actionSteps: string[];
  warningsOrPenalties: string[];
}

export interface AnalyzeResponse {
  success: boolean;
  language: LanguageCode;
  data: KagazAnalysis;
  error?: string;
}

export interface SelectedDocument {
  file: File;
  name: string;
  mimeType: string;
  sizeBytes: number;
  previewUrl: string | null;
  isSample: boolean;
  sampleId?: SampleDocId;
  docHash: string;
}

export type SampleDocId = 'mahadbt-scholarship' | 'msedcl-bill' | 'pm-surya-ekyc';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  error?: boolean;
}
