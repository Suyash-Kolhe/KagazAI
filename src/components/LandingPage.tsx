import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CheckSquare,
  FileCheck2,
  FileText,
  Landmark,
  Lock,
  MessageSquareText,
  Plus,
  Printer,
  ShieldCheck,
  Volume2,
  Zap,
} from 'lucide-react';
import type { LanguageCode, SampleDocId } from '../types';
import { INDIAN_LANGUAGES } from '../utils/languages';

const BG_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4';

interface StatConfig {
  glyph: string;
  target: number;
  suffix: string;
  decimals: number;
  label: string;
  delay: string;
}

const STATS: StatConfig[] = [
  { glyph: '<', target: 10, suffix: 's', decimals: 0, label: 'Typical Read Time', delay: '0.5s' },
  { glyph: '%', target: 23, suffix: ' Langs', decimals: 0, label: 'All Indian Languages', delay: '0.58s' },
  { glyph: '*', target: 100, suffix: '%', decimals: 0, label: 'Stateless Privacy', delay: '0.66s' },
  { glyph: '#', target: 10, suffix: 'MB', decimals: 0, label: 'PDF & Photo Limit', delay: '0.74s' },
];

type NavKey = 'home' | 'how-it-works' | 'capabilities' | 'faq' | 'privacy';

interface LandingPageProps {
  onOpenWorkspace: (sampleId?: SampleDocId, preferredLang?: LanguageCode) => void;
}

const NAV_ITEMS: { key: NavKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'how-it-works', label: 'How It Works' },
  { key: 'capabilities', label: 'Features' },
  { key: 'faq', label: 'FAQ' },
  { key: 'privacy', label: 'Privacy' },
];

const HOW_IT_WORKS_STEPS = [
  {
    index: '01',
    title: 'Upload, Snap, or Pick a Sample',
    description:
      'Drop a JPG, PNG, WebP photo, or PDF circular up to 10 MB, snap a page directly with your phone camera, or try one of three ready-made sample notices generated locally.',
    detail: 'Supports mobile rear camera & desktop webcam capture',
  },
  {
    index: '02',
    title: 'Grounded Rule & Date Extraction',
    description:
      'KagazAI reads the document layout, deadlines, fees, penalties, and official portal URLs without inventing missing facts. Blurry or unreadable pages are flagged immediately.',
    detail: 'Every rule citation traces strictly back to the uploaded page',
  },
  {
    index: '03',
    title: 'Act Clearly in Your Language',
    description:
      'Get a calm guide in any of India’s 22 Scheduled Languages or English, with an interactive eligibility check, persistent document checklist, Listen Aloud playback, follow-up Q&A, and one-tap sharing.',
    detail: 'Switch between all 23 Indian languages anytime in one tap',
  },
];

const CAPABILITIES = [
  {
    icon: Landmark,
    title: 'Scholarship Circulars',
    description:
      'Breaks down income limits, attendance conditions, renewal cutoffs, MahaDBT uploads, and common rejection triggers.',
  },
  {
    icon: Zap,
    title: 'Electricity & Utility Bills',
    description:
      'Highlights exact payable amounts, units consumed, prompt-payment rebates, due dates, and late-payment penalties.',
  },
  {
    icon: ShieldCheck,
    title: 'Ration & Civic Notices',
    description:
      'Clarifies e-KYC deadlines, household eligibility rules, subsidy tiers, and required identity or residence proofs.',
  },
  {
    icon: Volume2,
    title: 'Listen Aloud (23 Languages)',
    description:
      'Reads the plain-language summary aloud so parents, elders, and busy families can listen in their preferred Indian language without straining over fine print.',
  },
  {
    icon: CheckSquare,
    title: 'Interactive Checklist & Eligibility',
    description:
      'Answer document-based yes/no checks to see likely status and tick off proofs with progress saved automatically on your device.',
  },
  {
    icon: MessageSquareText,
    title: 'Follow-Up Q&A & Sharing',
    description:
      'Ask follow-up questions strictly grounded in the notice, copy a clean summary for WhatsApp, or print a crisp checklist.',
  },
];

const SAMPLE_PREVIEWS: { id: SampleDocId; tag: string; title: string; summary: string }[] = [
  {
    id: 'mahadbt-scholarship',
    tag: 'Scholarship',
    title: 'MahaDBT Post-Matric Circular',
    summary: 'Rs. 8 lakh income limit, 31 Jan deadline, 6 required certificates & DBT seeding alert.',
  },
  {
    id: 'msedcl-bill',
    tag: 'Utility Bill',
    title: 'MSEDCL Electricity Bill Notice',
    summary: '412 kWh breakdown, Rs. 48 prompt-payment rebate date, DPC late fee & disconnection note.',
  },
  {
    id: 'pm-surya-ekyc',
    tag: 'Civic Notice',
    title: 'Ration e-KYC & PM Surya Ghar',
    summary: 'Household verification deadline, up to Rs. 78,000 solar subsidy & free Fair Price Shop note.',
  },
];

const FAQS: { question: string; answer: string }[] = [
  {
    question: 'Can I understand a dense English circular in my regional Indian language?',
    answer:
      'Yes. KagazAI supports all 22 Eighth Schedule languages of India plus English—including Hindi, Marathi, Bengali, Telugu, Tamil, Gujarati, Urdu, Kannada, Odia, Malayalam, Punjabi, Assamese, Maithili, Santali, Kashmiri, Nepali, Konkani, Sindhi, Dogri, Manipuri, Bodo, and Sanskrit—with one-tap re-analysis and Listen Aloud playback.',
  },
  {
    question: 'What if a bill photo or scanned PDF is blurry, sideways, or incomplete?',
    answer:
      'KagazAI reads strictly what is visibly printed on the page. If a scan is too blurry to verify reliably, it flags the issue immediately instead of guessing, and any date, fee, or portal link not printed in the document is honestly marked as not stated.',
  },
  {
    question: 'Does it highlight hidden late fees, rebates, and strict cutoffs?',
    answer:
      'Yes. For electricity and utility bills, it pulls out exact payable amounts, units consumed, prompt-payment rebate dates, delayed-payment charges, and disconnection warnings. For scholarship circulars, it surfaces application deadlines, renewal cutoffs, and common rejection triggers like Aadhaar/DBT seeding.',
  },
  {
    question: 'How does it help with ration card e-KYC and welfare scheme eligibility?',
    answer:
      'Instead of leaving you to interpret layered conditions, KagazAI turns document rules into simple yes/no eligibility checks and builds a proof checklist (such as income, caste, domicile, bonafide, or Aadhaar records) whose progress is saved locally in your browser.',
  },
  {
    question: 'Can I share the explanation with family or bring a checklist to an office?',
    answer:
      'Yes. Copy a clean WhatsApp-ready brief in one tap to share with parents or classmates, or open the print view for a crisp checklist before visiting a college office, Fair Price Shop, or Maha E-Seva Kendra.',
  },
  {
    question: 'Are my uploaded Aadhaar, ration cards, or utility bills stored anywhere?',
    answer:
      'No. Documents are read strictly in memory for immediate extraction and are never stored on the server. Your ticked checklist progress stays only on your own device. Always double-check final submissions and dates on the official portal or original notice.',
  },
];

export function LandingPage({ onOpenWorkspace }: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavKey>('home');
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [statValues, setStatValues] = useState<string[]>(() =>
    STATS.map((s) => `${s.target.toFixed(s.decimals)}${s.suffix}`)
  );

  const statsRef = useRef<HTMLElement | null>(null);
  const hasCountedRef = useRef(false);

  // Transition hero header into compact frosted glass once scrolled past the top fold
  useEffect(() => {
    const updateScrollState = () => {
      const threshold = Math.max(120, Math.min(240, window.innerHeight * 0.2));
      const y = window.scrollY;
      setIsHeaderScrolled(y > threshold);

      if (y < 240) {
        setActiveNav('home');
        return;
      }
      if (window.innerHeight + y >= document.documentElement.scrollHeight - 80) {
        setActiveNav('privacy');
        return;
      }
      const sections: NavKey[] = ['privacy', 'faq', 'capabilities', 'how-it-works'];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 220) {
          setActiveNav(id);
          return;
        }
      }
      setActiveNav('home');
    };
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  // Close mobile menu on Escape or resize > 720px
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 720) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  // EaseOutCubic count-up triggered once via IntersectionObserver threshold 0.25
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setStatValues(STATS.map((s) => `${s.target.toFixed(s.decimals)}${s.suffix}`));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (!visible || hasCountedRef.current) return;
        hasCountedRef.current = true;
        observer.disconnect();

        setStatValues(STATS.map((s) => `${(0).toFixed(s.decimals)}${s.suffix}`));

        STATS.forEach((stat, i) => {
          const duration = 1500 + i * 80;
          const delay = 480 + i * 90;

          window.setTimeout(() => {
            const start = performance.now();
            const tick = (now: number) => {
              const progress = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - progress, 3);
              const current = stat.target * eased;
              setStatValues((prev) => {
                const next = [...prev];
                next[i] = `${current.toFixed(stat.decimals)}${stat.suffix}`;
                return next;
              });
              if (progress < 1) {
                requestAnimationFrame(tick);
              } else {
                setStatValues((prev) => {
                  const next = [...prev];
                  next[i] = `${stat.target.toFixed(stat.decimals)}${stat.suffix}`;
                  return next;
                });
              }
            };
            requestAnimationFrame(tick);
          }, delay);
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (key: NavKey) => {
    setActiveNav(key);
    setMenuOpen(false);
    if (key === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(key);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="landing-root text-white">
      {/* Persistent full-viewport background video across the entire landing page */}
      <div className="landing-fixed-bg" aria-hidden="true">
        <video className="bg-video" autoPlay muted loop playsInline>
          <source src={BG_VIDEO_URL} type="video/mp4" />
        </video>
      </div>

      {/* Top Full-Bleed Hero Viewport */}
      <section className="hero-shell" aria-label="KagazAI Introduction">
        <div className="hero-page">
          {/* 1) Header */}
          <header
            className={`hero-header ${isHeaderScrolled ? 'is-scrolled' : ''}`}
            data-scrolled={isHeaderScrolled ? 'true' : 'false'}
          >
            <button
              type="button"
              className="hero-logo-btn"
              aria-label="KagazAI Home"
              onClick={() => handleNavClick('home')}
            >
              <span className="hero-logo-mark">
                <FileCheck2 className="h-full w-full" strokeWidth={2.2} />
              </span>
              <span className="hero-logo-name">KagazAI</span>
            </button>

            <nav className="hero-nav-pill" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.key)}
                  className={`hero-nav-link ${activeNav === item.key ? 'is-active' : ''}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              className="hero-signin-btn"
              onClick={() => onOpenWorkspace()}
            >
              Open App
            </button>

            <button
              type="button"
              className={`hero-burger ${menuOpen ? 'is-open' : ''}`}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="hero-mobile-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className="hero-burger-bar" />
              <span className="hero-burger-bar" />
              <span className="hero-burger-bar" />
            </button>
          </header>

          {/* Mobile navigation overlay sheet */}
          {menuOpen && (
            <div
              id="hero-mobile-menu"
              className="hero-mobile-overlay"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              onClick={(e) => {
                if (e.target === e.currentTarget) setMenuOpen(false);
              }}
            >
              <div className="hero-mobile-sheet">
                {NAV_ITEMS.map((item, idx) => (
                  <button
                    key={item.key}
                    type="button"
                    style={{ animationDelay: `${60 + idx * 45}ms` }}
                    onClick={() => handleNavClick(item.key)}
                    className={`hero-mobile-link ${activeNav === item.key ? 'is-active' : ''}`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  style={{ animationDelay: '260ms' }}
                  className="hero-mobile-cta"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenWorkspace();
                  }}
                >
                  Open App
                </button>
              </div>
            </div>
          )}

          {/* 2) Hero center */}
          <div className="hero-center">
            <div className="trust-row hero-anim" style={{ ['--d' as string]: '0.05s' }}>
              <div className="trust-avatars" aria-hidden="true">
                <span className="trust-avatar">
                  <span className="trust-avatar-inner">
                    <i className="fa-solid fa-graduation-cap" />
                  </span>
                </span>
                <span className="trust-avatar">
                  <span className="trust-avatar-inner">
                    <i className="fa-solid fa-bolt" />
                  </span>
                </span>
                <span className="trust-avatar">
                  <span className="trust-avatar-inner">
                    <i className="fa-solid fa-file-shield" />
                  </span>
                </span>
              </div>
              <span className="trust-pill">22 Scheduled Languages + English</span>
            </div>

            <h1 className="hero-headline">
              <span className="hero-headline-line">Every Notice</span>
              <span className="hero-headline-line">Plainly Explained</span>
            </h1>

            <p className="hero-subhead hero-anim" style={{ ['--d' as string]: '0.28s' }}>
              Turn dense Indian government circulars, scholarship notices, and utility bills into clear action guides across all 23 Indian languages.
            </p>

            <button
              type="button"
              className="hero-cta-btn"
              style={{ ['--d' as string]: '0.4s' }}
              onClick={() => onOpenWorkspace()}
            >
              <span>Open Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* 3) Stats footer */}
          <footer className="hero-stats" ref={statsRef} aria-label="Platform highlights">
            {STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className="hero-stat-item hero-anim"
                style={{ ['--d' as string]: stat.delay }}
              >
                <span className="hero-stat-glyph" aria-hidden="true">
                  {stat.glyph}
                </span>
                <span className="hero-stat-value">{statValues[idx]}</span>
                <span className="hero-stat-label">{stat.label}</span>
              </div>
            ))}
          </footer>
        </div>
      </section>

      {/* Scrollable Landing Details */}
      <main className="relative z-10 mx-auto w-full max-w-6xl space-y-8 px-5 py-12 sm:space-y-12 sm:px-8 sm:py-20">
        {/* Band 2: What KagazAI Does */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="scroll-mt-24 rounded-3xl border border-white/12 bg-black/52 p-6 backdrop-blur-md sm:p-10 lg:p-12"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wide text-[#bdbdbd]">
                What KagazAI Does
              </p>
              <h2
                id="about-heading"
                className="landing-display mt-3 text-3xl leading-[1.1] text-white sm:text-5xl"
              >
                Official paperwork shouldn&apos;t require guesswork.
              </h2>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <p className="text-base leading-relaxed text-[#e5e5e5] sm:text-lg">
                Students and families across India regularly receive multi-page English circulars, scholarship extensions, electricity bill warnings, and ration card notices filled with legal terms, hidden late fees, and strict cutoffs.
              </p>
              <p className="text-base leading-relaxed text-[#c9c9c9]">
                KagazAI turns any uploaded document photo or PDF into a calm, grounded action guide across <strong className="font-medium text-white">all 22 Scheduled Languages of India plus English</strong> — pulling only facts visibly printed on the page so you never miss a rebate, document, or deadline.
              </p>

              <div className="grid grid-cols-1 gap-6 border-t border-white/12 pt-8 sm:grid-cols-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <ArrowLeftRight className="h-4 w-4 text-[#d4d4d4]" />
                    <span>23 Indian Languages</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#c2c2c2]">
                    From Hindi, Marathi, Bengali &amp; Tamil to Santali, Urdu, Kashmiri &amp; Bodo with native script fonts.
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <BookOpenCheck className="h-4 w-4 text-[#d4d4d4]" />
                    <span>Strictly Grounded</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#c2c2c2]">
                    Never invents dates, fees, or URLs. Missing details are honestly marked as not stated.
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Printer className="h-4 w-4 text-[#d4d4d4]" />
                    <span>Ready to Share &amp; Print</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#c2c2c2]">
                    Copy a WhatsApp brief for family or print a clean checklist before visiting any office.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Clickable 23-Language Showcase Strip */}
          <div className="mt-10 border-t border-white/12 pt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#bdbdbd]">
                Supported Languages (22 Eighth Schedule + English)
              </p>
              <p className="text-xs text-[#a3a3a3]">Tap any language to open the workspace</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {INDIAN_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onOpenWorkspace(undefined, lang.code)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/6 px-3 py-1.5 text-xs text-white/95 transition-colors hover:border-white/45 hover:bg-white hover:text-black"
                >
                  <span dir={lang.isRtl ? 'rtl' : 'ltr'} className="lang-devanagari font-semibold">
                    {lang.label}
                  </span>
                  <span className="text-[11px] opacity-70">{lang.englishName}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Band 3: How It Works */}
        <section
          id="how-it-works"
          aria-labelledby="how-heading"
          className="scroll-mt-24 rounded-3xl border border-white/12 bg-black/52 p-6 backdrop-blur-md sm:p-10 lg:p-12"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#bdbdbd]">How It Works</p>
            <h2
              id="how-heading"
              className="landing-display mt-3 text-3xl leading-[1.1] text-white sm:text-5xl"
            >
              From dense page to clear plan in three steps
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-white/12 pt-10 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div key={step.index} className="flex flex-col">
                <span className="landing-display text-3xl text-white sm:text-4xl">
                  {step.index}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#d0d0d0]">
                  {step.description}
                </p>
                <p className="mt-auto pt-5 text-xs font-medium text-[#a3a3a3]">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Band 4: Capabilities / What You Can Understand */}
        <section
          id="capabilities"
          aria-labelledby="capabilities-heading"
          className="scroll-mt-24 rounded-3xl border border-white/12 bg-black/52 p-6 backdrop-blur-md sm:p-10 lg:p-12"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#bdbdbd]">Features</p>
              <h2
                id="capabilities-heading"
                className="landing-display mt-3 text-3xl leading-[1.1] text-white sm:text-5xl"
              >
                Built for everyday civic documents
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenWorkspace()}
              className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-white/30 bg-black/30 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-white hover:text-black whitespace-nowrap sm:self-auto"
            >
              <span>Launch Workspace</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 border-t border-white/12 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border-b border-white/12 py-7 sm:pr-8"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/8 text-white">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#cfcfcf]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Band 5: Try Sample Documents Directly */}
        <section
          aria-labelledby="samples-preview-heading"
          className="py-6 sm:py-8"
        >
          <div className="max-w-2xl px-1">
            <p className="text-xs font-medium tracking-wide text-[#d4d4d4]">Live Examples</p>
            <h2
              id="samples-preview-heading"
              className="landing-display mt-3 text-3xl leading-[1.1] text-white sm:text-4xl"
            >
              Test with an illustrative sample notice
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d4d4d4] sm:text-base">
              No file handy? Jump straight into the workspace with a crisp sample PNG circular generated locally and analyzed live.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {SAMPLE_PREVIEWS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onOpenWorkspace(sample.id)}
                className="group flex h-full flex-col items-start rounded-2xl border border-white/15 bg-black/55 p-6 text-left backdrop-blur-md transition-colors hover:border-white/40 hover:bg-black/70"
              >
                <div className="flex w-full items-center justify-between gap-2 text-xs text-[#bdbdbd]">
                  <span>{sample.tag}</span>
                  <ArrowUpRight className="h-4 w-4 text-white/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">{sample.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#dcdcdc]">{sample.summary}</p>
                <span className="mt-auto pt-5 text-xs font-medium text-white/90 group-hover:text-white">
                  Open in workspace →
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Band 6: Frequently Asked Questions */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="scroll-mt-24 rounded-3xl border border-white/12 bg-black/52 p-6 backdrop-blur-md sm:p-10 lg:p-12"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wide text-[#bdbdbd]">
                Frequently Asked Questions
              </p>
              <h2
                id="faq-heading"
                className="landing-display mt-3 text-3xl leading-[1.1] text-white sm:text-5xl"
              >
                Common questions about civic notices
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#cfcfcf] sm:text-base">
                Straight answers on reading scholarships, utility bills, ration card e-KYC circulars, and keeping family documents private.
              </p>
            </div>

            <div className="divide-y divide-white/12 border-t border-white/12 lg:col-span-7 lg:border-t-0">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                const panelId = `faq-panel-${idx}`;
                const triggerId = `faq-trigger-${idx}`;
                return (
                  <div key={item.question} className="first:pt-0">
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqIndex((prev) => (prev === idx ? null : idx))}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-white transition-colors hover:text-white/85"
                    >
                      <span>{item.question}</span>
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/8 text-white transition-transform duration-200 ${
                          isOpen ? 'rotate-45 border-white/50 bg-white/15' : ''
                        }`}
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={`overflow-hidden transition-all duration-200 ease-out ${
                        isOpen ? 'max-h-[32rem] pb-5 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <p className="pr-10 text-sm leading-relaxed text-[#d0d0d0] sm:text-[15px]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Band 7: Privacy & Final Call to Action */}
        <section
          id="privacy"
          aria-labelledby="privacy-heading"
          className="scroll-mt-24 pt-2 pb-6"
        >
          <div className="rounded-3xl border border-white/15 bg-black/58 p-8 backdrop-blur-md sm:p-14">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#e0e0e0]">
                  <Lock className="h-4 w-4" />
                  <span>Stateless Processing · Zero Server Storage</span>
                </div>
                <h2
                  id="privacy-heading"
                  className="landing-display mt-4 text-3xl leading-[1.1] text-white sm:text-5xl"
                >
                  Private by design. Ready when you are.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#d4d4d4] sm:text-base">
                  Uploaded photos and PDFs are read strictly in memory for immediate extraction and never stored on the server. Your checklist progress stays locally on your own browser.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace()}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-black shadow-[0_0_24px_rgba(255,255,255,0.25)] transition-transform hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <FileText className="h-4 w-4" />
                  <span>Open KagazAI Workspace</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('mahadbt-scholarship')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/30 bg-black/35 px-6 py-2.5 text-sm font-medium text-[#f0f0f0] transition-colors hover:border-white/60 hover:text-white whitespace-nowrap"
                >
                  <span>Try Scholarship Sample</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Dark Landing Footer */}
      <footer className="relative z-10 border-t border-white/12 bg-black/55 px-5 py-10 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black">
              <FileCheck2 className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span className="text-sm font-semibold text-white">KagazAI</span>
            <span className="text-xs text-[#a3a3a3]">· Vernacular Document &amp; Scheme Navigator</span>
          </div>

          <p className="text-xs text-[#a3a3a3]">
            Always double-check final details on the official portal or original notice.
          </p>
        </div>
      </footer>
    </div>
  );
}
