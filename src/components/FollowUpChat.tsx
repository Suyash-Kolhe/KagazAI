import { useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquare, Send } from 'lucide-react';
import type { ChatMessage, KagazAnalysis, LanguageCode, SelectedDocument } from '../types';
import type { UIStrings } from '../utils/i18n';
import { optimizeImageForUpload } from '../utils/imageOptimize';

interface FollowUpChatProps {
  language: LanguageCode;
  copy: UIStrings;
  analysis: KagazAnalysis;
  selectedDoc: SelectedDocument;
}

async function blobToBase64(blob: Blob): Promise<string | null> {
  // Attach inline only when under 4 MB decoded size
  if (blob.size > 4 * 1024 * 1024) return null;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : null);
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

export function FollowUpChat({
  language,
  copy,
  analysis,
  selectedDoc,
}: FollowUpChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Reset conversation and cancel in-flight questions when document changes
  useEffect(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setMessages([]);
    setInput('');
    setIsAsking(false);
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
  }, [selectedDoc.docHash]);

  const sendQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isAsking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsAsking(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 45_000);

    try {
      const optimized = await optimizeImageForUpload(
        selectedDoc.file,
        selectedDoc.mimeType,
        selectedDoc.name
      );
      const documentBase64 = await blobToBase64(optimized.blob);

      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          question,
          language,
          documentSummaryJson: analysis,
          documentBase64: documentBase64 ?? undefined,
          documentMimeType: documentBase64 ? optimized.mimeType : undefined,
        }),
      });

      let payload: { success?: boolean; answer?: string; error?: string } = {};
      try {
        payload = await response.json();
      } catch {
        // Non-JSON gateway response
      }

      if (!response.ok || !payload.success || !payload.answer) {
        throw new Error(payload?.error || copy.qaError);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: String(payload.answer),
          timestamp: Date.now(),
        },
      ]);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError' && abortRef.current !== controller) {
        return;
      }
      const message =
        err instanceof Error && err.message && !(err instanceof DOMException) && err.message !== 'Failed to fetch'
          ? err.message
          : copy.qaError;
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: message,
          timestamp: Date.now(),
          error: true,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsAsking(false);
    }
  };

  return (
    <section
      aria-labelledby="followup-qa-heading"
      className="rounded-2xl border border-[#E6E2D8] bg-white p-5 shadow-[0_1px_3px_rgba(20,33,61,0.04)] sm:p-6 no-print"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F1EA] text-[#14213D]">
          <MessageSquare className="h-5 w-5" />
        </div>
        <div>
          <h3 id="followup-qa-heading" className="text-base font-semibold text-[#14213D]">
            {copy.qaTitle}
          </h3>
          <p className="mt-0.5 text-xs text-[#646D7E] sm:text-sm">{copy.qaSubtitle}</p>
        </div>
      </div>

      {messages.length === 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {copy.qaSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => sendQuestion(suggestion)}
              disabled={isAsking}
              className="min-h-[40px] rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3.5 py-2 text-left text-xs font-medium text-[#14213D] transition-colors hover:border-[#14213D]/40 hover:bg-[#F4F1EA] sm:text-sm"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {messages.length > 0 && (
        <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1" aria-live="polite">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#14213D] text-white'
                    : msg.error
                      ? 'border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                      : 'border border-[#E6E2D8] bg-[#FAF8F4] text-[#14213D]'
                } ${language !== 'en' ? 'devanagari-prose' : ''}`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isAsking && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 rounded-2xl border border-[#E6E2D8] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#646D7E]">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{copy.qaThinking}</span>
              </div>
            </div>
          )}
        </div>
      )}

      <form
        className="mt-4 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
      >
        <label htmlFor="kagaz-qa-input" className="sr-only">
          {copy.qaPlaceholder}
        </label>
        <input
          id="kagaz-qa-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={copy.qaPlaceholder}
          disabled={isAsking}
          className="min-h-[46px] flex-1 rounded-xl border border-[#D4CEC0] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#14213D] placeholder:text-[#646D7E] focus:border-[#14213D] focus:bg-white focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isAsking || !input.trim()}
          className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#14213D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E3157] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          {isAsking ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">{copy.qaSend}</span>
        </button>
      </form>
    </section>
  );
}
