import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Columns2,
  Eye,
  Link2,
  MailWarning,
  Paperclip,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  ASSETS,
  PHISHING_EXERCISES,
  PHISHING_INDICATOR_OPTIONS,
} from '../data/cybershieldData';
import type {
  PhishingExercise,
  PhishingIndicatorKey,
  QuizResultRecord,
} from '../types/cybershield';
import { evaluatePhishingIndicators } from '../utils/security';
import {
  GlassCard,
  ModuleHeroBanner,
  ProgressBar,
} from '../components/CyberUI';
import {
  PhishingKnowledgeTestSection,
  PhishingLinkLabSection,
  PreventionTipsSection,
  RealVsFakeEmailSection,
  WhatIsPhishingSection,
} from '../components/phishing/PhishingSubsections';

type PhishingTab = 'overview' | 'identify' | 'compare' | 'links' | 'tips' | 'test';

const TABS: Array<{ id: PhishingTab; shortLabel: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', shortLabel: '1. What Is Phishing?', icon: BookOpen },
  { id: 'identify', shortLabel: '2. Identify the Phishing', icon: MailWarning },
  { id: 'compare', shortLabel: '3. Real vs. Fake Email', icon: Columns2 },
  { id: 'links', shortLabel: '4. Link Awareness', icon: Link2 },
  { id: 'tips', shortLabel: '5. Prevention Tips', icon: ShieldCheck },
  { id: 'test', shortLabel: '6. Knowledge Test', icon: ClipboardCheck },
];

interface PhishingPageProps {
  completedIds: string[];
  onCompleteExercise: (exerciseId: string, xpEarned: number) => void;
  onSaveQuizResult: (payload: Omit<QuizResultRecord, 'id' | 'ownerUid' | 'createdAt'>) => Promise<void>;
}

export function PhishingPage({
  completedIds,
  onCompleteExercise,
  onSaveQuizResult,
}: PhishingPageProps) {
  const [activeTab, setActiveTab] = useState<PhishingTab>('overview');
  const [selectedId, setSelectedId] = useState(PHISHING_EXERCISES[0].id);
  const [revealUrl, setRevealUrl] = useState(false);
  const [selectedByCase, setSelectedByCase] = useState<Record<string, PhishingIndicatorKey[]>>({});
  const [submittedByCase, setSubmittedByCase] = useState<Record<string, boolean>>({});

  const exercise: PhishingExercise =
    PHISHING_EXERCISES.find((e) => e.id === selectedId) || PHISHING_EXERCISES[0];

  const currentSelected = selectedByCase[exercise.id] || [];
  const isSubmitted = Boolean(submittedByCase[exercise.id]);
  const expected = exercise.expectedIndicators || [];
  const grading = isSubmitted ? evaluatePhishingIndicators(currentSelected, expected) : null;

  const completedInSet = PHISHING_EXERCISES.filter((e) => completedIds.includes(e.id)).length;

  const switchTab = (tab: PhishingTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectExercise = (id: string) => {
    setSelectedId(id);
    setRevealUrl(false);
  };

  const toggleIndicator = (key: PhishingIndicatorKey) => {
    if (isSubmitted) return;
    setSelectedByCase((prev) => {
      const existing = prev[exercise.id] || [];
      const next = existing.includes(key)
        ? existing.filter((k) => k !== key)
        : [...existing, key];
      return { ...prev, [exercise.id]: next };
    });
  };

  const handleSubmitIndicators = () => {
    if (currentSelected.length === 0) return;
    const result = evaluatePhishingIndicators(currentSelected, expected);
    setSubmittedByCase((prev) => ({ ...prev, [exercise.id]: true }));
    onCompleteExercise(exercise.id, result.xpEarned);
  };

  const handleRetryCase = () => {
    setSubmittedByCase((prev) => ({ ...prev, [exercise.id]: false }));
    setSelectedByCase((prev) => ({ ...prev, [exercise.id]: [] }));
    setRevealUrl(false);
  };

  return (
    <div className="space-y-8 pb-12">
      <ModuleHeroBanner
        imageSrc={ASSETS.phishing}
        imageAlt="Phishing awareness illustration of a glass envelope behind a cyan barrier"
        kicker="Module 01 · Interactive Lab"
        title="Phishing Awareness"
        description="Learn how phishing works, spot red flags inside five realistic fictional messages, compare real vs. fake emails, inspect URLs safely, and test your knowledge."
      >
        <div className="min-w-[220px] flex-1 max-w-xs">
          <ProgressBar
            value={completedInSet}
            max={PHISHING_EXERCISES.length}
            label={`Cases Completed (${completedInSet}/${PHISHING_EXERCISES.length})`}
            tone="sage"
            onDark
          />
        </div>
      </ModuleHeroBanner>

      {/* Subsection Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Phishing Awareness sections"
        className="flex gap-1.5 overflow-x-auto border-b border-[var(--cs-border)] pb-0.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => switchTab(tab.id)}
              className={`inline-flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[var(--cs-bronze)] text-[var(--cs-bronze-deep)]'
                  : 'border-transparent text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* 1. WHAT IS PHISHING? */}
      {activeTab === 'overview' && (
        <WhatIsPhishingSection onNext={() => switchTab('identify')} />
      )}

      {/* 2. IDENTIFY THE PHISHING */}
      {activeTab === 'identify' && (
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">
              Section 02 · Interactive Message Lab
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
              Identify the Phishing
            </h2>
            <p className="max-w-2xl text-sm text-[var(--cs-muted)]">
              Inspect five fictional scam messages. Select every suspicious indicator you spot, then submit to compare your answers and earn XP.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Case Selector */}
            <div className="space-y-2.5 lg:col-span-4">
              <p className="text-xs font-semibold text-[var(--cs-muted)]">5 Fictional Scenarios</p>
              {PHISHING_EXERCISES.map((item, idx) => {
                const active = item.id === selectedId;
                const done = completedIds.includes(item.id) || submittedByCase[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectExercise(item.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]'
                        : 'border-[var(--cs-border)] bg-[var(--cs-paper)] hover:border-[var(--cs-border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--cs-muted)]">
                      <span>
                        Case {idx + 1} · {item.channel} · {item.difficulty}
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 text-[var(--cs-sage-deep)]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Done
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-[var(--cs-ink)]">{item.title}</p>
                  </button>
                );
              })}
            </div>

            {/* Simulated Message Viewer + Indicator Checklist */}
            <GlassCard className="space-y-6 p-6 lg:col-span-8">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--cs-border)] pb-4">
                <div className="space-y-1">
                  <p className="text-xs text-[var(--cs-bronze-deep)]">
                    Fictional {exercise.channel} Simulation · Never click links from unexpected messages
                  </p>
                  <h3 className="text-xl font-semibold text-[var(--cs-ink)]">{exercise.title}</h3>
                </div>
                <span className="font-mono text-xs text-[var(--cs-muted)]">{exercise.timestamp}</span>
              </div>

              {/* Sender Metadata */}
              <div className="space-y-1.5 rounded-xl bg-[var(--cs-surface)] p-4 text-sm">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-[var(--cs-muted)]">From:</span>
                  <span className="font-medium text-[var(--cs-ink)]">{exercise.senderName}</span>
                  <span className="font-mono text-xs text-[var(--cs-bronze-deep)] break-all">
                    &lt;{exercise.senderAddress}&gt;
                  </span>
                </div>
                {exercise.subject && (
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[var(--cs-muted)]">Subject:</span>
                    <span className="text-[var(--cs-ink)]">{exercise.subject}</span>
                  </div>
                )}
              </div>

              {/* Message Body */}
              <div className="space-y-4 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-5 text-sm leading-relaxed text-[var(--cs-ink)] whitespace-pre-line">
                {exercise.body}

                {exercise.linkDisplayText && (
                  <div className="mt-4 space-y-2 border-t border-[var(--cs-border)] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[var(--cs-bronze-deep)] underline decoration-[var(--cs-bronze)]/60 break-all">
                        {exercise.linkDisplayText}
                      </span>
                      <button
                        type="button"
                        onClick={() => setRevealUrl((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-1.5 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {revealUrl ? 'Hide Real Destination' : 'Inspect Link Safely'}
                      </button>
                    </div>
                    {revealUrl && exercise.linkActualUrl && (
                      <div className="rounded-lg border border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] p-3 font-mono text-xs text-[var(--cs-bronze-deep)] break-all">
                        Actual inert address (not opened): {exercise.linkActualUrl}
                      </div>
                    )}
                  </div>
                )}

                {exercise.attachmentName && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--cs-danger)]">
                    <Paperclip className="h-4 w-4 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
                    <span className="font-mono break-all">Attachment (blocked demo file): {exercise.attachmentName}</span>
                  </div>
                )}
              </div>

              {/* 5 Exact Clickable Suspicious Indicators */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[var(--cs-ink)]">
                  Select all suspicious indicators present in this message:
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {PHISHING_INDICATOR_OPTIONS.map((opt) => {
                    const checked = currentSelected.includes(opt.key);
                    const isExpected = expected.includes(opt.key);

                    let cls = 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)]';
                    if (!isSubmitted && checked) {
                      cls = 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]';
                    } else if (isSubmitted) {
                      if (isExpected && checked) {
                        cls = 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-ink)]';
                      } else if (isExpected && !checked) {
                        cls = 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]';
                      } else if (!isExpected && checked) {
                        cls = 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]';
                      } else {
                        cls = 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted-subtle)]';
                      }
                    }

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        aria-pressed={checked}
                        disabled={isSubmitted}
                        onClick={() => toggleIndicator(opt.key)}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${cls}`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {isSubmitted ? (
                            isExpected && checked ? (
                              <CheckCircle2 className="h-4 w-4 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                            ) : isExpected ? (
                              <AlertTriangle className="h-4 w-4 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                            ) : checked ? (
                              <XCircle className="h-4 w-4 text-[var(--cs-danger)]" aria-hidden="true" />
                            ) : (
                              <span className="block h-4 w-4 rounded border border-[var(--cs-border)]" />
                            )
                          ) : (
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] ${
                                checked
                                  ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze)] text-[var(--cs-ink)]'
                                  : 'border-[var(--cs-border-strong)] bg-transparent'
                              }`}
                            >
                              {checked ? '✓' : ''}
                            </span>
                          )}
                        </span>
                        <span className="space-y-0.5">
                          <span className="block text-xs font-semibold">{opt.label}</span>
                          <span className="block text-[11px] text-[var(--cs-muted)]">{opt.hint}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action / Results */}
              {!isSubmitted ? (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-[var(--cs-muted)]">
                    {currentSelected.length === 0
                      ? 'Select at least 1 indicator to submit.'
                      : `${currentSelected.length} indicator${currentSelected.length > 1 ? 's' : ''} selected`}
                  </p>
                  <button
                    type="button"
                    disabled={currentSelected.length === 0}
                    onClick={handleSubmitIndicators}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                  >
                    Submit Assessment
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                grading && (
                  <div
                    className={`space-y-4 rounded-xl border p-5 ${
                      grading.exactMatch
                        ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                        : 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[var(--cs-ink)]">
                          {grading.exactMatch
                            ? `Perfect match! ${grading.hits.length}/${expected.length} indicators (+${grading.xpEarned} XP)`
                            : `Scored ${grading.scorePercent}% · ${grading.hits.length}/${expected.length} matched (+${grading.xpEarned} XP)`}
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--cs-ink)]">
                          {exercise.verdictExplanation}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleRetryCase}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-1.5 text-xs text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Retry
                      </button>
                    </div>

                    {/* Correct Answer Breakdown */}
                    <div className="space-y-2 border-t border-[var(--cs-border)] pt-3">
                      <p className="text-xs font-semibold text-[var(--cs-bronze-deep)]">
                        Correct Indicators Explained:
                      </p>
                      {expected.map((key) => {
                        const meta = PHISHING_INDICATOR_OPTIONS.find((o) => o.key === key);
                        return (
                          <p key={key} className="text-xs leading-relaxed text-[var(--cs-ink)]">
                            <span className="font-semibold text-[var(--cs-sage-deep)]">{meta?.label}:</span>{' '}
                            {exercise.indicatorExplanations?.[key]}
                          </p>
                        );
                      })}
                      {grading.falsePositives.length > 0 && (
                        <p className="text-xs text-[var(--cs-danger)] pt-1">
                          Note: You also selected{' '}
                          {grading.falsePositives
                            .map((k) => PHISHING_INDICATOR_OPTIONS.find((o) => o.key === k)?.label)
                            .join(', ')}
                          , which {grading.falsePositives.length === 1 ? 'is not' : 'are not'} present in this specific message.
                        </p>
                      )}
                      <p className="pt-1 text-xs font-medium text-[var(--cs-bronze-deep)]">
                        Safe action: {exercise.safeAction}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const i = PHISHING_EXERCISES.findIndex((e) => e.id === selectedId);
                          const next = PHISHING_EXERCISES[(i + 1) % PHISHING_EXERCISES.length];
                          handleSelectExercise(next.id);
                        }}
                        className="rounded-lg bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
                      >
                        Next Fictional Case
                      </button>
                      <button
                        type="button"
                        onClick={() => switchTab('compare')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                      >
                        Real vs. Fake Email
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )
              )}
            </GlassCard>
          </div>
        </section>
      )}

      {/* 3. REAL VS FAKE EMAIL */}
      {activeTab === 'compare' && (
        <RealVsFakeEmailSection onNext={() => switchTab('links')} />
      )}

      {/* 4. PHISHING LINK AWARENESS */}
      {activeTab === 'links' && (
        <PhishingLinkLabSection onNext={() => switchTab('tips')} />
      )}

      {/* 5. PREVENTION TIPS */}
      {activeTab === 'tips' && (
        <PreventionTipsSection onNext={() => switchTab('test')} />
      )}

      {/* 6. PHISHING KNOWLEDGE TEST */}
      {activeTab === 'test' && (
        <PhishingKnowledgeTestSection onSaveQuizResult={onSaveQuizResult} />
      )}
    </div>
  );
}
