import type { LanguageCode } from '../types';
import { INDIAN_LANGUAGES, resolveLanguageMeta, type LanguageMeta } from './languages';

export type LanguageOption = LanguageMeta;

export const LANGUAGES: LanguageOption[] = INDIAN_LANGUAGES;

export function getLanguageMeta(code: LanguageCode): LanguageOption {
  return resolveLanguageMeta(code);
}

export interface UIStrings {
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  dropzoneTitle: string;
  dropzoneHint: string;
  browseFiles: string;
  takePhoto: string;
  sampleSectionTitle: string;
  sampleBadge: string;
  sampleHint: string;
  explainButton: string;
  reanalyzeButton: (langName: string) => string;
  removeFile: string;
  pdfBadge: string;
  loadingSteps: [string, string, string];
  loadingSubtitle: string;
  urgencyLabels: {
    urgent: string;
    upcoming: string;
    info: string;
  };
  deadlineLabel: string;
  noDeadline: string;
  amountLabel: string;
  noAmount: string;
  summaryTitle: string;
  listenAloud: string;
  loadingAudio: string;
  stopAudio: string;
  speechFallbackNotice: string;
  eligibilityTitle: string;
  keyFactsTitle: string;
  keyFactsDesc: string;
  yes: string;
  no: string;
  unsure: string;
  statusLikelyEligible: string;
  statusNeedsReview: string;
  statusMayNotQualify: string;
  statusUnanswered: string;
  eligibilityHint: string;
  checklistTitle: string;
  checklistReady: (done: number, total: number) => string;
  checklistSavedNote: string;
  checklistEmpty: string;
  actionPlanTitle: string;
  officialPortalLabel: string;
  warningsTitle: string;
  qaTitle: string;
  qaSubtitle: string;
  qaPlaceholder: string;
  qaSend: string;
  qaThinking: string;
  qaSuggestions: [string, string];
  copyWhatsApp: string;
  copiedWhatsApp: string;
  printChecklist: string;
  analyzeAnother: string;
  unreadableTitle: string;
  tryAgain: string;
  cameraModalTitle: string;
  cameraCapture: string;
  cameraCancel: string;
  cameraFallbackError: string;
  cameraSwitch: string;
  footerDisclaimer: string;
  fileTypeError: string;
  fileSizeError: string;
  genericAnalyzeError: string;
  rateLimitError: string;
  networkError: string;
  qaError: string;
  reanalyzeBannerTitle: (langName: string) => string;
  reanalyzeBannerDesc: string;
  languageChangedHint: string;
}

const EN_STRINGS: UIStrings = {
  tagline: 'Vernacular Document & Scheme Navigator',
  heroTitle: 'Understand any official notice in plain language',
  heroSubtitle:
    'Upload a circular, scholarship notice, electricity bill, or civic form to get clear deadlines, eligibility rules, and a ready checklist.',
  dropzoneTitle: 'Drop your document photo or PDF here',
  dropzoneHint: 'Supports JPG, PNG, WebP, or PDF up to 10 MB',
  browseFiles: 'Choose File',
  takePhoto: 'Take Photo',
  sampleSectionTitle: 'Or try a sample document',
  sampleBadge: 'Sample Document',
  sampleHint: 'Generated locally as a crisp PNG and analyzed live by the backend',
  explainButton: 'Explain Document',
  reanalyzeButton: (lang) => `Re-analyze in ${lang}`,
  removeFile: 'Remove file',
  pdfBadge: 'PDF Document',
  loadingSteps: [
    'Reading document layout...',
    'Checking dates & rules...',
    'Writing plain English guide...',
  ],
  loadingSubtitle: 'This usually takes 6 to 12 seconds depending on page density.',
  urgencyLabels: {
    urgent: 'Urgent Action',
    upcoming: 'Upcoming Deadline',
    info: 'Information Notice',
  },
  deadlineLabel: 'Key Deadline',
  noDeadline: 'No strict deadline stated',
  amountLabel: 'Amount / Benefit / Fee',
  noAmount: 'No specific amount stated',
  summaryTitle: 'Plain-Language Summary',
  listenAloud: 'Listen Aloud',
  loadingAudio: 'Preparing audio...',
  stopAudio: 'Stop Audio',
  speechFallbackNotice: 'Playing with device voice',
  eligibilityTitle: 'Interactive Eligibility Checker',
  keyFactsTitle: 'Key Facts Check',
  keyFactsDesc:
    'This notice does not list strict applicant eligibility conditions. Review the deadline, amount, and action steps carefully.',
  yes: 'Yes',
  no: 'No',
  unsure: 'Unsure',
  statusLikelyEligible: 'Likely Eligible',
  statusNeedsReview: 'Needs Review',
  statusMayNotQualify: 'May Not Qualify',
  statusUnanswered: 'Answer questions above',
  eligibilityHint: 'Based strictly on the rules printed in this document.',
  checklistTitle: 'Required Documents Checklist',
  checklistReady: (done, total) => `${done} / ${total} ready`,
  checklistSavedNote: 'Progress saved on this device',
  checklistEmpty: 'No separate supporting documents were listed in this notice.',
  actionPlanTitle: 'Step-by-Step Action Plan',
  officialPortalLabel: 'Open official portal printed on notice',
  warningsTitle: 'Penalties, Fees & Cautions',
  qaTitle: 'Ask Follow-Up Questions',
  qaSubtitle: 'Answers come strictly from the uploaded document.',
  qaPlaceholder: 'Ask a question about dates, proofs, or rules...',
  qaSend: 'Ask',
  qaThinking: 'Checking document...',
  qaSuggestions: ['What happens if I miss the deadline?', 'Are digital printouts or copies accepted?'],
  copyWhatsApp: 'Copy for WhatsApp',
  copiedWhatsApp: 'Copied!',
  printChecklist: 'Print / Save Checklist',
  analyzeAnother: 'Analyze Another Document',
  unreadableTitle: 'Could not read this document clearly',
  tryAgain: 'Try Another Document',
  cameraModalTitle: 'Capture Document Page',
  cameraCapture: 'Capture Photo',
  cameraCancel: 'Cancel',
  cameraFallbackError: 'Camera preview is unavailable here. Use the device camera or choose a file instead.',
  cameraSwitch: 'Switch Camera',
  footerDisclaimer:
    'Documents are processed statelessly for immediate analysis and never stored on the server. Always double-check final details on the official portal or notice.',
  fileTypeError: 'Please upload a JPG, PNG, WebP image, or a PDF file.',
  fileSizeError: 'This file is larger than 10 MB. Please upload a smaller scan or photo.',
  genericAnalyzeError: 'We could not analyze this document right now. Please try again in a moment.',
  rateLimitError: 'Too many requests right now. Please wait a few seconds and try again.',
  networkError: 'Connection issue while contacting the server. Please check your network and retry.',
  qaError: 'Could not answer that question right now. Please try again.',
  reanalyzeBannerTitle: (lang) => `View this guide in ${lang}`,
  reanalyzeBannerDesc: 'Your document is still loaded. Re-run extraction to translate all rules, checklist tips, and dates.',
  languageChangedHint: 'Guide language',
};

const HI_STRINGS: UIStrings = {
  tagline: 'सरकारी दस्तावेज़ और योजना मार्गदर्शिका',
  heroTitle: 'किसी भी सरकारी नोटिस को सरल भाषा में समझें',
  heroSubtitle:
    'सरकारी परिपत्र, छात्रवृत्ति सूचना, बिजली बिल या राशन कार्ड नोटिस अपलोड करें और अंतिम तिथि, पात्रता तथा कागज़ात की सूची तुरंत पाएं।',
  dropzoneTitle: 'दस्तावेज़ की फ़ोटो या PDF यहाँ छोड़ें',
  dropzoneHint: 'JPG, PNG, WebP या PDF (अधिकतम 10 MB)',
  browseFiles: 'फ़ाइल चुनें',
  takePhoto: 'फ़ोटो खींचें',
  sampleSectionTitle: 'या नमूना दस्तावेज़ आज़माएँ',
  sampleBadge: 'नमूना दस्तावेज़',
  sampleHint: 'स्थानीय रूप से तैयार PNG चित्र, जिसे सीधे लाइव बैकएंड से विश्लेषित किया जाता है',
  explainButton: 'दस्तावेज़ समझाएँ',
  reanalyzeButton: (lang) => `${lang} में फिर से विश्लेषित करें`,
  removeFile: 'फ़ाइल हटाएँ',
  pdfBadge: 'PDF दस्तावेज़',
  loadingSteps: [
    'दस्तावेज़ की बनावट पढ़ी जा रही है...',
    'तिथियाँ और नियम जाँचे जा रहे हैं...',
    'सरल हिंदी गाइड तैयार की जा रही है...',
  ],
  loadingSubtitle: 'इसमें सामान्यतः 6 से 12 सेकंड लगते हैं।',
  urgencyLabels: {
    urgent: 'अत्यावश्यक कार्रवाई',
    upcoming: 'आगामी अंतिम तिथि',
    info: 'सूचना पत्र',
  },
  deadlineLabel: 'मुख्य अंतिम तिथि',
  noDeadline: 'कोई सख़्त अंतिम तिथि नहीं दी गई',
  amountLabel: 'राशि / शुल्क / लाभ',
  noAmount: 'कोई निश्चित राशि नहीं दी गई',
  summaryTitle: 'सरल भाषा में सारांश',
  listenAloud: 'सुनें',
  loadingAudio: 'ऑडियो तैयार हो रहा है...',
  stopAudio: 'रोकें',
  speechFallbackNotice: 'डिवाइस की आवाज़ में चल रहा है',
  eligibilityTitle: 'इंटरएक्टिव पात्रता जाँच',
  keyFactsTitle: 'मुख्य तथ्य जाँच',
  keyFactsDesc:
    'इस नोटिस में आवेदन के लिए अलग से पात्रता शर्तें नहीं दी गई हैं। कृपया अंतिम तिथि, राशि और अगले कदम ध्यान से पढ़ें।',
  yes: 'हाँ',
  no: 'नहीं',
  unsure: 'पता नहीं',
  statusLikelyEligible: 'संभवतः पात्र',
  statusNeedsReview: 'जाँच आवश्यक',
  statusMayNotQualify: 'शायद पात्र नहीं',
  statusUnanswered: 'ऊपर दिए गए सवालों के उत्तर दें',
  eligibilityHint: 'यह केवल दस्तावेज़ में छपे नियमों पर आधारित है।',
  checklistTitle: 'आवश्यक दस्तावेज़ों की सूची',
  checklistReady: (done, total) => `${done} / ${total} तैयार`,
  checklistSavedNote: 'प्रगति इस डिवाइस पर सहेजी गई है',
  checklistEmpty: 'इस नोटिस में किसी अलग सहायक दस्तावेज़ का उल्लेख नहीं है।',
  actionPlanTitle: 'आगे के कदम (स्टेप-बाय-स्टेप)',
  officialPortalLabel: 'नोटिस में दिया गया आधिकारिक पोर्टल खोलें',
  warningsTitle: 'जुर्माना, शुल्क और सावधानियाँ',
  qaTitle: 'अतिरिक्त प्रश्न पूछें',
  qaSubtitle: 'उत्तर केवल अपलोड किए गए दस्तावेज़ पर आधारित होंगे।',
  qaPlaceholder: 'अंतिम तिथि, कागज़ात या नियमों के बारे में पूछें...',
  qaSend: 'पूछें',
  qaThinking: 'दस्तावेज़ देखा जा रहा है...',
  qaSuggestions: ['यदि अंतिम तिथि निकल जाए तो क्या होगा?', 'क्या डिजिटल कॉपी या प्रिंटआउट मान्य है?'],
  copyWhatsApp: 'WhatsApp के लिए कॉपी करें',
  copiedWhatsApp: 'कॉपी हो गया!',
  printChecklist: 'प्रिंट / सूची सहेजें',
  analyzeAnother: 'दूसरा दस्तावेज़ देखें',
  unreadableTitle: 'यह दस्तावेज़ स्पष्ट रूप से पढ़ा नहीं जा सका',
  tryAgain: 'दूसरा दस्तावेज़ चुनें',
  cameraModalTitle: 'दस्तावेज़ का फ़ोटो लें',
  cameraCapture: 'फ़ोटो खींचें',
  cameraCancel: 'रद्द करें',
  cameraFallbackError: 'यहाँ कैमरा प्रीव्यू उपलब्ध नहीं है। कृपया फ़ोन कैमरा या फ़ाइल अपलोड का उपयोग करें।',
  cameraSwitch: 'कैमरा बदलें',
  footerDisclaimer:
    'दस्तावेज़ केवल तत्काल विश्लेषण के लिए प्रोसेस किए जाते हैं और सर्वर पर कभी सेव नहीं होते। अंतिम जानकारी हमेशा आधिकारिक पोर्टल या मूल नोटिस पर जाँचें।',
  fileTypeError: 'कृपया केवल JPG, PNG, WebP इमेज या PDF फ़ाइल अपलोड करें।',
  fileSizeError: 'फ़ाइल 10 MB से बड़ी है। कृपया छोटी फ़ोटो या PDF अपलोड करें।',
  genericAnalyzeError: 'अभी इस दस्तावेज़ का विश्लेषण नहीं हो पाया। कृपया थोड़ी देर में फिर प्रयास करें।',
  rateLimitError: 'अभी अनुरोध अधिक हैं। कृपया कुछ सेकंड रुकें और फिर कोशिश करें।',
  networkError: 'सर्वर से जुड़ने में समस्या आई। कृपया इंटरनेट कनेक्शन जाँचें।',
  qaError: 'अभी उत्तर प्राप्त नहीं हो सका। कृपया फिर प्रयास करें।',
  reanalyzeBannerTitle: (lang) => `यह गाइड ${lang} में देखें`,
  reanalyzeBannerDesc: 'आपका दस्तावेज़ अभी लोड है। सभी नियम और तिथियाँ नई भाषा में पढ़ने के लिए फिर से विश्लेषण करें।',
  languageChangedHint: 'भाषा',
};

const MR_STRINGS: UIStrings = {
  tagline: 'सरकारी कागदपत्र आणि योजना मार्गदर्शिका',
  heroTitle: 'कोणतीही सरकारी नोटीस सोप्या भाषेत समजून घ्या',
  heroSubtitle:
    'शासकीय परिपत्रक, शिष्यवृत्ती नोटीस, वीज बिल किंवा नागरी सूचना अपलोड करा आणि अंतिम तारीख, पात्रता व कागदपत्रांची यादी लगेच मिळवा.',
  dropzoneTitle: 'कागदपत्राचा फोटो किंवा PDF येथे टाका',
  dropzoneHint: 'JPG, PNG, WebP किंवा PDF (जास्तीत जास्त 10 MB)',
  browseFiles: 'फाइल निवडा',
  takePhoto: 'फोटो काढा',
  sampleSectionTitle: 'किंवा नमुना कागदपत्र वापरून पहा',
  sampleBadge: 'नमुना कागदपत्र',
  sampleHint: 'स्थानिकरीत्या तयार केलेली PNG प्रतिमा, जी थेट लाईव्ह सर्व्हरवरून तपासली जाते',
  explainButton: 'कागदपत्र समजावून सांगा',
  reanalyzeButton: (lang) => `${lang} मध्ये पुन्हा तपासा`,
  removeFile: 'फाइल काढा',
  pdfBadge: 'PDF कागदपत्र',
  loadingSteps: [
    'कागदपत्राची मांडणी वाचली जात आहे...',
    'तारखा आणि नियम तपासले जात आहेत...',
    'सोप्या मराठीत मार्गदर्शिका तयार होत आहे...',
  ],
  loadingSubtitle: 'यासाठी साधारण ६ ते १२ सेकंद लागतात.',
  urgencyLabels: {
    urgent: 'तातडीची कार्यवाही',
    upcoming: 'येणारी अंतिम तारीख',
    info: 'माहितीपत्रक',
  },
  deadlineLabel: 'मुख्य अंतिम तारीख',
  noDeadline: 'कोणतीही ठराविक अंतिम तारीख दिलेली नाही',
  amountLabel: 'रक्कम / शुल्क / लाभ',
  noAmount: 'कोणतीही ठराविक रक्कम दिलेली नाही',
  summaryTitle: 'सोप्या भाषेतील सारांश',
  listenAloud: 'ऐका',
  loadingAudio: 'आवाज तयार होत आहे...',
  stopAudio: 'थांबवा',
  speechFallbackNotice: 'डिव्हाइसच्या आवाजात सुरू आहे',
  eligibilityTitle: 'पात्रता तपासणी',
  keyFactsTitle: 'महत्त्वाची माहिती तपासा',
  keyFactsDesc:
    'या नोटीसमध्ये अर्जासाठी वेगळ्या पात्रता अटी दिलेल्या नाहीत. कृपया अंतिम तारीख, रक्कम आणि पुढील पायऱ्या काळजीपूर्वक पहा.',
  yes: 'होय',
  no: 'नाही',
  unsure: 'माहित नाही',
  statusLikelyEligible: 'पात्र असण्याची शक्यता',
  statusNeedsReview: 'तपासणी आवश्यक',
  statusMayNotQualify: 'अपात्र असण्याची शक्यता',
  statusUnanswered: 'वरील प्रश्नांची उत्तरे निवडा',
  eligibilityHint: 'हे केवळ कागदपत्रात छापलेल्या नियमांवर आधारित आहे.',
  checklistTitle: 'आवश्यक कागदपत्रांची यादी',
  checklistReady: (done, total) => `${done} / ${total} तयार`,
  checklistSavedNote: 'प्रगती या डिव्हाइसवर जतन केली जाते',
  checklistEmpty: 'या नोटीसमध्ये वेगळी कागदपत्रे मागितलेली नाहीत.',
  actionPlanTitle: 'पुढील पायऱ्या (टप्प्याटप्प्याने)',
  officialPortalLabel: 'नोटीसमधील अधिकृत पोर्टल उघडा',
  warningsTitle: 'दंड, शुल्क आणि काळजीच्या सूचना',
  qaTitle: 'अधिक प्रश्न विचारा',
  qaSubtitle: 'उत्तरे केवळ अपलोड केलेल्या कागदपत्रावरून दिली जातील.',
  qaPlaceholder: 'अंतिम तारीख, कागदपत्रे किंवा नियमांबद्दल विचारा...',
  qaSend: 'विचारा',
  qaThinking: 'कागदपत्र तपासत आहे...',
  qaSuggestions: ['अंतिम तारीख चुकली तर काय होईल?', 'डिजिटल कॉपी किंवा प्रिंटआउट चालेल का?'],
  copyWhatsApp: 'WhatsApp साठी कॉपी करा',
  copiedWhatsApp: 'कॉपी झाले!',
  printChecklist: 'प्रिंट / यादी जतन करा',
  analyzeAnother: 'दुसरे कागदपत्र पहा',
  unreadableTitle: 'हे कागदपत्र स्पष्टपणे वाचता आले नाही',
  tryAgain: 'दुसरे कागदपत्र निवडा',
  cameraModalTitle: 'कागदपत्राचा फोटो काढा',
  cameraCapture: 'फोटो घ्या',
  cameraCancel: 'रद्द करा',
  cameraFallbackError: 'येथे कॅमेरा प्रीव्ह्यू उपलब्ध नाही. कृपया फोन कॅमेरा किंवा फाइल निवडा.',
  cameraSwitch: 'कॅमेरा बदला',
  footerDisclaimer:
    'कागदपत्रे केवळ तात्काळ विश्लेषणासाठी वापरली जातात आणि सर्व्हरवर कधीही साठवली जात नाहीत. अंतिम माहिती नेहमी अधिकृत पोर्टलवर किंवा मूळ नोटीसवर तपासा.',
  fileTypeError: 'कृपया फक्त JPG, PNG, WebP इमेज किंवा PDF फाइल अपलोड करा.',
  fileSizeError: 'ही फाइल 10 MB पेक्षा मोठी आहे. कृपया लहान फोटो किंवा PDF निवडा.',
  genericAnalyzeError: 'सध्या या कागदपत्राचे विश्लेषण करता आले नाही. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.',
  rateLimitError: 'सध्या खूप विनंत्या सुरू आहेत. कृपया काही सेकंद थांबून पुन्हा प्रयत्न करा.',
  networkError: 'सर्व्हरशी संपर्क तुटला. कृपया इंटरनेट कनेक्शन तपासा.',
  qaError: 'सध्या उत्तर मिळू शकले नाही. कृपया पुन्हा प्रयत्न करा.',
  reanalyzeBannerTitle: (lang) => `ही माहिती ${lang} मध्ये पहा`,
  reanalyzeBannerDesc: 'तुमचे कागदपत्र अजून लोड आहे. सर्व नियम, तारखा आणि यादी नवीन भाषेत मिळवण्यासाठी पुन्हा तपासा.',
  languageChangedHint: 'भाषा',
};

function buildRegionalCopy(lang: LanguageOption): UIStrings {
  return {
    ...EN_STRINGS,
    loadingSteps: [
      'Reading document layout...',
      'Checking dates & rules...',
      `Writing plain ${lang.englishName} guide...`,
    ],
    speechFallbackNotice: `Playing with device voice (${lang.englishName})`,
  };
}

export const UI_COPY: Record<LanguageCode, UIStrings> = INDIAN_LANGUAGES.reduce(
  (acc, lang) => {
    if (lang.code === 'mr') acc.mr = MR_STRINGS;
    else if (lang.code === 'hi') acc.hi = HI_STRINGS;
    else if (lang.code === 'en') acc.en = EN_STRINGS;
    else acc[lang.code] = buildRegionalCopy(lang);
    return acc;
  },
  {} as Record<LanguageCode, UIStrings>
);
