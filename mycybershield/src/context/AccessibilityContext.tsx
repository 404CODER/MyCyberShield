import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Contrast, Globe, RotateCcw, SlidersHorizontal, Square, Volume2, X } from 'lucide-react';
import {
  LANGUAGE_META,
  TRANSLATIONS,
  type FontSizeScale,
  type SupportedLanguage,
  type UiDictionary,
} from '../data/translations';

const A11Y_PREFS_STORAGE_KEY = 'cybershield_a11y_prefs_v1';

interface AccessibilityPrefs {
  language: SupportedLanguage;
  fontSize: FontSizeScale;
  highContrast: boolean;
}

const DEFAULT_PREFS: AccessibilityPrefs = {
  language: 'en',
  fontSize: 'normal',
  highContrast: false,
};

function loadInitialPrefs(): AccessibilityPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(A11Y_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<AccessibilityPrefs>;
    const language: SupportedLanguage =
      parsed.language === 'kn' || parsed.language === 'hi' || parsed.language === 'en'
        ? parsed.language
        : 'en';
    const fontSize: FontSizeScale =
      parsed.fontSize === 'large' || parsed.fontSize === 'xlarge' || parsed.fontSize === 'normal'
        ? parsed.fontSize
        : 'normal';
    const highContrast = parsed.highContrast === true;
    return { language, fontSize, highContrast };
  } catch {
    return DEFAULT_PREFS;
  }
}

function pickVoiceForLanguage(lang: SupportedLanguage): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const target = LANGUAGE_META[lang].speechLang.toLowerCase();
  const base = lang.toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === target) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(`${base}-`)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(base)) ||
    null
  );
}

interface AccessibilityContextValue {
  language: SupportedLanguage;
  fontSize: FontSizeScale;
  highContrast: boolean;
  t: UiDictionary;
  setLanguage: (lang: SupportedLanguage) => void;
  setFontSize: (size: FontSizeScale) => void;
  setHighContrast: (enabled: boolean) => void;
  resetPreferences: () => void;
  speechSupported: boolean;
  isSpeaking: boolean;
  activeSpeechKey: string | null;
  speak: (text: string, key?: string) => void;
  stopSpeaking: () => void;
  readMainContent: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(loadInitialPrefs);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSpeechKey, setActiveSpeechKey] = useState<string | null>(null);
  const speechIdRef = useRef(0);

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  // Sync HTML attributes for fonts, scaling, contrast, and screen readers
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', prefs.language);
    root.setAttribute('data-font-size', prefs.fontSize);
    root.setAttribute('data-high-contrast', prefs.highContrast ? 'true' : 'false');
    try {
      window.localStorage.setItem(A11Y_PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota issues
    }
  }, [prefs]);

  const stopSpeaking = useCallback(() => {
    speechIdRef.current += 1;
    if (speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel quirks
      }
    }
    setIsSpeaking(false);
    setActiveSpeechKey(null);
  }, [speechSupported]);

  // Cancel speech on unmount
  useEffect(() => {
    return () => {
      if (speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
    };
  }, [speechSupported]);

  const speak = useCallback(
    (rawText: string, key = 'custom') => {
      if (!speechSupported) return;
      const cleaned = rawText.replace(/\s+/g, ' ').trim();
      if (!cleaned) return;

      // Toggle off if the same block is already speaking
      if (isSpeaking && activeSpeechKey === key) {
        stopSpeaking();
        return;
      }

      stopSpeaking();
      const myRunId = speechIdRef.current;

      // Chunk moderately so browsers do not silently truncate long articles
      const chunks = cleaned.match(/[^.!?\n]+[.!?\n]*/g) || [cleaned];
      const merged: string[] = [];
      let buffer = '';
      for (const piece of chunks) {
        if ((buffer + piece).length > 260 && buffer) {
          merged.push(buffer.trim());
          buffer = piece;
        } else {
          buffer += piece;
        }
      }
      if (buffer.trim()) merged.push(buffer.trim());

      const voice = pickVoiceForLanguage(prefs.language);
      const targetLang = LANGUAGE_META[prefs.language].speechLang;

      setIsSpeaking(true);
      setActiveSpeechKey(key);

      let index = 0;
      const speakNext = () => {
        if (speechIdRef.current !== myRunId) return;
        if (index >= merged.length) {
          setIsSpeaking(false);
          setActiveSpeechKey(null);
          return;
        }
        const utterance = new SpeechSynthesisUtterance(merged[index]);
        utterance.lang = voice?.lang || targetLang;
        if (voice) utterance.voice = voice;
        utterance.rate = prefs.language === 'en' ? 0.96 : 0.92;
        utterance.onend = () => {
          index += 1;
          speakNext();
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          setActiveSpeechKey(null);
        };
        try {
          window.speechSynthesis.speak(utterance);
        } catch {
          setIsSpeaking(false);
          setActiveSpeechKey(null);
        }
      };

      speakNext();
    },
    [speechSupported, isSpeaking, activeSpeechKey, stopSpeaking, prefs.language]
  );

  const readMainContent = useCallback(() => {
    if (!speechSupported) return;
    if (isSpeaking && activeSpeechKey === 'page') {
      stopSpeaking();
      return;
    }
    const mainEl = document.getElementById('main-content');
    if (!mainEl) return;
    const nodes = mainEl.querySelectorAll('h1, h2, h3, p, li');
    const snippets: string[] = [];
    const seen = new Set<string>();
    nodes.forEach((node) => {
      if (node.closest('[aria-hidden="true"]')) return;
      const txt = (node.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt.length < 3 || seen.has(txt)) return;
      seen.add(txt);
      snippets.push(txt);
    });
    const combined = snippets.slice(0, 30).join('. ');
    if (combined) speak(combined, 'page');
  }, [speechSupported, isSpeaking, activeSpeechKey, stopSpeaking, speak]);

  const setLanguage = useCallback(
    (language: SupportedLanguage) => {
      stopSpeaking();
      setPrefs((prev) => ({ ...prev, language }));
    },
    [stopSpeaking]
  );

  const setFontSize = useCallback((fontSize: FontSizeScale) => {
    setPrefs((prev) => ({ ...prev, fontSize }));
  }, []);

  const setHighContrast = useCallback((highContrast: boolean) => {
    setPrefs((prev) => ({ ...prev, highContrast }));
  }, []);

  const resetPreferences = useCallback(() => {
    stopSpeaking();
    setPrefs(DEFAULT_PREFS);
  }, [stopSpeaking]);

  const t = useMemo(() => TRANSLATIONS[prefs.language], [prefs.language]);

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      language: prefs.language,
      fontSize: prefs.fontSize,
      highContrast: prefs.highContrast,
      t,
      setLanguage,
      setFontSize,
      setHighContrast,
      resetPreferences,
      speechSupported,
      isSpeaking,
      activeSpeechKey,
      speak,
      stopSpeaking,
      readMainContent,
    }),
    [
      prefs.language,
      prefs.fontSize,
      prefs.highContrast,
      t,
      setLanguage,
      setFontSize,
      setHighContrast,
      resetPreferences,
      speechSupported,
      isSpeaking,
      activeSpeechKey,
      speak,
      stopSpeaking,
      readMainContent,
    ]
  );

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used inside AccessibilityProvider');
  }
  return ctx;
}

export function ReadAloudButton({
  text,
  speechKey = 'section',
  compact = false,
  className = '',
}: {
  text: string;
  speechKey?: string;
  compact?: boolean;
  className?: string;
}) {
  const { speechSupported, isSpeaking, activeSpeechKey, speak, t } = useAccessibility();
  if (!speechSupported) return null;

  const speakingThis = isSpeaking && activeSpeechKey === speechKey;

  return (
    <button
      type="button"
      onClick={() => speak(text, speechKey)}
      aria-label={speakingThis ? t.a11y.stopReading : t.a11y.readAloudShort}
      aria-pressed={speakingThis}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
        speakingThis
          ? 'border-[#B58A62] bg-[#B58A62]/20 text-[var(--cs-bronze-deep)]'
          : 'border-[var(--cs-border-strong)] bg-transparent text-[var(--cs-ink)] hover:bg-[var(--cs-surface)]'
      } ${className}`}
    >
      {speakingThis ? (
        <Square className="h-3.5 w-3.5 fill-current shrink-0" aria-hidden="true" />
      ) : (
        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {!compact && <span>{speakingThis ? t.a11y.stopShort : t.a11y.readAloudShort}</span>}
    </button>
  );
}

export function AccessibilityToolbar() {
  const {
    language,
    fontSize,
    highContrast,
    t,
    setLanguage,
    setFontSize,
    setHighContrast,
    resetPreferences,
    speechSupported,
    isSpeaking,
    activeSpeechKey,
    readMainContent,
    stopSpeaking,
  } = useAccessibility();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open]);

  const readingPage = isSpeaking && activeSpeechKey === 'page';
  const fontOptions: Array<{ id: FontSizeScale; label: string; sample: string }> = [
    { id: 'normal', label: t.a11y.fontNormal, sample: 'A' },
    { id: 'large', label: t.a11y.fontLarge, sample: 'A+' },
    { id: 'xlarge', label: t.a11y.fontXLarge, sample: 'A++' },
  ];

  return (
    <div ref={containerRef} className="relative flex items-center gap-2 shrink-0">
      {/* Compact Language Switcher */}
      <div className="relative hidden sm:flex items-center">
        <Globe
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--cs-muted)]"
          aria-hidden="true"
        />
        <select
          aria-label={t.a11y.languageLabel}
          value={language}
          onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
          className="h-8 cursor-pointer appearance-none rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] pl-7 pr-6 text-xs font-medium text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)] whitespace-nowrap shrink-0"
        >
          {(['en', 'kn', 'hi'] as SupportedLanguage[]).map((code) => (
            <option key={code} value={code} className="bg-[var(--cs-paper)] text-[var(--cs-ink)]">
              {LANGUAGE_META[code].nativeLabel}
            </option>
          ))}
        </select>
      </div>

      {/* Quick Read Aloud Toggle */}
      {speechSupported && (
        <button
          type="button"
          onClick={() => (isSpeaking ? stopSpeaking() : readMainContent())}
          aria-label={isSpeaking ? t.a11y.stopReading : t.a11y.readPage}
          aria-pressed={readingPage}
          className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            isSpeaking
              ? 'border-[#B58A62] bg-[#B58A62]/20 text-[var(--cs-bronze-deep)]'
              : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:bg-[var(--cs-surface)]'
          }`}
        >
          {isSpeaking ? (
            <Square className="h-3.5 w-3.5 fill-current shrink-0" aria-hidden="true" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[var(--cs-muted)] shrink-0" aria-hidden="true" />
          )}
          <span className="hidden md:inline">
            {isSpeaking ? t.a11y.stopShort : t.a11y.readAloudShort}
          </span>
        </button>
      )}

      {/* Accessibility Preferences Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t.a11y.buttonLabel}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] px-2.5 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--cs-muted)] shrink-0" aria-hidden="true" />
        <span className="hidden xl:inline">{t.a11y.buttonLabel}</span>
      </button>

      {/* Dialog Popover */}
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={t.a11y.dialogTitle}
          className="absolute right-0 top-10 z-50 w-[min(22rem,calc(100vw-1.5rem))] rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] p-5 shadow-lg space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
            <div className="flex items-center gap-2 min-w-0">
              <SlidersHorizontal className="h-4 w-4 text-[var(--cs-bronze-deep)] shrink-0" aria-hidden="true" />
              <h2 className="font-display text-sm font-semibold text-[var(--cs-ink)] truncate">
                {t.a11y.dialogTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.a11y.close}
              className="rounded-md p-1 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)] shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Language Selection */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--cs-muted)]">{t.a11y.languageLabel}</p>
            <div className="grid grid-cols-3 gap-2">
              {(['en', 'kn', 'hi'] as SupportedLanguage[]).map((code) => {
                const selected = language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLanguage(code)}
                    aria-pressed={selected}
                    className={`flex items-center justify-center gap-1 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-[#171A19] bg-[#171A19] text-[#F4F0E8]'
                        : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)]'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                    <span>{LANGUAGE_META[code].nativeLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Size Controls */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--cs-muted)]">{t.a11y.fontSizeLabel}</p>
            <div className="grid grid-cols-3 gap-2">
              {fontOptions.map((opt) => {
                const selected = fontSize === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFontSize(opt.id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-center justify-center rounded-md border px-2 py-2 transition-colors ${
                      selected
                        ? 'border-[#171A19] bg-[#171A19] text-[#F4F0E8]'
                        : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)]'
                    }`}
                  >
                    <span className="font-display text-sm font-semibold">{opt.sample}</span>
                    <span className="text-[11px] opacity-85">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* High Contrast Toggle */}
          <div className="flex items-start justify-between gap-3 rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5">
                <Contrast className="h-3.5 w-3.5 text-[var(--cs-bronze-deep)] shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-[var(--cs-ink)]">{t.a11y.highContrastLabel}</span>
              </div>
              <p className="text-[11px] leading-relaxed text-[var(--cs-muted)]">
                {t.a11y.highContrastDesc}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={highContrast}
              aria-label={t.a11y.highContrastLabel}
              onClick={() => setHighContrast(!highContrast)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                highContrast
                  ? 'border-[#171A19] bg-[#171A19]'
                  : 'border-[var(--cs-border-strong)] bg-[var(--cs-paper)]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full transition-transform ${
                  highContrast ? 'translate-x-6 bg-[#A9C9A3]' : 'translate-x-1 bg-[#777C76]'
                }`}
              />
            </button>
          </div>

          {/* Read Aloud */}
          {speechSupported ? (
            <button
              type="button"
              onClick={() => (isSpeaking ? stopSpeaking() : readMainContent())}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                isSpeaking
                  ? 'border-[#B58A62] bg-[#B58A62]/20 text-[var(--cs-bronze-deep)]'
                  : 'border-[var(--cs-border-strong)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-ink)]'
              }`}
            >
              {isSpeaking ? (
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isSpeaking ? t.a11y.stopReading : t.a11y.readPage}
            </button>
          ) : (
            <p className="text-[11px] text-[var(--cs-muted)]">{t.a11y.speechUnsupported}</p>
          )}

          {/* Reset Defaults */}
          <div className="flex justify-end border-t border-[var(--cs-border)] pt-2.5">
            <button
              type="button"
              onClick={resetPreferences}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.a11y.resetDefaults}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
