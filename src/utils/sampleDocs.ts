import type { LanguageCode, SampleDocId, SelectedDocument } from '../types';
import { computeDocumentHash } from './kagazLogic';

type LocalizedText = Partial<Record<LanguageCode, string>> & { en: string };

export interface SampleDocMetadata {
  id: SampleDocId;
  fileName: string;
  categoryLabel: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  accentTag: string;
}

export const SAMPLE_DOCUMENTS: SampleDocMetadata[] = [
  {
    id: 'mahadbt-scholarship',
    fileName: 'MahaDBT-PostMatric-Scholarship-Circular.png',
    categoryLabel: {
      en: 'Scholarship',
      hi: 'छात्रवृत्ति',
      mr: 'शिष्यवृत्ती',
    },
    title: {
      en: 'MahaDBT Post-Matric Scholarship Circular',
      hi: 'MahaDBT पोस्ट-मैट्रिक छात्रवृत्ति परिपत्र',
      mr: 'MahaDBT मॅट्रिकोत्तर शिष्यवृत्ती परिपत्रक',
    },
    subtitle: {
      en: 'Income limit, deadline, required certificates & portal note',
      hi: 'आय सीमा, अंतिम तिथि, आवश्यक प्रमाणपत्र व पोर्टल विवरण',
      mr: 'उत्पन्न मर्यादा, अंतिम तारीख, आवश्यक दाखले आणि पोर्टल माहिती',
    },
    accentTag: 'DHE · 2026-27',
  },
  {
    id: 'msedcl-bill',
    fileName: 'MSEDCL-Electricity-Bill-Notice.png',
    categoryLabel: {
      en: 'Utility Bill',
      hi: 'बिजली बिल',
      mr: 'वीज बिल',
    },
    title: {
      en: 'MSEDCL Monthly Electricity Bill Notice',
      hi: 'MSEDCL मासिक बिजली बिल नोटिस',
      mr: 'MSEDCL मासिक वीज बिल नोटीस',
    },
    subtitle: {
      en: 'High usage alert, prompt-payment rebate & late fee cutoff',
      hi: 'अधिक यूनिट, त्वरित भुगतान छूट और विलंब शुल्क तिथि',
      mr: 'वापर युनिट्स, वेळेवर भरण्याची सूट आणि विलंब दंड तारीख',
    },
    accentTag: 'Mahavitaran · Dec 2026',
  },
  {
    id: 'pm-surya-ekyc',
    fileName: 'PM-SuryaGhar-Ration-eKYC-Notice.png',
    categoryLabel: {
      en: 'Civic Notice',
      hi: 'नागरिक सूचना',
      mr: 'नागरी सूचना',
    },
    title: {
      en: 'Ration Card e-KYC & PM Surya Ghar Notice',
      hi: 'राशन कार्ड e-KYC एवं PM सूर्य घर सूचना',
      mr: 'रेशन कार्ड e-KYC आणि PM सूर्य घर सूचना',
    },
    subtitle: {
      en: 'Household eligibility, subsidy slabs, ID proofs & deadline',
      hi: 'पात्रता शर्तें, सब्सिडी राशि, पहचान पत्र और अंतिम तिथि',
      mr: 'कुटुंब पात्रता, अनुदान, ओळखपत्रे आणि अंतिम तारीख',
    },
    accentTag: 'PDS · Solar Subsidy',
  },
];

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawDocumentFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  watermarkTag: string
) {
  // Paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Subtle official border
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, width - 88, height - 88);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  // Footer note
  ctx.fillStyle = '#64748B';
  ctx.font = '500 18px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(watermarkTag, width / 2, height - 74);
  ctx.textAlign = 'left';
}

function drawRule(ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number, color = '#1E293B', width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function renderMahaDbtCircular(ctx: CanvasRenderingContext2D, w: number, h: number) {
  drawDocumentFrame(ctx, w, h, 'ILLUSTRATIVE SAMPLE CIRCULAR FOR DEMO PURPOSES — VERIFY LIVE ON MAHADBT PORTAL');

  // Top Header Band
  ctx.fillStyle = '#14213D';
  ctx.fillRect(58, 58, w - 116, 134);

  ctx.fillStyle = '#FCD34D';
  ctx.font = '700 20px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOVERNMENT OF MAHARASHTRA', w / 2, 100);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 30px Inter, Arial, sans-serif';
  ctx.fillText('Directorate of Higher & Technical Education', w / 2, 140);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 18px Inter, Arial, sans-serif';
  ctx.fillText('Post-Matric Scholarship Cell, Mantralaya Annexe, Mumbai - 400032', w / 2, 172);
  ctx.textAlign = 'left';

  let y = 232;
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 20px Inter, Arial, sans-serif';
  ctx.fillText('Circular No.: DHE/MahaDBT/PM-2026/1148', 90, y);
  ctx.textAlign = 'right';
  ctx.fillText('Date: 10 December 2026', w - 90, y);
  ctx.textAlign = 'left';

  y += 20;
  drawRule(ctx, 90, w - 90, y, '#94A3B8', 1.5);
  y += 40;

  ctx.fillStyle = '#14213D';
  ctx.font = '700 26px Inter, Arial, sans-serif';
  y = wrapText(
    ctx,
    'SUBJECT: Online Applications for Post-Matric Scholarship Scheme (Academic Year 2026–27) — Final Extension Notice',
    90,
    y,
    w - 180,
    34
  );

  y += 14;
  // Highlighted Deadline Box
  ctx.fillStyle = '#FEF2F2';
  ctx.fillRect(90, y, w - 180, 84);
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2;
  ctx.strokeRect(90, y, w - 180, 84);

  ctx.fillStyle = '#991B1B';
  ctx.font = '700 21px Inter, Arial, sans-serif';
  ctx.fillText('LAST DATE TO SUBMIT ONLINE APPLICATION: 31 JANUARY 2027 (11:59 PM)', 116, y + 34);
  ctx.font = '500 18px Inter, Arial, sans-serif';
  ctx.fillText('Benefit: 100% Tuition Fee & Exam Fee Reimbursement + Maintenance Allowance (up to Rs. 1,200/month)', 116, y + 64);

  y += 118;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.fillText('1. Eligibility Conditions (All conditions must be met):', 90, y);
  y += 32;

  ctx.font = '500 19px Inter, Arial, sans-serif';
  ctx.fillStyle = '#1E293B';
  const rules = [
    '• Applicant must be a permanent resident / domicile holder of Maharashtra State.',
    '• Total annual family income from all sources must NOT exceed Rs. 8,00,000 for FY 2025–26.',
    '• Student must be enrolled in a recognized Government, Aided, or Private Unaided post-matric course through CAP round.',
    '• Student must NOT be receiving any other State or Central Government scholarship for the same academic year.',
    '• Minimum 75% college attendance is mandatory for renewal and second installment release.',
  ];
  for (const r of rules) {
    y = wrapText(ctx, r, 108, y, w - 204, 27);
    y += 6;
  }

  y += 14;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.fillText('2. Mandatory Documents to Upload (Clear PDF/JPG, max 256 KB each):', 90, y);
  y += 32;

  ctx.font = '500 19px Inter, Arial, sans-serif';
  ctx.fillStyle = '#1E293B';
  const docs = [
    '1. Valid Family Income Certificate (issued by Tahsildar / Competent Authority for FY 2025–26).',
    '2. Caste Certificate & Caste Validity Certificate (for reserved category applicants, as applicable).',
    '3. Maharashtra Domicile Certificate (issued by Sub-Divisional Magistrate / Tahsildar).',
    '4. Current-Year Bonafide Certificate signed by the College Principal with official seal.',
    '5. Previous Year Marksheet (SSC / HSC / Last Semester) & CAP Allotment Letter.',
    '6. Aadhaar Card linked to an active Bank Account (NPCI / DBT seeding mandatory).',
  ];
  for (const d of docs) {
    y = wrapText(ctx, d, 108, y, w - 204, 27);
    y += 5;
  }

  y += 14;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.fillText('3. Application Procedure & Official Portal:', 90, y);
  y += 32;

  ctx.font = '500 19px Inter, Arial, sans-serif';
  ctx.fillStyle = '#1E293B';
  y = wrapText(
    ctx,
    'Step 1: Register or log in using Aadhaar e-KYC on the official MahaDBT portal: https://mahadbt.maharashtra.gov.in',
    108,
    y,
    w - 204,
    27
  );
  y += 5;
  y = wrapText(
    ctx,
    'Step 2: Complete your profile, upload all scanned certificates, select the matching Post-Matric scheme, and click Submit.',
    108,
    y,
    w - 204,
    27
  );
  y += 5;
  y = wrapText(
    ctx,
    'Step 3: Print the application receipt and submit a hard copy along with originals for verification to your College Clerk within 7 days.',
    108,
    y,
    w - 204,
    27
  );

  y += 20;
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(90, y, w - 180, 118);
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.strokeRect(90, y, w - 180, 118);

  ctx.fillStyle = '#92400E';
  ctx.font = '700 19px Inter, Arial, sans-serif';
  ctx.fillText('IMPORTANT WARNINGS & COMMON REJECTION REASONS:', 114, y + 32);
  ctx.font = '500 18px Inter, Arial, sans-serif';
  wrapText(
    ctx,
    '• Applications with an unseeded Aadhaar bank account cannot receive DBT funds. • Blurry uploads or mismatched student names between Aadhaar and marksheet will be rejected. • No offline or post-deadline applications will be accepted after 31 January 2027.',
    114,
    y + 60,
    w - 228,
    25
  );

  // Signature block positioned cleanly below the amber warning box
  const sigY = Math.max(y + 168, h - 148);
  ctx.fillStyle = '#1E293B';
  ctx.font = '600 19px Inter, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Sd/- Joint Director (Scholarships)', w - 100, sigY);
  ctx.font = '400 17px Inter, Arial, sans-serif';
  ctx.fillText('Helpline: 022-49150800 (Mon–Sat, 10 AM–6 PM)', w - 100, sigY + 26);
  ctx.textAlign = 'left';
}

function renderMsedclBill(ctx: CanvasRenderingContext2D, w: number, h: number) {
  drawDocumentFrame(ctx, w, h, 'ILLUSTRATIVE SAMPLE ELECTRICITY BILL FOR DEMO — VERIFY ON OFFICIAL MAHADISCOM PORTAL');

  ctx.fillStyle = '#0F766E';
  ctx.fillRect(58, 58, w - 116, 134);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 34px Inter, Arial, sans-serif';
  ctx.fillText('MSEDCL — MAHAVITARAN', 90, 114);
  ctx.font = '500 21px Inter, Arial, sans-serif';
  ctx.fillStyle = '#CCFBF1';
  ctx.fillText('Maharashtra State Electricity Distribution Co. Ltd.', 90, 148);
  ctx.fillText('LT Domestic Electricity Bill & High-Consumption Notice', 90, 174);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.fillText('BILLING MONTH: DEC 2026', w - 90, 116);
  ctx.font = '500 19px Inter, Arial, sans-serif';
  ctx.fillText('Bill Date: 12 December 2026', w - 90, 148);
  ctx.textAlign = 'left';

  let y = 236;
  // Consumer details box
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(90, y, w - 180, 160);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(90, y, w - 180, 160);

  ctx.fillStyle = '#334155';
  ctx.font = '700 20px Inter, Arial, sans-serif';
  ctx.fillText('CONSUMER NAME:', 114, y + 38);
  ctx.fillText('CONSUMER NO.:', 114, y + 76);
  ctx.fillText('BILLING UNIT (BU):', 114, y + 114);
  ctx.fillText('METER NO.:', 114, y + 144);

  ctx.fillStyle = '#0F172A';
  ctx.font = '600 21px Inter, Arial, sans-serif';
  ctx.fillText('Shri Rajesh V. Deshmukh', 350, y + 38);
  ctx.fillText('170019284510', 350, y + 76);
  ctx.fillText('4628 — Pune Urban Zone', 350, y + 114);
  ctx.fillText('MH-052-884129 (Tariff: LT-I Residential)', 350, y + 144);

  y += 190;
  // Big Amount Banner
  ctx.fillStyle = '#FEF2F2';
  ctx.fillRect(90, y, w - 180, 146);
  ctx.strokeStyle = '#B91C1C';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(90, y, w - 180, 146);

  ctx.fillStyle = '#7F1D1D';
  ctx.font = '600 20px Inter, Arial, sans-serif';
  ctx.fillText('TOTAL AMOUNT PAYABLE BY DUE DATE', 118, y + 38);
  ctx.font = '700 50px Inter, Arial, sans-serif';
  ctx.fillText('Rs. 4,820.00', 118, y + 98);
  ctx.font = '500 19px Inter, Arial, sans-serif';
  ctx.fillText('If paid on or before 19 Dec 2026 (Prompt Payment Rebate): Rs. 4,772.00 (Save Rs. 48)', 118, y + 130);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#991B1B';
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.fillText('DUE DATE:', w - 118, y + 48);
  ctx.font = '700 30px Inter, Arial, sans-serif';
  ctx.fillText('29 DEC 2026', w - 118, y + 86);
  ctx.font = '500 18px Inter, Arial, sans-serif';
  ctx.fillText('After Due Date: Rs. 4,892.00', w - 118, y + 120);
  ctx.textAlign = 'left';

  y += 186;
  ctx.fillStyle = '#14213D';
  ctx.font = '700 24px Inter, Arial, sans-serif';
  ctx.fillText('Consumption Summary & Charge Breakdown', 90, y);
  y += 20;
  drawRule(ctx, 90, w - 90, y, '#14213D', 2);
  y += 38;

  const rows: [string, string][] = [
    ['Previous Reading (10 Nov 2026)', '14,210 kWh'],
    ['Current Reading (10 Dec 2026)', '14,622 kWh'],
    ['Total Units Consumed', '412 kWh (+38% vs avg)'],
    ['Fixed Charges (Single Phase)', 'Rs. 128.00'],
    ['Energy Charges (Slab 0–100 / 101–300 / 301–500)', 'Rs. 3,410.00'],
    ['Wheeling Charges & Fuel Adjustment (FAC)', 'Rs. 642.00'],
    ['Electricity Duty (16%) & Tax on Sale', 'Rs. 640.00'],
    ['Total Bill Amount (Rounded)', 'Rs. 4,820.00'],
  ];

  rows.forEach(([label, val], idx) => {
    if (idx % 2 === 0) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(90, y - 26, w - 180, 42);
    }
    ctx.fillStyle = idx === rows.length - 1 ? '#14213D' : '#1E293B';
    ctx.font = idx === rows.length - 1 ? '700 22px Inter, Arial, sans-serif' : '500 21px Inter, Arial, sans-serif';
    ctx.fillText(label, 110, y + 2);
    ctx.textAlign = 'right';
    ctx.fillText(val, w - 110, y + 2);
    ctx.textAlign = 'left';
    y += 44;
  });

  y += 22;
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(90, y, w - 180, 148);
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.strokeRect(90, y, w - 180, 148);

  ctx.fillStyle = '#92400E';
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.fillText('LATE FEE & DISCONNECTION NOTICE:', 114, y + 38);
  ctx.font = '500 20px Inter, Arial, sans-serif';
  wrapText(
    ctx,
    '• Delayed Payment Charge (DPC) of 1.5% (Rs. 72.00) applies immediately after 29 December 2026. • Unpaid arrears exceeding 15 days past the due date may attract temporary disconnection under Section 56(1) of the Electricity Act, 2003, plus Rs. 350 reconnection fee.',
    114,
    y + 72,
    w - 228,
    29
  );

  y += 186;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 23px Inter, Arial, sans-serif';
  ctx.fillText('How to Pay or Raise a Meter Dispute:', 90, y);
  y += 36;
  ctx.font = '500 20px Inter, Arial, sans-serif';
  ctx.fillStyle = '#1E293B';
  y = wrapText(
    ctx,
    '• Pay online via UPI / Net Banking / Debit Card at https://wss.mahadiscom.in/wss/wss using Consumer No. 170019284510.',
    106,
    y,
    w - 202,
    29
  );
  y += 8;
  y = wrapText(
    ctx,
    '• If your reading looks too high, submit a meter photo dispute within 7 days of bill date with your Consumer Number & previous paid bill receipt.',
    106,
    y,
    w - 202,
    29
  );
  y += 8;
  wrapText(
    ctx,
    '• Toll-Free Helpline: 1912 / 1800-212-3435 | Keep the digital payment receipt (UTR / Transaction ID) for confirmation.',
    106,
    y,
    w - 202,
    29
  );
}

function renderPmSuryaAndRationNotice(ctx: CanvasRenderingContext2D, w: number, h: number) {
  drawDocumentFrame(ctx, w, h, 'ILLUSTRATIVE SAMPLE CIVIC NOTICE FOR DEMO — CHECK OFFICIAL PORTAL FOR LATEST UPDATES');

  ctx.fillStyle = '#1E3A5F';
  ctx.fillRect(58, 58, w - 116, 146);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.fillText('DISTRICT SUPPLY OFFICE & RENEWABLE ENERGY CELL', w / 2, 108);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 31px Inter, Arial, sans-serif';
  ctx.fillText('Public Notice: Ration Card e-KYC & PM Surya Ghar Rooftop Drive', w / 2, 152);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '500 19px Inter, Arial, sans-serif';
  ctx.fillText('Integrated Household Welfare Verification Circular — Ref: PDS/SOLAR/2026/889', w / 2, 184);
  ctx.textAlign = 'left';

  let y = 248;
  ctx.fillStyle = '#FEF2F2';
  ctx.fillRect(90, y, w - 180, 98);
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2;
  ctx.strokeRect(90, y, w - 180, 98);

  ctx.fillStyle = '#991B1B';
  ctx.font = '700 23px Inter, Arial, sans-serif';
  ctx.fillText('MANDATORY e-KYC DEADLINE: 15 FEBRUARY 2027', 118, y + 40);
  ctx.font = '500 20px Inter, Arial, sans-serif';
  ctx.fillText('PM Surya Ghar Rooftop Solar Subsidy: Up to Rs. 78,000 for 3 kW+ systems (Direct Benefit Transfer)', 118, y + 74);

  y += 134;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 24px Inter, Arial, sans-serif';
  ctx.fillText('1. Who Must Complete Verification & Who Qualifies:', 90, y);
  y += 38;

  ctx.font = '500 21px Inter, Arial, sans-serif';
  ctx.fillStyle = '#1E293B';
  const rules = [
    '• Ration Card e-KYC: Mandatory for ALL listed family members under Antyodaya (AAY) & Priority Household (PHH) ration cards.',
    '• PM Surya Ghar Eligibility: Applicant must own a residential house with a valid domestic electricity connection and a shadow-free roof.',
    '• Subsidy is available ONLY if the household has not previously availed a central rooftop solar subsidy.',
    '• Annual family income certificate is NOT required for PM Surya Ghar, but an active bank account in the applicant’s name is mandatory.',
  ];
  for (const r of rules) {
    y = wrapText(ctx, r, 108, y, w - 204, 30);
    y += 10;
  }

  y += 14;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 24px Inter, Arial, sans-serif';
  ctx.fillText('2. Required Identity Proofs & Documents:', 90, y);
  y += 38;

  ctx.font = '500 21px Inter, Arial, sans-serif';
  ctx.fillStyle = '#1E293B';
  const docs = [
    '1. Original Ration Card (or digital Mera Ration card printout with 12-digit card number).',
    '2. Aadhaar Card of every listed family member for biometric / OTP-based e-KYC.',
    '3. Latest Domestic Electricity Bill (within last 3 months) showing Consumer Number & Sanctioned Load.',
    '4. House Ownership Proof (Property Tax Receipt, Index-II, or 7/12 extract for rural homes).',
    '5. Cancelled Cheque or First Page of Bank Passbook (IFSC clearly visible for Rs. 78,000 DBT subsidy).',
  ];
  for (const d of docs) {
    y = wrapText(ctx, d, 108, y, w - 204, 30);
    y += 9;
  }

  y += 18;
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 24px Inter, Arial, sans-serif';
  ctx.fillText('3. Action Steps to Complete Both Services:', 90, y);
  y += 36;

  ctx.font = '500 21px Inter, Arial, sans-serif';
  ctx.fillStyle = '#1E293B';
  const steps = [
    '1. Visit your assigned Fair Price Shop (Ration Shop) with Aadhaar cards for free biometric e-KYC verification before 15 Feb 2027.',
    '2. For rooftop solar subsidy, register online at https://pmsuryaghar.gov.in using your mobile number and electricity Consumer No.',
    '3. Wait for DISCOM technical feasibility approval BEFORE purchasing panels from an empanelled vendor.',
    '4. After net-meter installation, upload bank details to receive Rs. 30,000 (1 kW), Rs. 60,000 (2 kW), or Rs. 78,000 (3 kW+) subsidy.',
  ];
  for (const s of steps) {
    y = wrapText(ctx, s, 108, y, w - 204, 30);
    y += 8;
  }

  y += 20;
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(90, y, w - 180, 128);
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.strokeRect(90, y, w - 180, 128);

  ctx.fillStyle = '#92400E';
  ctx.font = '700 22px Inter, Arial, sans-serif';
  ctx.fillText('IMPORTANT CAUTIONS:', 114, y + 36);
  ctx.font = '500 19px Inter, Arial, sans-serif';
  wrapText(
    ctx,
    '• Names missing biometric e-KYC by 15 February 2027 may be temporarily suspended from monthly foodgrain entitlement. • Do NOT pay middlemen — Fair Price Shop e-KYC is 100% free. • Solar panels installed via non-empanelled vendors do NOT qualify for subsidy.',
    114,
    y + 68,
    w - 228,
    27
  );
}

export async function generateSampleDocument(id: SampleDocId): Promise<SelectedDocument> {
  const meta = SAMPLE_DOCUMENTS.find((s) => s.id === id) ?? SAMPLE_DOCUMENTS[0];
  const width = 1200;
  const height = 1600;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas to generate sample document.');
  }

  if (id === 'mahadbt-scholarship') {
    renderMahaDbtCircular(ctx, width, height);
  } else if (id === 'msedcl-bill') {
    renderMsedclBill(ctx, width, height);
  } else {
    renderPmSuryaAndRationNotice(ctx, width, height);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to export sample document PNG.'));
      },
      'image/png',
      1.0
    );
  });

  const file = new File([blob], meta.fileName, { type: 'image/png' });
  const previewUrl = URL.createObjectURL(blob);

  return {
    file,
    name: meta.fileName,
    mimeType: 'image/png',
    sizeBytes: file.size,
    previewUrl,
    isSample: true,
    sampleId: id,
    docHash: computeDocumentHash(`sample:${id}`),
  };
}
