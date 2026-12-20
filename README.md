# KagazAI — Vernacular Document & Scheme Navigator

KagazAI turns dense Indian government circulars, scholarship notices, electricity and utility bills, and civic forms into plain-language, grounded action guides across **all 22 Eighth Schedule languages of India plus English (23 languages total)**.

Every uploaded document is processed strictly in memory—no documents or personal records are persisted on the server.

---

## Features

- **Multi-Format Upload & Camera Capture:** Drag and drop or select `JPG`, `PNG`, `WebP`, or `PDF` files up to **10 MB**, or capture a page directly with a mobile rear camera or desktop webcam. Oversized images are automatically downscaled and compressed client-side before upload.
- **Built-in Sample Circulars:** Try the live workflow immediately with three locally generated PNG sample documents:
  - *MahaDBT Post-Matric Scholarship Circular*
  - *MSEDCL Monthly Electricity Bill Notice*
  - *Ration Card e-KYC & PM Surya Ghar Subsidy Notice*
- **Grounded Extraction (No Hallucinated Facts):** Pulls only details visibly printed on the page—title, category, issuing authority, urgency level, exact deadlines, fees/benefits, official `http`/`https` portal URLs, ordered action steps, and late-fee or rejection warnings. Blurry or unreadable files are flagged immediately, and missing optional fields are marked as not stated.
- **23 Indian Languages + Listen Aloud:** Switch between all 22 Scheduled Languages and English from a searchable picker with native script rendering (including RTL support for Urdu and Kashmiri). Play back the plain-language summary aloud via server-side text-to-speech.
- **Interactive Eligibility Check:** Converts printed scheme rules into simple Yes / No / Unsure checks with rule citations and clear status evaluation.
- **Persistent Document Checklist:** Check off required certificates and proofs with progress saved locally per document hash in `localStorage`, complete with a celebration banner and confetti animation when all items are ready.
- **Follow-Up Document Q&A:** Ask grounded questions scoped to the active document via `/api/ask`, automatically reset whenever the document changes.
- **WhatsApp Brief & Multi-Format Export:** Copy a formatted summary for WhatsApp in one tap, print a clean checklist, or export as **PDF** (`.pdf`), **PNG** (`.png`), **JPEG** (`.jpg`), **WebP** (`.webp`, with PNG fallback), or **Text** (`.txt`).
- **Light & Dark Workspace Themes:** Toggle workspace appearance with preference persisted in `localStorage`.

---

## Supported Languages (23)

| Language | Native Script | Code | Language | Native Script | Code |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Marathi | मराठी | `mr` | Assamese | অসমীয়া | `as` |
| Hindi | हिंदी | `hi` | Maithili | मैथिली | `mai` |
| English | English | `en` | Santali | ᱥᱟᱱᱛᱟᱲᱤ | `sat` |
| Bengali | বাংলা | `bn` | Kashmiri | کٲشُر | `ks` |
| Telugu | తెలుగు | `te` | Nepali | नेपाली | `ne` |
| Tamil | தமிழ் | `ta` | Konkani | कोंकणी | `kok` |
| Gujarati | ગુજરાતી | `gu` | Sindhi | सिंधी | `sd` |
| Urdu | اردو | `ur` | Dogri | डोगरी | `doi` |
| Kannada | ಕನ್ನಡ | `kn` | Manipuri (Meitei) | মৈতৈলোন্ | `mni` |
| Odia | ଓଡ଼ିଆ | `or` | Bodo | बड़ो | `brx` |
| Malayalam | മലയാളം | `ml` | Sanskrit | संस्कृतम् | `sa` |
| Punjabi | ਪੰਜਾਬੀ | `pa` | | | |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Backend:** Express 4 on Node.js (`tsx server.ts` in development, `node --import tsx server.ts` in production), Multer (memory storage), CORS, dotenv
- **AI & Speech:** `@google/genai` (`^2.4.0`) Interactions API
  - Primary analysis & Q&A model: `gemini-helium`
  - Transient overload/network fallback model: `gemini-3.5-flash-lite`
  - Text-to-speech model: `gemini-3.8-flash-tts` (`v1beta`)
- **Exports:** `jspdf` + HTML5 Canvas rendering for PDF/PNG/JPEG/WebP/TXT exports

---

## Project Structure

```text
.
├── server.ts                       # Express server, Vite dev middleware, Gemini API routes
├── index.html                      # HTML entry point, fonts, and meta configuration
├── metadata.json                   # App metadata & capabilities
├── vite.config.ts                  # Vite & Tailwind CSS v4 configuration
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Dependencies and npm scripts
├── .env.example                    # Environment variable template
└── src/
    ├── main.tsx                    # React entry point
    ├── App.tsx                     # Root shell, routing, theme state, upload & analysis lifecycle
    ├── index.css                   # Tailwind imports, typography, themes & animations
    ├── types.ts                    # Shared TypeScript interfaces
    ├── components/
    │   ├── LandingPage.tsx         # Marketing hero, features, live examples, FAQ & privacy sections
    │   ├── UploadZone.tsx          # Drag-and-drop uploader & sample document selector
    │   ├── CameraModal.tsx         # Webcam/camera capture modal
    │   ├── LanguageSelector.tsx    # Searchable 23-language picker
    │   ├── AnalysisLoader.tsx      # Upload/analysis loading state
    │   ├── ResultsDashboard.tsx    # Structured summary, eligibility checks, checklist & TTS controls
    │   ├── ChecklistExportMenu.tsx # Multi-format download & print menu
    │   ├── FollowUpChat.tsx        # Grounded follow-up Q&A panel
    │   └── ConfettiShower.tsx      # Checklist completion celebration overlay
    └── utils/
        ├── kagazLogic.ts           # Pure validation, URL sanitizing, eligibility & hash helpers
        ├── kagazLogic.test.ts      # Unit tests (node:test)
        ├── imageOptimize.ts        # Client-side image resizing/compression before upload
        ├── exportChecklist.ts      # PDF, PNG, JPEG, WebP & TXT checklist exporter
        ├── languages.ts            # Shared 23-language metadata (frontend + server)
        ├── i18n.ts                 # UI translations
        └── sampleDocs.ts           # Local PNG generators for built-in sample notices
```

---

## API Endpoints

All Gemini API calls execute strictly on the server so API keys are never exposed to the browser.

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns `{ status: "ok", model }` for health checks |
| `POST` | `/api/analyze` | Accepts `multipart/form-data` (`document`, `language`) up to 10 MB and returns structured JSON guidance |
| `POST` | `/api/ask` | Answers a grounded follow-up question against the active document summary and optional inline document |
| `POST` | `/api/tts` | Converts summary text into speech audio (`audio/wav` or model-provided MIME type) |

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **npm**
- A valid **Gemini API key**

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/Suyash-Kolhe/KagazAI-Vernacular-Document-Scheme-Navigator.git
cd KagazAI-Vernacular-Document-Scheme-Navigator

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Set GEMINI_API_KEY in .env

# 4. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser. In development, Express mounts Vite middleware automatically.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Express + Vite dev server on port `3000` |
| `npm run build` | Build the production frontend into `dist/` |
| `npm start` | Start the production server (`node --import tsx server.ts`) |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run preview` | Preview the built frontend with Vite |
| `npm run clean` | Remove build artifacts (`dist`, `server.js`) |

---

## Environment Variables

Copy `.env.example` to `.env` (never commit `.env`):

```env
# Required for server-side Gemini API calls
GEMINI_API_KEY="your-gemini-api-key"

# Optional hosting URL (used for self-referential links/endpoints)
APP_URL="http://localhost:3000"

# Optional runtime settings
PORT=3000
NODE_ENV=development
```

---

## Testing & Verification

Run type checking, unit tests, and the production build:

```bash
npm run lint
npx tsx --test src/utils/kagazLogic.test.ts
npm run build
```

---

## Production Build & Deployment

```bash
npm run build
NODE_ENV=production PORT=8080 npm start
```

### Deploy to Google Cloud Run

```bash
gcloud run deploy kagaz-ai \
  --source . \
  --region asia-south1 \
  --set-env-vars GEMINI_API_KEY="YOUR_API_KEY",NODE_ENV=production \
  --allow-unauthenticated
```

---

## Privacy & Reliability

- **Stateless Processing:** Uploaded documents are read strictly in memory using Multer memory storage and sent with `store: false`—no documents or user records are persisted on the server.
- **Local-Only Preferences:** Checklist progress, preferred language, and Light/Dark workspace theme remain in browser `localStorage`.
- **Resilient Requests:** Automatic model fallback (`gemini-helium` → `gemini-3.5-flash-lite`) on transient `503`/network errors, client retry on gateway blips, keep-alive/timeout tuning, MIME & empty-file validation, and abort-safe async flows prevent stale responses.
- **Secret Hygiene:** `GEMINI_API_KEY` stays strictly server-side and is never sent to the browser.

---

## Disclaimer

KagazAI provides informational explanations derived directly from uploaded documents. Always verify final deadlines, fee amounts, eligibility criteria, and submission requirements against the original official notice or government portal.
