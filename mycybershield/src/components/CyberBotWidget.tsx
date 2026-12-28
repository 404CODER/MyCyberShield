import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  ExternalLink,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CyberBotApiResponse,
  CyberBotMessage,
  RouteId,
} from '../types/cybershield';
import {
  CYBERBOT_LIMITS,
  isSafeHttpUrl,
  validateCyberBotInput,
} from '../utils/security';

export const CYBERBOT_SUGGESTED_QUESTIONS = [
  'I received a suspicious bank SMS. What should I do?',
  'Someone called claiming to be a police officer. What should I do?',
  'How can I identify a fake APK?',
  'I accidentally clicked a suspicious link. What now?',
] as const;

const WELCOME_MESSAGE: CyberBotMessage = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi! I'm **CyberBot**, your friendly cybersecurity awareness assistant.\n\nAsk me about phishing SMS or emails, digital arrest scam calls, suspicious APKs, online banking safety, or what to do after clicking a risky link. Please note: I provide general educational guidance — not official legal or law-enforcement services — and I will never ask for OTPs, PINs, or passwords.",
  timestamp: Date.now(),
};

interface CyberBotWidgetProps {
  onNavigate: (route: RouteId) => void;
}

function renderInlineTokens(text: string, keyPrefix: string): React.ReactNode[] {
  // Tokenizes **bold**, `code`, and https:// links safely without dangerouslySetInnerHTML
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)>,]+)/g;
  const parts = text.split(pattern);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-[var(--cs-ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded bg-[var(--cs-surface)] px-1 py-0.5 font-mono text-[11px] text-[var(--cs-ink)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\//i.test(part)) {
      const cleanedUrl = part.replace(/[.,;:]+$/, '');
      const trailing = part.slice(cleanedUrl.length);
      if (isSafeHttpUrl(cleanedUrl)) {
        return (
          <React.Fragment key={key}>
            <a
              href={cleanedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#B58A62] underline-offset-2 text-[var(--cs-bronze-deep)] hover:opacity-80 break-all"
            >
              {cleanedUrl}
            </a>
            {trailing}
          </React.Fragment>
        );
      }
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function FormattedChatText({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const flushList = (keyIdx: number) => {
    if (listItems.length === 0 || !listType) return;
    const Tag = listType;
    blocks.push(
      <Tag
        key={`list-${keyIdx}`}
        className={`space-y-1 pl-4 text-xs leading-relaxed ${
          listType === 'ol' ? 'list-decimal' : 'list-disc'
        } marker:text-[#B58A62]`}
      >
        {listItems.map((item, i) => (
          <li key={i}>{renderInlineTokens(item, `li-${keyIdx}-${i}`)}</li>
        ))}
      </Tag>
    );
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    const bulletMatch = /^[-*•]\s+(.*)$/.exec(line);
    const numMatch = /^\d+\.\s+(.*)$/.exec(line);

    if (bulletMatch) {
      if (listType && listType !== 'ul') flushList(idx);
      listType = 'ul';
      listItems.push(bulletMatch[1]);
      return;
    }
    if (numMatch) {
      if (listType && listType !== 'ol') flushList(idx);
      listType = 'ol';
      listItems.push(numMatch[1]);
      return;
    }

    flushList(idx);
    if (!line) return;
    blocks.push(
      <p key={`p-${idx}`} className="text-xs leading-relaxed">
        {renderInlineTokens(line, `p-${idx}`)}
      </p>
    );
  });

  flushList(lines.length);
  return <div className="space-y-2">{blocks}</div>;
}

export function CyberBotWidget({ onNavigate }: CyberBotWidgetProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<CyberBotMessage[]>([WELCOME_MESSAGE]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, []);

  const hasUserMessages = messages.some((m) => m.role === 'user');

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [open, messages.length, isLoading]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  const sendMessage = useCallback(
    async (rawText: string, appendUserMessage: boolean = true) => {
      if (isLoading) return;
      const check = validateCyberBotInput(rawText);
      if (!check.valid) {
        setErrorMsg(check.error || 'Please enter a valid question.');
        return;
      }

      setErrorMsg(null);
      setLastFailedPrompt(null);

      const userMsg: CyberBotMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: check.cleaned,
        timestamp: Date.now(),
      };

      const nextHistory = appendUserMessage ? [...messages, userMsg] : messages;
      if (appendUserMessage) {
        setMessages(nextHistory);
        setDraft('');
      }
      setIsLoading(true);

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 20_000);
      abortRef.current = controller;

      try {
        const apiMessages = nextHistory
          .filter((m) => m.id !== 'welcome')
          .slice(-CYBERBOT_LIMITS.HISTORY_MAX_TURNS)
          .map((m) => ({ role: m.role, text: m.text }));

        const res = await fetch('/api/cyberbot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ messages: apiMessages }),
        });

        const data = (await res.json().catch(() => ({}))) as Partial<CyberBotApiResponse> & {
          error?: string;
        };

        if (abortRef.current !== controller) return;

        if (!res.ok || !data.reply) {
          throw new Error(data.error || 'Unable to get a response from CyberBot right now.');
        }

        const assistantMsg: CyberBotMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          timestamp: Date.now(),
          emergencyGuidance: Boolean(data.emergencyGuidance),
          sensitiveDataWarning: Boolean(data.sensitiveDataWarning),
          redactedPersonalInfo: Boolean(data.redactedPersonalInfo),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          if (abortRef.current === controller) {
            setErrorMsg('CyberBot took too long to respond. Please retry your question.');
            setLastFailedPrompt(check.cleaned);
          }
          return;
        }
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to reach CyberBot. Please check your connection and retry.';
        setErrorMsg(msg);
        setLastFailedPrompt(check.cleaned);
      } finally {
        window.clearTimeout(timeoutId);
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [isLoading, messages]
  );

  const handleClear = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsLoading(false);
    setMessages([{ ...WELCOME_MESSAGE, timestamp: Date.now() }]);
    setDraft('');
    setErrorMsg(null);
    setLastFailedPrompt(null);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(draft, true);
  };

  return (
    <>
      {/* Chat Window */}
      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="CyberBot cybersecurity assistant"
          className="fixed inset-3 z-50 flex flex-col overflow-hidden rounded-lg border border-[var(--cs-border-strong)] bg-[var(--cs-paper)] shadow-2xl sm:inset-auto sm:bottom-20 sm:right-5 sm:h-[580px] sm:max-h-[calc(100vh-6.5rem)] sm:w-[400px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--cs-sidebar-border)] bg-[#171A19] px-4 py-3.5 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#A9C9A3]/15 border border-[#A9C9A3]/30 text-[#A9C9A3] shrink-0">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate font-display text-sm font-semibold text-[#F4F0E8]">
                  CyberBot
                </h2>
                <p className="truncate font-mono text-[10px] tracking-wide text-[#A9C9A3]">
                  AWARENESS ASSISTANT
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleClear}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="rounded-md p-1.5 text-[#9A9F98] transition-colors hover:bg-white/10 hover:text-[#F4F0E8]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close CyberBot"
                aria-label="Close CyberBot"
                className="rounded-md p-1.5 text-[#9A9F98] transition-colors hover:bg-white/10 hover:text-[#F4F0E8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Safety reminder strip */}
          <div className="flex items-center gap-2 border-b border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-[11px] text-[var(--cs-muted)] shrink-0">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
            <span>Educational guidance only · Never share OTPs, PINs, or passwords.</span>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto p-4 bg-[var(--cs-bg)]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-md px-3.5 py-2.5 ${
                      isUser
                        ? 'bg-[#171A19] text-xs leading-relaxed text-[#F4F0E8]'
                        : 'border border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)]'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    ) : (
                      <FormattedChatText text={msg.text} />
                    )}
                  </div>

                  {!isUser && msg.sensitiveDataWarning && (
                    <div className="flex max-w-[92%] items-start gap-2 rounded-md border border-[#B58A62]/45 bg-[var(--cs-bronze-soft)] px-3 py-2 text-[11px] text-[var(--cs-bronze-deep)]">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        Sensitive details (like an OTP, PIN, password, or card pattern) were hidden before sending. Never share them anywhere online.
                      </span>
                    </div>
                  )}

                  {!isUser && msg.emergencyGuidance && (
                    <div className="w-full max-w-[92%] space-y-2 rounded-md border border-[#8B332E]/35 bg-[var(--cs-danger-soft)] p-3 text-[11px] text-[var(--cs-ink)]">
                      <div className="flex items-center gap-1.5 font-semibold text-[var(--cs-danger)]">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Official Financial Fraud Help (India)</span>
                      </div>
                      <p className="leading-relaxed text-[var(--cs-muted)]">
                        If money was lost or an unauthorized transaction occurred, call your bank and dial 1930 immediately.
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <a
                          href="tel:1930"
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#8B332E] px-2.5 py-1.5 font-semibold text-[#F4F0E8] hover:opacity-90 whitespace-nowrap shrink-0"
                        >
                          <PhoneCall className="h-3 w-3" aria-hidden="true" />
                          Call 1930
                        </a>
                        <a
                          href="https://cybercrime.gov.in/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-[var(--cs-border-strong)] bg-[var(--cs-paper)] px-2.5 py-1.5 font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                        >
                          cybercrime.gov.in
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            onNavigate('reporting');
                          }}
                          className="rounded-md border border-[var(--cs-border-strong)] bg-[var(--cs-paper)] px-2.5 py-1.5 font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                        >
                          Report Guide
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Suggested Questions when chat is fresh */}
            {!hasUserMessages && !isLoading && (
              <div className="space-y-2 pt-1">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--cs-muted)]">
                  <Sparkles className="h-3 w-3 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                  Suggested questions
                </p>
                <div className="flex flex-col gap-1.5">
                  {CYBERBOT_SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q, true)}
                      className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] px-3 py-2 text-left text-xs text-[var(--cs-ink)] transition-colors hover:border-[#B58A62] hover:bg-[var(--cs-surface)]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Typing indicator */}
            {isLoading && (
              <div
                className="flex items-start gap-2"
                role="status"
                aria-label="CyberBot is typing"
              >
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] px-4 py-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B58A62] animate-pulse" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A9C9A3] animate-pulse" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#777C76] animate-pulse" />
                </div>
              </div>
            )}

            {/* Error state */}
            {errorMsg && (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-md border border-[#8B332E]/35 bg-[var(--cs-danger-soft)] p-3 text-xs text-[var(--cs-danger)]"
              >
                <p>{errorMsg}</p>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => void sendMessage(lastFailedPrompt, false)}
                    className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[#8B332E]/40 bg-[var(--cs-paper)] px-2.5 py-1 text-[11px] font-medium text-[var(--cs-ink)]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Retry
                  </button>
                )}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[var(--cs-border)] bg-[var(--cs-paper)] p-3 shrink-0"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="cyberbot-input" className="sr-only">
                Ask CyberBot a cybersecurity question
              </label>
              <input
                ref={inputRef}
                id="cyberbot-input"
                type="text"
                maxLength={CYBERBOT_LIMITS.MESSAGE_MAX}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={isLoading}
                placeholder="Ask about scams, links, APKs, or safety..."
                className="cs-input min-w-0 flex-1 px-3 py-2 text-xs disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || !draft.trim()}
                aria-label="Send message to CyberBot"
                className="cs-btn-primary h-9 w-9 shrink-0 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            {draft.length > CYBERBOT_LIMITS.MESSAGE_MAX - 150 && (
              <p className="mt-1 text-right font-mono text-[10px] text-[var(--cs-muted)] tabular-nums">
                {draft.length}/{CYBERBOT_LIMITS.MESSAGE_MAX}
              </p>
            )}
          </form>
        </section>
      )}

      {/* Floating Bottom-Right Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close CyberBot assistant' : 'Open CyberBot cybersecurity assistant'}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-md border border-[#2C312E] bg-[#171A19] px-4 py-2.5 text-xs font-medium text-[#F4F0E8] shadow-md transition-colors hover:bg-[#252A27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B58A62]"
      >
        {open ? (
          <X className="h-4 w-4 shrink-0 text-[#A9C9A3]" aria-hidden="true" />
        ) : (
          <Bot className="h-4 w-4 shrink-0 text-[#A9C9A3]" aria-hidden="true" />
        )}
        <span className="hidden sm:inline whitespace-nowrap">
          {open ? 'Close Assistant' : 'Ask CyberBot'}
        </span>
      </button>
    </>
  );
}
