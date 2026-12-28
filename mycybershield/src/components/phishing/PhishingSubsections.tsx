import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Eye,
  KeyRound,
  Link2,
  Mail,
  MessageSquareWarning,
  Paperclip,
  PhoneCall,
  QrCode,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  ASSETS,
  EMAIL_COMPARISON_DATA,
  PHISHING_KNOWLEDGE_TEST,
  PHISHING_PREVENTION_TIPS,
  PHISHING_TYPES,
  PHISHING_URL_SAMPLES,
} from '../../data/cybershieldData';
import type { PhishingTypeInfo, QuizResultRecord } from '../../types/cybershield';
import { computeQuizScore, inspectUrlSyntax, parseUrlAnatomy } from '../../utils/security';
import {
  AdvisoryBanner,
  GlassCard,
  ProgressBar,
  RiskIndicator,
  SectionHeader,
} from '../CyberUI';

function renderTypeIcon(iconKey: PhishingTypeInfo['iconKey']) {
  switch (iconKey) {
    case 'mail':
      return Mail;
    case 'sms':
      return MessageSquareWarning;
    case 'voice':
      return PhoneCall;
    case 'social':
      return Users;
    case 'qr':
      return QrCode;
    case 'payment':
      return CreditCard;
  }
}

const ACCENT_STYLES: Record<PhishingTypeInfo['accent'], { box: string; text: string; ring: string }> = {
  cyan: { box: 'bg-[var(--cs-bronze-soft)]', text: 'text-[var(--cs-bronze-deep)]', ring: 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]' },
  blue: { box: 'bg-[var(--cs-bronze-soft)]', text: 'text-[var(--cs-bronze-deep)]', ring: 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]' },
  purple: { box: 'bg-[var(--cs-bronze-soft)]', text: 'text-[var(--cs-bronze-deep)]', ring: 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]' },
  emerald: { box: 'bg-[var(--cs-sage-soft)]', text: 'text-[var(--cs-sage-deep)]', ring: 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]' },
};

/* -------------------------------------------------------------------------- */
/* 1. WHAT IS PHISHING?                                                       */
/* -------------------------------------------------------------------------- */
export function WhatIsPhishingSection({ onNext }: { onNext: () => void }) {
  const [activeId, setActiveId] = useState(PHISHING_TYPES[0].id);
  const [imgFailed, setImgFailed] = useState(false);

  const activeType = PHISHING_TYPES.find((t) => t.id === activeId) || PHISHING_TYPES[0];
  const ActiveIcon = renderTypeIcon(activeType.iconKey);
  const activeAccent = ACCENT_STYLES[activeType.accent];

  return (
    <section className="space-y-8">
      <div className="grid items-center gap-6 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] p-6 lg:grid-cols-12 lg:p-8">
        <div className="space-y-4 lg:col-span-6">
          <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">Section 01 · Fundamentals</p>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
            What is Phishing?
          </h2>
          <p className="text-sm leading-relaxed text-[var(--cs-ink)] sm:text-base">
            Phishing is a digital scam where attackers pretend to be someone you trust — like a bank, courier, employer, or government office — to trick you into clicking a harmful link, sharing an OTP or password, or installing a dangerous file.
          </p>
          <div className="grid gap-3 pt-1 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
              <p className="font-mono text-xs text-[var(--cs-bronze-deep)]">01. Lure</p>
              <p className="mt-1 text-xs text-[var(--cs-muted)]">Impersonates a trusted brand or urgent event.</p>
            </div>
            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
              <p className="font-mono text-xs text-[var(--cs-bronze-deep)]">02. Pressure</p>
              <p className="mt-1 text-xs text-[var(--cs-muted)]">Uses fear, deadlines, or big rewards to rush you.</p>
            </div>
            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
              <p className="font-mono text-xs text-[var(--cs-danger)]">03. Trap</p>
              <p className="mt-1 text-xs text-[var(--cs-muted)]">Steals logins, card details, OTPs, or device access.</p>
            </div>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-lg border border-[var(--cs-border)] bg-[var(--cs-bg)] lg:col-span-6">
          {!imgFailed ? (
            <img
              src={ASSETS.phishingVectors}
              alt="3D illustration showing smartphone, email envelope, QR code, voice wave, and locked link icons"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="aspect-video w-full object-cover"
            />
          ) : (
            <div className="flex aspect-video w-full items-center justify-center bg-[var(--cs-surface)]">
              <ShieldAlert className="h-16 w-16 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>

      {/* 6 Interactive Phishing Types */}
      <div className="space-y-4">
        <SectionHeader
          kicker="Common Channels"
          title="Six ways phishing reaches everyday citizens"
          description="Select any attack type below to see a realistic fictional example and its strongest warning clue."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PHISHING_TYPES.map((item) => {
            const Icon = renderTypeIcon(item.iconKey);
            const selected = item.id === activeId;
            const accent = ACCENT_STYLES[item.accent];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`flex flex-col gap-3 rounded-lg border p-5 text-left transition-all duration-150 ${
                  selected
                    ? accent.ring
                    : 'border-[var(--cs-border)] bg-[var(--cs-paper)] hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface-hover)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${accent.box} ${accent.text}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-medium text-[var(--cs-muted)]">{item.exampleChannel}</span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-[var(--cs-ink)]">{item.title}</h3>
                  <p className="text-xs text-[var(--cs-muted)] leading-relaxed">{item.summary}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Focused Example Callout for Selected Type */}
        <GlassCard className="grid gap-5 p-6 lg:grid-cols-12 lg:items-center">
          <div className="flex items-start gap-4 lg:col-span-7">
            <div className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${activeAccent.box} ${activeAccent.text}`}>
              <ActiveIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[var(--cs-bronze-deep)]">
                Fictional Example · {activeType.title}
              </p>
              <p className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-3 font-mono text-xs leading-relaxed text-[var(--cs-ink)] sm:text-sm">
                {activeType.exampleSnippet}
              </p>
            </div>
          </div>
          <div className="space-y-3 border-t border-[var(--cs-border)] pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
            <p className="text-xs font-medium text-[var(--cs-sage-deep)]">Key Protection Rule</p>
            <p className="text-sm text-[var(--cs-ink)]">{activeType.keyWarning}</p>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              Practice: Identify the Phishing
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. REAL VS FAKE EMAIL                                                      */
/* -------------------------------------------------------------------------- */
export function RealVsFakeEmailSection({ onNext }: { onNext: () => void }) {
  const [activeNum, setActiveNum] = useState<number>(2);
  const [highlightAll, setHighlightAll] = useState(true);
  const [revealFakeUrl, setRevealFakeUrl] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);

  const { real, fake, annotations } = EMAIL_COMPARISON_DATA;
  const isLit = (num: number) => highlightAll || activeNum === num;
  const activeItem = annotations.find((a) => a.number === activeNum) || annotations[0];

  const markerBtn = (num: number, tone: 'safe' | 'fake') => (
    <button
      type="button"
      onClick={() => {
        setHighlightAll(false);
        setActiveNum(num);
      }}
      aria-label={`Highlight clue ${num}`}
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold transition-transform hover:scale-110 ${
        tone === 'safe'
          ? activeNum === num && !highlightAll
            ? 'bg-[var(--cs-sage)] text-[var(--cs-ink)]'
            : 'bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)] ring-1 ring-[var(--cs-sage-deep)]/40'
          : activeNum === num && !highlightAll
          ? 'bg-[var(--cs-danger)] text-[var(--cs-ink)]'
          : 'bg-[var(--cs-danger-soft)] text-[var(--cs-danger)] ring-1 ring-[var(--cs-danger)]/45'
      }`}
    >
      {num}
    </button>
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeader
          kicker="Section 03 · Side-by-Side Comparison"
          title="Real vs. Fake Email"
          description="Compare a legitimate-looking college registration notice with a fictional phishing mimic. Click any numbered marker to inspect each clue."
        />
        <button
          type="button"
          onClick={() => setHighlightAll((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
        >
          <Eye className="h-3.5 w-3.5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
          {highlightAll ? 'Focus Single Clue' : 'Highlight All Clues'}
        </button>
      </div>

      {!imgFailed && (
        <div className="overflow-hidden rounded-lg border border-[var(--cs-border)] bg-[var(--cs-bg)] px-4 py-2">
          <img
            src={ASSETS.phishingCompare}
            alt="Side-by-side glass email panes illustrating verified versus suspicious messages"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="mx-auto max-h-60 w-full object-contain"
          />
        </div>
      )}

      {/* Side-by-Side Email Panes */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* LEGITIMATE EMAIL */}
        <div className="flex flex-col overflow-hidden rounded-lg border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] px-5 py-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--cs-sage-deep)]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {real.badge}
            </span>
            <span className="font-mono text-[11px] text-[var(--cs-muted)]">{real.timestamp}</span>
          </div>
          <div className="space-y-3 p-5 text-sm">
            <div
              className={`flex items-start justify-between gap-2 rounded-lg p-2 transition-colors ${
                isLit(1) ? 'bg-[var(--cs-sage-soft)] ring-1 ring-[var(--cs-sage-deep)]/40' : ''
              }`}
            >
              <div>
                <span className="text-[11px] text-[var(--cs-muted)] block">From Name</span>
                <span className="font-semibold text-[var(--cs-ink)]">{real.senderName}</span>
              </div>
              {markerBtn(1, 'safe')}
            </div>

            <div
              className={`flex items-start justify-between gap-2 rounded-lg p-2 transition-colors ${
                isLit(2) ? 'bg-[var(--cs-sage-soft)] ring-1 ring-[var(--cs-sage-deep)]/40' : ''
              }`}
            >
              <div className="min-w-0">
                <span className="text-[11px] text-[var(--cs-muted)] block">Email Address</span>
                <span className="font-mono text-xs text-[var(--cs-sage-deep)] break-all">
                  &lt;{real.senderAddress}&gt;
                </span>
              </div>
              {markerBtn(2, 'safe')}
            </div>

            <div
              className={`flex items-start justify-between gap-2 rounded-lg p-2 transition-colors ${
                isLit(3) ? 'bg-[var(--cs-sage-soft)] ring-1 ring-[var(--cs-sage-deep)]/40' : ''
              }`}
            >
              <div>
                <span className="text-[11px] text-[var(--cs-muted)] block">Subject</span>
                <span className="font-medium text-[var(--cs-ink)]">{real.subject}</span>
              </div>
              {markerBtn(3, 'safe')}
            </div>

            <div className="space-y-3 border-t border-[var(--cs-border)] pt-3">
              <div
                className={`flex items-center justify-between gap-2 rounded-lg p-2 ${
                  isLit(4) ? 'bg-[var(--cs-sage-soft)] ring-1 ring-[var(--cs-sage-deep)]/40' : ''
                }`}
              >
                <span className="text-[var(--cs-ink)]">{real.greeting}</span>
                {markerBtn(4, 'safe')}
              </div>
              <p className="px-2 text-xs leading-relaxed text-[var(--cs-muted)] whitespace-pre-line">{real.body}</p>
            </div>

            <div
              className={`flex items-start justify-between gap-2 rounded-lg p-2.5 ${
                isLit(5) ? 'bg-[var(--cs-sage-soft)] ring-1 ring-[var(--cs-sage-deep)]/40' : ''
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <span className="text-[11px] text-[var(--cs-muted)] block">Link (Matches destination)</span>
                <span className="font-mono text-xs text-[var(--cs-sage-deep)] break-all">{real.linkLabel}</span>
              </div>
              {markerBtn(5, 'safe')}
            </div>

            <div
              className={`flex items-center justify-between gap-2 rounded-lg p-2.5 ${
                isLit(6) ? 'bg-[var(--cs-sage-soft)] ring-1 ring-[var(--cs-sage-deep)]/40' : ''
              }`}
            >
              <span className="text-xs text-[var(--cs-muted)]">Attachment: {real.attachment}</span>
              {markerBtn(6, 'safe')}
            </div>
          </div>
          <div className="mt-auto border-t border-[var(--cs-border)] px-5 py-2.5 text-[11px] text-[var(--cs-muted)]">
            {real.footer}
          </div>
        </div>

        {/* FAKE PHISHING EMAIL */}
        <div className="flex flex-col overflow-hidden rounded-lg border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)]">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-5 py-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--cs-danger)]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              {fake.badge}
            </span>
            <span className="font-mono text-[11px] text-[var(--cs-muted)]">{fake.timestamp}</span>
          </div>
          <div className="space-y-3 p-5 text-sm">
            <div
              className={`flex items-start justify-between gap-2 rounded-lg p-2 transition-colors ${
                isLit(1) ? 'bg-[var(--cs-danger-soft)] ring-1 ring-[var(--cs-danger)]/45' : ''
              }`}
            >
              <div>
                <span className="text-[11px] text-[var(--cs-muted)] block">From Name (Spoofed)</span>
                <span className="font-semibold text-[var(--cs-ink)]">{fake.senderName}</span>
              </div>
              {markerBtn(1, 'fake')}
            </div>

            <div
              className={`flex items-start justify-between gap-2 rounded-lg p-2 transition-colors ${
                isLit(2) ? 'bg-[var(--cs-danger-soft)] ring-1 ring-[var(--cs-danger)]/45' : ''
              }`}
            >
              <div className="min-w-0">
                <span className="text-[11px] text-[var(--cs-muted)] block">Email Address (Lookalike domain!)</span>
                <span className="font-mono text-xs text-[var(--cs-danger)] break-all">
                  &lt;{fake.senderAddress}&gt;
                </span>
              </div>
              {markerBtn(2, 'fake')}
            </div>

            <div
              className={`flex items-start justify-between gap-2 rounded-lg p-2 transition-colors ${
                isLit(3) ? 'bg-[var(--cs-danger-soft)] ring-1 ring-[var(--cs-danger)]/45' : ''
              }`}
            >
              <div>
                <span className="text-[11px] text-[var(--cs-muted)] block">Subject (Panic trigger)</span>
                <span className="font-medium text-[var(--cs-danger)]">{fake.subject}</span>
              </div>
              {markerBtn(3, 'fake')}
            </div>

            <div className="space-y-3 border-t border-[var(--cs-border)] pt-3">
              <div
                className={`flex items-center justify-between gap-2 rounded-lg p-2 ${
                  isLit(4) ? 'bg-[var(--cs-danger-soft)] ring-1 ring-[var(--cs-danger)]/45' : ''
                }`}
              >
                <span className="text-[var(--cs-ink)]">{fake.greeting}</span>
                {markerBtn(4, 'fake')}
              </div>
              <p className="px-2 text-xs leading-relaxed text-[var(--cs-ink)] whitespace-pre-line">{fake.body}</p>
            </div>

            <div
              className={`space-y-2 rounded-lg p-2.5 ${
                isLit(5) ? 'bg-[var(--cs-danger-soft)] ring-1 ring-[var(--cs-danger)]/45' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <span className="text-[11px] text-[var(--cs-muted)] block">Visible Text (Decoy)</span>
                  <span className="font-mono text-xs text-[var(--cs-bronze-deep)] underline decoration-[var(--cs-bronze)]/60 break-all">
                    {fake.linkLabel}
                  </span>
                </div>
                {markerBtn(5, 'fake')}
              </div>
              <button
                type="button"
                onClick={() => setRevealFakeUrl((v) => !v)}
                className="text-[11px] font-medium text-[var(--cs-bronze-deep)] underline decoration-[var(--cs-bronze)]/60 hover:text-[var(--cs-bronze-deep)]"
              >
                {revealFakeUrl ? 'Hide real inert URL' : 'Show real inert URL'}
              </button>
              {revealFakeUrl && (
                <p className="rounded-lg bg-[var(--cs-bronze-soft)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--cs-bronze-deep)] break-all">
                  Actual destination (blocked): {fake.linkDestination}
                </p>
              )}
            </div>

            <div
              className={`flex items-center justify-between gap-2 rounded-lg p-2.5 ${
                isLit(6) ? 'bg-[var(--cs-danger-soft)] ring-1 ring-[var(--cs-danger)]/45' : ''
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-danger)] break-all">
                <Paperclip className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {fake.attachment}
              </span>
              {markerBtn(6, 'fake')}
            </div>
          </div>
          <div className="mt-auto border-t border-[var(--cs-border)] px-5 py-2.5 text-[11px] text-[var(--cs-muted)]">
            {fake.footer}
          </div>
        </div>
      </div>

      {/* Interactive Annotation Legend */}
      <GlassCard className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-[var(--cs-ink)]">
            Annotation {activeItem.number}: {activeItem.label}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {annotations.map((ann) => (
              <button
                key={ann.id}
                type="button"
                onClick={() => {
                  setHighlightAll(false);
                  setActiveNum(ann.number);
                }}
                className={`h-8 w-8 rounded-lg font-mono text-xs font-semibold transition-colors ${
                  activeNum === ann.number
                    ? 'bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                    : 'bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:bg-[var(--cs-surface)]'
                }`}
              >
                {ann.number}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-4">
            <p className="text-xs font-semibold text-[var(--cs-sage-deep)]">Why the Legitimate Email Looks Safe</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--cs-ink)]">{activeItem.safeNote}</p>
          </div>
          <div className="rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] p-4">
            <p className="text-xs font-semibold text-[var(--cs-danger)]">Why the Phishing Email Raises Red Flags</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--cs-ink)]">{activeItem.fakeNote}</p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            Next: Phishing Link Awareness
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </GlassCard>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. PHISHING LINK AWARENESS                                                 */
/* -------------------------------------------------------------------------- */
export function PhishingLinkLabSection({ onNext }: { onNext: () => void }) {
  const [urlInput, setUrlInput] = useState(PHISHING_URL_SAMPLES[1].url);

  const analysis = inspectUrlSyntax(urlInput);
  const anatomy = parseUrlAnatomy(urlInput);

  const severity =
    analysis.heuristicScore >= 60
      ? 'critical'
      : analysis.heuristicScore >= 30
      ? 'high'
      : analysis.heuristicScore > 0
      ? 'medium'
      : 'low';

  return (
    <section className="space-y-6">
      <SectionHeader
        kicker="Section 04 · Safe URL Inspector"
        title="Phishing Link Awareness"
        description="Paste any web address string to break apart its real structure locally in your browser. Submitted URLs are never opened, fetched, or executed."
      />

      <AdvisoryBanner text="Safety guarantee: This inspector reads URLs strictly as inert text in your browser. Zero network requests are ever made to any link you enter." />

      <GlassCard className="space-y-6 p-6">
        <div className="space-y-3">
          <label htmlFor="phish-link-lab-input" className="block text-xs font-medium text-[var(--cs-muted)]">
            Enter or select a URL to inspect safely
          </label>
          <input
            id="phish-link-lab-input"
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste URL text here (never opened)"
            className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-3 font-mono text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none focus:ring-1 focus:ring-[var(--cs-bronze)]"
          />
          <div className="flex flex-wrap gap-2">
            {PHISHING_URL_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => setUrlInput(sample.url)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  urlInput === sample.url
                    ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                    : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:border-[var(--cs-border-strong)] hover:text-[var(--cs-ink)]'
                }`}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual URL Anatomy Breakdown */}
        {anatomy.valid ? (
          <div className="space-y-3 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cs-ink)]">
                <Link2 className="h-3.5 w-3.5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                Visual URL Anatomy (Read the real owner highlighted in cyan)
              </p>
              <RiskIndicator severity={severity} />
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--cs-muted)]">Protocol</p>
                <p className={`mt-0.5 font-mono text-xs break-all ${anatomy.protocol === 'http' ? 'text-[var(--cs-bronze-deep)]' : 'text-[var(--cs-sage-deep)]'}`}>
                  {anatomy.protocol}
                </p>
              </div>
              <div className={`rounded-lg border p-2.5 ${anatomy.userinfo ? 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)]' : 'border-[var(--cs-border)] bg-[var(--cs-paper)]'}`}>
                <p className="text-[10px] uppercase tracking-wider text-[var(--cs-muted)]">Decoy Userinfo (@)</p>
                <p className={`mt-0.5 font-mono text-xs break-all ${anatomy.userinfo ? 'text-[var(--cs-danger)]' : 'text-[var(--cs-muted-subtle)]'}`}>
                  {anatomy.userinfo || 'None'}
                </p>
              </div>
              <div className={`rounded-lg border p-2.5 ${anatomy.subdomain.split('.').filter(Boolean).length >= 2 ? 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]' : 'border-[var(--cs-border)] bg-[var(--cs-paper)]'}`}>
                <p className="text-[10px] uppercase tracking-wider text-[var(--cs-muted)]">Subdomain</p>
                <p className={`mt-0.5 font-mono text-xs break-all ${anatomy.subdomain ? 'text-[var(--cs-bronze-deep)]' : 'text-[var(--cs-muted-subtle)]'}`}>
                  {anatomy.subdomain || 'None'}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--cs-bronze-deep)]">True Owner Domain</p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-[var(--cs-ink)] break-all">
                  {anatomy.registeredDomain}{anatomy.tld}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--cs-muted)]">Path &amp; Query</p>
                <p className="mt-0.5 font-mono text-xs text-[var(--cs-muted)] break-all">
                  {anatomy.pathAndQuery || '/'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] p-4 text-xs text-[var(--cs-bronze-deep)]">
            {urlInput.trim()
              ? 'This text is not a standard safe http/https web address. Review the findings below.'
              : 'Enter a URL above or pick a fictional sample to inspect its structure.'}
          </div>
        )}

        {/* Score + Detected Characteristics */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 lg:col-span-4">
            <div className="space-y-1">
              <p className="text-xs text-[var(--cs-muted)]">Static Syntax Risk Score</p>
              <p className="font-mono text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
                {analysis.heuristicScore}
                <span className="text-base text-[var(--cs-muted)]">/100</span>
              </p>
              <p className="text-xs text-[var(--cs-muted)]">
                Advisory syntax rating only — a low score never guarantees a website is trustworthy.
              </p>
            </div>
            <ProgressBar
              value={analysis.heuristicScore}
              max={100}
              label="Syntax Risk Indicator"
              tone={analysis.heuristicScore >= 60 ? 'purple' : analysis.heuristicScore >= 30 ? 'blue' : 'emerald'}
            />
          </div>

          <div className="space-y-2.5 lg:col-span-8">
            <p className="text-xs font-semibold text-[var(--cs-ink)]">Detected Characteristics</p>
            {analysis.signals.length === 0 ? (
              <p className="text-xs text-[var(--cs-muted)]">Enter a URL to run local inspection checks.</p>
            ) : (
              analysis.signals.map((sig, idx) => (
                <div
                  key={`${sig.label}-${idx}`}
                  className={`rounded-xl border p-3.5 ${
                    sig.severity === 'danger'
                      ? 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)]'
                      : sig.severity === 'warning'
                      ? 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]'
                      : 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold ${
                      sig.severity === 'danger'
                        ? 'text-[var(--cs-danger)]'
                        : sig.severity === 'warning'
                        ? 'text-[var(--cs-bronze-deep)]'
                        : 'text-[var(--cs-sage-deep)]'
                    }`}
                  >
                    {sig.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--cs-ink)]">{sig.detail}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            Next: Prevention Tips
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </GlassCard>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. PREVENTION TIPS                                                         */
/* -------------------------------------------------------------------------- */
export function PreventionTipsSection({ onNext }: { onNext: () => void }) {
  const [adopted, setAdopted] = useState<string[]>(['tip-verify', 'tip-otp']);

  const toggle = (id: string) => {
    setAdopted((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <section className="space-y-6">
      <SectionHeader
        kicker="Section 05 · Practical Defense"
        title="Phishing Prevention Tips"
        description="Build calm, repeatable habits that block phishing attempts before they ever reach your passwords or bank account."
      />

      <GlassCard className="p-5">
        <ProgressBar
          value={adopted.length}
          max={PHISHING_PREVENTION_TIPS.length}
          label={`Personal Habits Adopted (${adopted.length}/${PHISHING_PREVENTION_TIPS.length})`}
          tone="emerald"
        />
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PHISHING_PREVENTION_TIPS.map((tip, idx) => {
          const checked = adopted.includes(tip.id);
          return (
            <GlassCard
              key={tip.id}
              hover
              className={`flex flex-col justify-between gap-4 p-5 ${
                checked ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]' : ''
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[var(--cs-bronze-deep)]">0{idx + 1}.</span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[var(--cs-muted)]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(tip.id)}
                      className="h-3.5 w-3.5 accent-[#345631]"
                    />
                    {checked ? 'Adopted' : 'Commit'}
                  </label>
                </div>
                <h3 className="text-base font-semibold text-[var(--cs-ink)]">{tip.title}</h3>
                <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{tip.detail}</p>
              </div>
              <p className="border-t border-[var(--cs-border)] pt-3 text-xs font-medium text-[var(--cs-bronze-deep)]">
                Daily habit: {tip.habit}
              </p>
            </GlassCard>
          );
        })}
      </div>

      {/* Recovery Callout */}
      <GlassCard className="space-y-4 border-[var(--cs-bronze)]/55 p-6">
        <div className="flex items-start gap-3">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">Already clicked a suspicious link?</h3>
            <p className="text-xs text-[var(--cs-muted)]">
              Stay calm and follow these three quick steps right away:
            </p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[var(--cs-surface)] p-3.5">
            <p className="font-mono text-xs text-[var(--cs-bronze-deep)]">Step 1</p>
            <p className="mt-1 text-xs text-[var(--cs-ink)]">
              Disconnect or close the page immediately and change passwords from a clean official app or device.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--cs-surface)] p-3.5">
            <p className="font-mono text-xs text-[var(--cs-bronze-deep)]">Step 2</p>
            <p className="mt-1 text-xs text-[var(--cs-ink)]">
              If banking or card details were entered, contact your bank’s fraud desk immediately to freeze access.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--cs-surface)] p-3.5">
            <p className="font-mono text-xs text-[var(--cs-bronze-deep)]">Step 3</p>
            <p className="mt-1 text-xs text-[var(--cs-ink)]">
              Keep screenshots of the sender, URL, and messages — then report via your national cybercrime portal.
            </p>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            Start Phishing Knowledge Test
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </GlassCard>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. PHISHING KNOWLEDGE TEST                                                 */
/* -------------------------------------------------------------------------- */
export function PhishingKnowledgeTestSection({
  onSaveQuizResult,
}: {
  onSaveQuizResult: (payload: Omit<QuizResultRecord, 'id' | 'ownerUid' | 'createdAt'>) => Promise<void>;
}) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const startedAtRef = useRef<number>(Date.now());

  const total = PHISHING_KNOWLEDGE_TEST.length;
  const question = PHISHING_KNOWLEDGE_TEST[idx];
  const chosenIndex = answers[question.id];
  const hasAnswered = chosenIndex !== undefined;

  const correctCount = PHISHING_KNOWLEDGE_TEST.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const summary = computeQuizScore(correctCount, total);

  const chooseOption = (optIndex: number) => {
    if (hasAnswered) return;
    setAnswers((prev) => ({ ...prev, [question.id]: optIndex }));
  };

  const handleFinish = async () => {
    setFinished(true);
    setSaving(true);
    setSavedNotice(false);
    const durationSeconds = Math.max(5, Math.round((Date.now() - startedAtRef.current) / 1000));
    try {
      await onSaveQuizResult({
        category: 'phishing',
        score: correctCount,
        total,
        percent: summary.percent,
        xpEarned: summary.xpEarned,
        durationSeconds,
      });
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  const handleRetake = () => {
    setIdx(0);
    setAnswers({});
    setFinished(false);
    setSavedNotice(false);
    startedAtRef.current = Date.now();
  };

  if (finished) {
    return (
      <section className="space-y-6">
        <SectionHeader
          kicker="Section 06 · Assessment Complete"
          title="Phishing Knowledge Test Results"
        />
        <GlassCard className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[var(--cs-bronze-deep)]">{summary.grade}</p>
              <h3 className="text-3xl font-semibold text-[var(--cs-ink)]">
                You scored {correctCount}/{total} ({summary.percent}%)
              </h3>
              <p className="text-sm text-[var(--cs-muted)]">
                Earned <span className="font-mono text-[var(--cs-sage-deep)]">+{summary.xpEarned} XP</span>{' '}
                {saving
                  ? '— saving to your learning progress...'
                  : savedNotice
                  ? '— saved to your learning progress & quiz history.'
                  : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2.5 text-sm font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retake Test
            </button>
          </div>

          <ProgressBar value={summary.percent} max={100} label="Test Mastery" tone="emerald" />

          <div className="space-y-3 border-t border-[var(--cs-border)] pt-5">
            <p className="text-xs font-semibold text-[var(--cs-ink)]">Answer Review &amp; Explanations</p>
            {PHISHING_KNOWLEDGE_TEST.map((q, qIdx) => {
              const userChoice = answers[q.id];
              const ok = userChoice === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 text-xs ${
                    ok
                      ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                      : 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {ok ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
                    )}
                    <div className="space-y-1">
                      <p className="font-semibold text-[var(--cs-ink)]">
                        Q{qIdx + 1}. {q.question}
                      </p>
                      <p className="text-[var(--cs-muted)]">
                        Correct answer: <span className="text-[var(--cs-sage-deep)]">{q.options[q.correctIndex]}</span>
                      </p>
                      <p className="text-[var(--cs-muted)]">{q.explanation}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <SectionHeader
        kicker="Section 06 · Interactive Assessment"
        title="Phishing Knowledge Test"
        description="Six quick questions to test everything you learned. Your score is saved automatically to your learning progress."
      />

      <GlassCard className="space-y-6 p-6 sm:p-8">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--cs-muted)]">
            <span>
              Question {idx + 1} of {total} · {question.difficulty}
            </span>
            <span className="font-mono tabular-nums text-[var(--cs-bronze-deep)]">
              {correctCount} correct so far
            </span>
          </div>
          <ProgressBar value={idx + (hasAnswered ? 1 : 0)} max={total} tone="cyan" />
        </div>

        <h3 className="text-lg font-semibold leading-snug text-[var(--cs-ink)] sm:text-xl">
          {question.question}
        </h3>

        <div className="grid gap-3">
          {question.options.map((opt, optIdx) => {
            const isSelected = chosenIndex === optIdx;
            const isCorrect = optIdx === question.correctIndex;
            let stateCls = 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-bronze)] hover:bg-[var(--cs-bronze-soft)]';
            if (hasAnswered) {
              if (isCorrect) {
                stateCls = 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-ink)]';
              } else if (isSelected && !isCorrect) {
                stateCls = 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]';
              } else {
                stateCls = 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)]';
              }
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={hasAnswered}
                onClick={() => chooseOption(optIdx)}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left text-sm transition-colors ${stateCls}`}
              >
                <span className="mt-0.5 font-mono text-xs text-[var(--cs-muted)]">
                  {String.fromCharCode(65 + optIdx)}.
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div
            className={`space-y-3 rounded-xl border p-4 ${
              chosenIndex === question.correctIndex
                ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                : 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]'
            }`}
          >
            <p className="text-xs font-semibold text-[var(--cs-ink)]">
              {chosenIndex === question.correctIndex ? 'Correct!' : 'Not quite — review this clue:'}
            </p>
            <p className="text-xs leading-relaxed text-[var(--cs-ink)]">{question.explanation}</p>
            <div className="flex justify-end">
              {idx < total - 1 ? (
                <button
                  type="button"
                  onClick={() => setIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  Next Question
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleFinish()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  Finish &amp; Save Score
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </GlassCard>
    </section>
  );
}
