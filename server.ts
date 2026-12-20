import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
  parseAnalysisPayload,
  resolveUploadMimeType,
} from './src/utils/kagazLogic.ts';
import { resolveLanguageMeta } from './src/utils/languages.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ANALYSIS_MODEL = 'gemini-helium';
const FALLBACK_ANALYSIS_MODEL = 'gemini-3.5-flash-lite';
const TTS_MODEL = 'gemini-3.8-flash-tts';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function resolveLanguage(raw: unknown): { code: string; name: string; bcp47: string; scriptNote: string } {
  const meta = resolveLanguageMeta(raw);
  return {
    code: meta.code,
    name: meta.englishName,
    bcp47: meta.bcp47,
    scriptNote: meta.scriptNote,
  };
}

// Flat, simple JSON schema without minItems/maxItems/minLength/maxLength constraints
const kagazSchema = {
  type: 'object',
  properties: {
    isValidDocument: {
      type: 'boolean',
      description: 'True if the upload is a legible document, circular, bill, form, or notice; false if blurry, blank, or unrelated photo.',
    },
    unreadableReason: {
      type: ['string', 'null'],
      description: 'If isValidDocument is false, briefly explain why in the target language. Otherwise null.',
    },
    documentTitle: {
      type: 'string',
      description: 'Clear, short title of the document in the target language.',
    },
    documentCategory: {
      type: 'string',
      description: 'Category such as Scholarship, Utility Bill, Civic Notice, Form, Financial, Legal, or Other.',
    },
    issuingAuthority: {
      type: ['string', 'null'],
      description: 'Issuing department, board, utility company, or authority if visibly printed. Otherwise null.',
    },
    urgencyLevel: {
      type: 'string',
      enum: ['urgent', 'upcoming', 'info'],
      description: 'urgent for immediate penalty/imminent cutoff/disconnection/strict deadline; upcoming for future scheduled deadline; info for general circulars.',
    },
    plainSummary: {
      type: 'string',
      description: 'A calm, everyday 3 to 4 sentence explanation of what this document is and what the reader needs to know.',
    },
    keyDeadline: {
      type: ['string', 'null'],
      description: 'Exact deadline date or cutoff printed in the document. Return null if none is stated.',
    },
    amountOrFee: {
      type: ['string', 'null'],
      description: 'Exact payable bill amount, rebate, scholarship benefit, or fee printed in the document. Return null if none is stated.',
    },
    officialPortalUrl: {
      type: ['string', 'null'],
      description: 'Exact official http or https portal URL ONLY if visibly printed in the document. Otherwise null.',
    },
    eligibilityChecks: {
      type: 'array',
      description: '2 to 3 yes/no eligibility questions strictly derived from rules printed in the document. Return an empty array for utility bills or notices without applicant eligibility rules.',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Short yes/no question in the target language.' },
          expectedAnswerForEligible: { type: 'string', enum: ['yes', 'no'] },
          ruleCitation: { type: 'string', description: 'Brief reference to the exact rule printed in the document.' },
        },
        required: ['question', 'expectedAnswerForEligible', 'ruleCitation'],
      },
    },
    requiredDocuments: {
      type: 'array',
      description: 'Every supporting certificate, ID proof, receipt, or form explicitly requested in the document.',
      items: {
        type: 'object',
        properties: {
          item: { type: 'string', description: 'Name of the required document/proof.' },
          note: { type: 'string', description: 'Short plain-language tip strictly based on the notice.' },
        },
        required: ['item', 'note'],
      },
    },
    actionSteps: {
      type: 'array',
      description: '3 to 5 clear ordered action steps from first step to submission or payment.',
      items: { type: 'string' },
    },
    warningsOrPenalties: {
      type: 'array',
      description: 'Late fees, rejection risks, disconnection notices, or cautions explicitly mentioned in the document.',
      items: { type: 'string' },
    },
  },
  required: [
    'isValidDocument',
    'unreadableReason',
    'documentTitle',
    'documentCategory',
    'issuingAuthority',
    'urgencyLevel',
    'plainSummary',
    'keyDeadline',
    'amountOrFee',
    'officialPortalUrl',
    'eligibilityChecks',
    'requiredDocuments',
    'actionSteps',
    'warningsOrPenalties',
  ],
};

function extractInteractionText(interaction: unknown): string {
  if (!interaction || typeof interaction !== 'object') return '';
  const obj = interaction as {
    output_text?: string;
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; text?: string }>;
    }>;
  };
  if (typeof obj.output_text === 'string' && obj.output_text.trim().length > 0) {
    return obj.output_text.trim();
  }
  if (Array.isArray(obj.steps)) {
    const parts: string[] = [];
    for (const step of obj.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const c of step.content) {
          if (c?.type === 'text' && typeof c.text === 'string') {
            parts.push(c.text);
          }
        }
      }
    }
    return parts.join('').trim();
  }
  return '';
}

function classifyGeminiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err as { status?: number; code?: string | number; message?: string };
  const msg = String(raw?.message ?? 'Unknown API error');
  const statusNum = Number(raw?.status ?? raw?.code);

  if (statusNum === 429 || /RESOURCE_EXHAUSTED|quota|rate.?limit/i.test(msg)) {
    return { status: 429, code: 'RATE_LIMIT', message: 'API rate limit or quota reached. Please wait a moment and try again.' };
  }
  if (statusNum === 401 || statusNum === 403 || /PERMISSION_DENIED|API_KEY_INVALID|invalid api key/i.test(msg)) {
    return { status: 503, code: 'API_KEY_ISSUE', message: 'The server Gemini API key is missing or invalid. Please check Settings > Secrets.' };
  }
  if (statusNum === 503 || /high demand|unavailable|overloaded/i.test(msg)) {
    return { status: 503, code: 'SERVICE_BUSY', message: 'The AI service is temporarily busy. Please try again in a moment.' };
  }
  return { status: 500, code: 'INTERNAL_ERROR', message: 'Could not process the document right now. Please try again.' };
}

function isTransientUpstreamError(err: unknown): boolean {
  const raw = err as { status?: number; code?: string | number; message?: string; cause?: { code?: string } };
  const statusNum = Number(raw?.status ?? raw?.code);
  if (statusNum === 500 || statusNum === 502 || statusNum === 503 || statusNum === 504) {
    return true;
  }
  if (statusNum === 400 || statusNum === 401 || statusNum === 403 || statusNum === 429) {
    return false;
  }
  const msg = `${raw?.message ?? ''} ${raw?.code ?? ''} ${raw?.cause?.code ?? ''}`;
  return /ECONNRESET|ETIMEDOUT|EAI_AGAIN|EPIPE|fetch failed|socket hang up|network|timed?\s*out/i.test(msg);
}

async function callWithTransientRetry<T>(
  fn: (model: string) => Promise<T>,
  label: string
): Promise<T> {
  try {
    return await fn(ANALYSIS_MODEL);
  } catch (err) {
    if (!isTransientUpstreamError(err)) {
      throw err;
    }
    const raw = err as { status?: number; code?: string | number; message?: string };
    console.warn(`[${label}] ${ANALYSIS_MODEL} transient error (${raw?.status ?? raw?.code ?? 'unknown'}): ${raw?.message ?? 'falling back'} — retrying with ${FALLBACK_ANALYSIS_MODEL}`);
    return await fn(FALLBACK_ANALYSIS_MODEL);
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const mime = resolveUploadMimeType(file.mimetype, file.originalname);
    if (!ALLOWED_MIME_TYPES.has(mime)) {
      cb(new Error('UNSUPPORTED_MIME_TYPE'));
      return;
    }
    cb(null, true);
  },
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '6mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    model: ANALYSIS_MODEL,
  });
});

app.post(
  '/api/analyze',
  (req: Request, res: Response, next: NextFunction) => {
    upload.single('document')(req, res, (err: unknown) => {
      if (!err) {
        next();
        return;
      }
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({
          success: false,
          code: 'FILE_TOO_LARGE',
          error: 'File exceeds the 10 MB limit.',
        });
        return;
      }
      res.status(400).json({
        success: false,
        code: 'UNSUPPORTED_FILE',
        error: 'Unsupported file type. Upload JPG, PNG, WebP, or PDF.',
      });
    });
  },
  async (req: Request, res: Response) => {
    if (!req.file || !req.file.buffer || req.file.buffer.length === 0) {
      res.status(400).json({
        success: false,
        code: 'MISSING_FILE',
        error: 'No readable document file was uploaded.',
      });
      return;
    }

    const mime = resolveUploadMimeType(req.file.mimetype, req.file.originalname);
    const isPdf = mime === 'application/pdf';
    const isImage = mime.startsWith('image/');

    if (!ALLOWED_MIME_TYPES.has(mime) || (!isPdf && !isImage)) {
      res.status(400).json({
        success: false,
        code: 'UNSUPPORTED_FILE',
        error: 'Unsupported file type. Upload JPG, PNG, WebP, or PDF.',
      });
      return;
    }

    const lang = resolveLanguage(req.body?.language);
    const base64Data = req.file.buffer.toString('base64');

    const multimodalPart = isPdf
      ? {
          type: 'document' as const,
          data: base64Data,
          mime_type: 'application/pdf',
        }
      : {
          type: 'image' as const,
          data: base64Data,
          mime_type: mime,
        };

    const systemInstruction = [
      'You are KagazAI, a strictly grounded Indian civic document assistant.',
      `Target output language: ${lang.name}. ${lang.scriptNote}`,
      'Keep proper nouns (like MahaDBT, MSEDCL, PM Surya Ghar, Aadhaar), exact rupee amounts, reference IDs, consumer numbers, dates, and exact printed URLs accurate.',
      'Strict grounding rules:',
      '1. NEVER invent dates, deadlines, fees, eligibility rules, document requirements, or portal URLs that are not visibly present in the uploaded file.',
      '2. Return null for optional scalar fields (keyDeadline, amountOrFee, issuingAuthority, officialPortalUrl) when missing from the document.',
      '3. For utility bills or general notices with no applicant eligibility criteria, return an empty array for eligibilityChecks.',
      '4. For notices with eligibility rules, write 2 to 3 concise yes/no questions citing the exact rule text.',
      '5. Write plainSummary in 3 to 4 calm, everyday sentences that a first-time reader or parent can understand immediately.',
      '6. Provide 3 to 5 clear ordered actionSteps.',
      '7. Put late fees, penalties, rejection triggers, or common mistakes printed in the document inside warningsOrPenalties.',
      '8. If the image is blank, extremely blurry, unreadable, or clearly not a document/bill/circular/form, set isValidDocument to false and explain why in unreadableReason.',
    ].join('\n');

    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          success: false,
          code: 'API_KEY_ISSUE',
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      const interaction = await callWithTransientRetry(
        (model) =>
          ai.interactions.create({
            model,
            store: false,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: 'low',
            },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: kagazSchema,
            },
            input: [
              multimodalPart,
              {
                type: 'text',
                text: `Carefully read this document and extract the complete grounded action guide in ${lang.name}. Follow the JSON schema strictly.`,
              },
            ],
          }),
        'api/analyze'
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({
          success: false,
          code: 'EMPTY_RESPONSE',
          error: 'Model returned an empty response. Please try again.',
        });
        return;
      }

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        const fenced = rawText.match(/```json\s*([\s\S]*?)\s*```/) || rawText.match(/(\{[\s\S]*\})/);
        if (!fenced) {
          throw new Error('INVALID_JSON_RESPONSE');
        }
        parsedJson = JSON.parse(fenced[1]);
      }

      const data = parseAnalysisPayload(parsedJson);
      if (!data) {
        throw new Error('SCHEMA_MISMATCH');
      }

      res.json({
        success: true,
        language: lang.code,
        data,
      });
    } catch (err) {
      const raw = err as { status?: number; code?: string | number; message?: string };
      console.error(`[api/analyze] failed (${raw?.status ?? raw?.code ?? 'unknown'}): ${raw?.message ?? 'Unknown error'}`);
      const classified = classifyGeminiError(err);
      res.status(classified.status).json({
        success: false,
        code: classified.code,
        error: classified.message,
      });
    }
  }
);

app.post('/api/ask', async (req: Request, res: Response) => {
  const { question, language, documentSummaryJson, documentBase64, documentMimeType } = req.body ?? {};

  if (typeof question !== 'string' || !question.trim()) {
    res.status(400).json({
      success: false,
      error: 'Question is required.',
    });
    return;
  }

  const trimmedQuestion = question.trim().slice(0, 600);
  const lang = resolveLanguage(language);

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      success: false,
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
    return;
  }

  const inputParts: Array<
    | { type: 'text'; text: string }
    | { type: 'image'; data: string; mime_type: string }
    | { type: 'document'; data: string; mime_type: string }
  > = [];

  // Attach original document inline if provided and under 4 MB decoded size
  if (
    typeof documentBase64 === 'string' &&
    typeof documentMimeType === 'string' &&
    documentBase64.length > 0 &&
    documentBase64.length < 5_400_000
  ) {
    const cleanMime = documentMimeType.toLowerCase().trim();
    if (cleanMime === 'application/pdf') {
      inputParts.push({
        type: 'document',
        data: documentBase64,
        mime_type: 'application/pdf',
      });
    } else if (ALLOWED_MIME_TYPES.has(cleanMime) && cleanMime.startsWith('image/')) {
      inputParts.push({
        type: 'image',
        data: documentBase64,
        mime_type: cleanMime,
      });
    }
  }

  const summaryContext =
    typeof documentSummaryJson === 'string'
      ? documentSummaryJson.slice(0, 12000)
      : JSON.stringify(documentSummaryJson ?? {}).slice(0, 12000);

  inputParts.push({
    type: 'text',
    text: `Document structured summary:\n${summaryContext}\n\nUser question: ${trimmedQuestion}`,
  });

  const systemInstruction = [
    'You are KagazAI answering a citizen follow-up question about one specific uploaded document.',
    `Reply in ${lang.name}. ${lang.scriptNote}`,
    'Answer strictly using facts visible in the uploaded document or provided structured summary.',
    'Keep the answer clear and concise: 2 to 4 plain-language sentences.',
    'If the document does NOT contain the answer, explicitly say that this detail is not mentioned in the uploaded document.',
    'Never guess fees, URLs, grace periods, or acceptance policies.',
  ].join('\n');

  try {
    const interaction = await callWithTransientRetry(
      (model) =>
        ai.interactions.create({
          model,
          store: false,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: 'low',
          },
          input: inputParts,
        }),
      'api/ask'
    );

    const answer = extractInteractionText(interaction);
    if (!answer) {
      res.status(502).json({
        success: false,
        error: 'Could not generate an answer. Please try again.',
      });
      return;
    }

    res.json({
      success: true,
      language: lang.code,
      answer,
    });
  } catch (err) {
    const raw = err as { status?: number; code?: string | number; message?: string };
    console.error(`[api/ask] failed (${raw?.status ?? raw?.code ?? 'unknown'}): ${raw?.message ?? 'Unknown error'}`);
    const classified = classifyGeminiError(err);
    res.status(classified.status).json({
      success: false,
      error: classified.message,
    });
  }
});

app.post('/api/tts', async (req: Request, res: Response) => {
  const { text, language } = req.body ?? {};
  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Text is required for speech synthesis.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({ error: 'TTS service unavailable.' });
    return;
  }

  const lang = resolveLanguage(language);
  const cleanedText = text.replace(/\s+/g, ' ').trim().slice(0, 900);

  try {
    const interaction = await ttsAi.interactions.create({
      model: TTS_MODEL,
      store: false,
      response_format: { type: 'audio' },
      input: [
        {
          type: 'text',
          text: cleanedText,
          annotations: [
            {
              type: 'speech_metadata',
              style: `Calm, clear, reassuring public service reader speaking natural ${lang.name}`,
            },
          ],
        },
      ],
      generation_config: {
        speech_config: [
          {
            language: lang.bcp47,
            voice: 'Kore',
          },
        ],
      },
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      res.status(503).json({ error: 'TTS audio output missing.' });
      return;
    }

    res.json({
      audioBase64: audioData,
      mimeType: interaction.output_audio?.mime_type || 'audio/wav',
    });
  } catch (err) {
    const raw = err as { status?: number; code?: string | number; message?: string };
    console.warn(`[api/tts] failed (${raw?.status ?? raw?.code ?? 'unknown'}): ${raw?.message ?? 'TTS unavailable'}`);
    res.status(503).json({ error: 'TTS service unavailable.' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || (isProd ? 8080 : 3000);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`KagazAI server listening on http://0.0.0.0:${port} (${isProd ? 'production' : 'development'})`);
  });

  // Keep alive longer than typical reverse-proxy idle timeouts (e.g. Cloud Run / GFE)
  // to avoid intermittent ECONNRESET / "Failed to fetch" drops during uploads.
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  server.requestTimeout = 120_000;
}

startServer().catch((err) => {
  console.error('Failed to start KagazAI server:', err);
  process.exit(1);
});
