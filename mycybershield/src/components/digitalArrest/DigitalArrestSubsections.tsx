import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileWarning,
  Landmark,
  Pause,
  PhoneCall,
  Play,
  RotateCcw,
  Scale,
  ShieldCheck,
  Square,
  CheckSquare,
  VideoOff,
  Info,
  KeyRound,
  Users,
  FileText,
} from 'lucide-react';
import {
  ASSETS,
  DIGITAL_ARREST_AGENCIES,
  DIGITAL_ARREST_EMERGENCY_CHECKLIST,
  DIGITAL_ARREST_QUIZ,
  DIGITAL_ARREST_TIMELINE,
  DIGITAL_ARREST_TOPICS,
  DIGITAL_ARREST_WARNING_CARDS,
  EMERGENCY_HELPLINES,
} from '../../data/cybershieldData';
import type { QuizResultRecord, ThreatSeverity } from '../../types/cybershield';
import { computeQuizScore, isSafeHttpUrl } from '../../utils/security';
import { GlassCard, ProgressBar, SectionHeader } from '../CyberUI';

const TOPIC_ICONS = {
  info: Info,
  badge: BadgeCheck,
  file: FileWarning,
  video: VideoOff,
  bank: Landmark,
  scale: Scale,
} as const;

export function UnderstandingDigitalArrestSection({
  onNext,
}: {
  onNext: () => void;
}) {
  return (
    <div className="space-y-8">
      <GlassCard className="overflow-hidden">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-4 p-6 sm:p-8 lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">
              Section 01 · Essential Legal Facts
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
              “Digital arrest” is not a real legal procedure
            </h2>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)] sm:text-base">
              Scammers rely on authority, fear, and confusion to keep ordinary citizens on the phone. Understanding how impersonation, forged notices, and video-call pressure work lets you recognize the script early and hang up with confidence.
            </p>
            <div className="flex items-start gap-3 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-[var(--cs-sage-deep)]">
                Legitimate police officers, courts, and government agencies never arrest anyone over a video call and never demand money transfers to avoid arrest.
              </p>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="p-4 pt-0 sm:p-6 sm:pt-0 lg:p-6 lg:pl-0">
              <div className="overflow-hidden rounded-lg border border-[var(--cs-border)] bg-[#171A19]">
                <img
                  src={ASSETS.digitalArrestGuide}
                  alt="Balanced scales of justice beside a protective shield and a paused smartphone rendered in calm blue glass"
                  className="mx-auto max-h-64 w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {DIGITAL_ARREST_TOPICS.map((topic) => {
          const Icon = TOPIC_ICONS[topic.iconKey];
          return (
            <GlassCard key={topic.id} hover className="flex h-full flex-col gap-3 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[var(--cs-ink)]">{topic.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{topic.summary}</p>
              <p className="mt-auto border-t border-[var(--cs-border)] pt-3 text-xs font-medium leading-relaxed text-[var(--cs-bronze-deep)]">
                {topic.keyPoint}
              </p>
            </GlassCard>
          );
        })}
      </div>

      <section className="space-y-4">
        <SectionHeader
          kicker="Common Impersonations"
          title="Scam claims versus official reality"
          description="Fraudsters frequently name trusted public institutions to silence questions. Compare what callers claim with how real agencies operate."
        />
        <GlassCard className="overflow-hidden">
          <div className="hidden grid-cols-12 gap-4 border-b border-[var(--cs-border)] bg-[var(--cs-surface)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--cs-muted)] md:grid">
            <div className="col-span-3">Institution Named</div>
            <div className="col-span-5">Common Scam Claim</div>
            <div className="col-span-4">Official Reality</div>
          </div>
          <div className="divide-y divide-[var(--cs-border)]">
            {DIGITAL_ARREST_AGENCIES.map((row) => (
              <div
                key={row.agency}
                className="grid gap-3 px-6 py-4 md:grid-cols-12 md:items-start md:gap-4"
              >
                <div className="md:col-span-3">
                  <p className="text-sm font-semibold text-[var(--cs-ink)]">{row.agency}</p>
                </div>
                <div className="md:col-span-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cs-bronze-deep)] md:hidden">
                    Common Scam Claim
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{row.commonScamClaim}</p>
                </div>
                <div className="md:col-span-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cs-sage-deep)] md:hidden">
                    Official Reality
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--cs-sage-deep)]">{row.officialReality}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] transition-colors hover:opacity-90 whitespace-nowrap shrink-0"
        >
          See How the Scam Works
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function ScamTimelineSection({ onNext }: { onNext: () => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const stage = DIGITAL_ARREST_TIMELINE[activeIndex];
  const total = DIGITAL_ARREST_TIMELINE.length;

  useEffect(() => {
    if (!isPlaying) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        if (prev + 1 >= total) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3200);

    return () => window.clearInterval(timer);
  }, [isPlaying, total]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (activeIndex >= total - 1) {
      setActiveIndex(0);
    }
    setIsPlaying(true);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Section 02 · Animated Step-by-Step Timeline"
        title="How a digital arrest scam escalates in six stages"
        description="Select any stage below or play the guided walkthrough to see how a routine phone call is intentionally escalated into urgent payment pressure."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-4 py-2 text-xs font-semibold text-[var(--cs-bronze-deep)] transition-colors hover:bg-[var(--cs-bronze-soft)] whitespace-nowrap shrink-0"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Pause Walkthrough
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeIndex >= total - 1 ? 'Replay Walkthrough' : 'Play Walkthrough'}
                </>
              )}
            </button>
          </div>
        }
      />

      {/* Horizontal clickable stage track */}
      <GlassCard className="p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {DIGITAL_ARREST_TIMELINE.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <button
                key={item.stage}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIndex(idx);
                }}
                className={`group flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors ${
                  isActive
                    ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]'
                    : isPast
                    ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-ink)] hover:border-[var(--cs-bronze)]'
                    : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:border-[var(--cs-border-strong)] hover:text-[var(--cs-ink)]'
                }`}
              >
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    isActive
                      ? 'text-[var(--cs-bronze-deep)]'
                      : isPast
                      ? 'text-[var(--cs-sage-deep)]'
                      : 'text-[var(--cs-muted-subtle)]'
                  }`}
                >
                  Stage {item.stage}
                </span>
                <span className="text-xs font-medium leading-snug">{item.title}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4">
          <ProgressBar
            value={activeIndex + 1}
            max={total}
            label={`Walkthrough Progress · Stage ${stage.stage} of ${total}`}
            tone="cyan"
          />
        </div>
      </GlassCard>

      {/* Active stage detail panel */}
      <GlassCard key={stage.stage} className="cs-fade-slide space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--cs-border)] pb-5">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-medium text-[var(--cs-bronze-deep)]">
              Stage {stage.stage} of {total} · {stage.durationHint}
            </p>
            <h3 className="text-2xl font-semibold text-[var(--cs-ink)]">{stage.title}</h3>
          </div>
          <div className="min-w-[180px] space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--cs-muted)]">Psychological Pressure</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  stage.pressureLevel >= 80
                    ? 'text-[var(--cs-danger)]'
                    : stage.pressureLevel >= 55
                    ? 'text-[var(--cs-bronze-deep)]'
                    : 'text-[var(--cs-bronze-deep)]'
                }`}
              >
                {stage.pressureLevel}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--cs-surface-hover)]">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ease-out ${
                  stage.pressureLevel >= 100
                    ? 'w-full'
                    : stage.pressureLevel >= 90
                    ? 'w-[90%]'
                    : stage.pressureLevel >= 76
                    ? 'w-[76%]'
                    : stage.pressureLevel >= 58
                    ? 'w-[58%]'
                    : stage.pressureLevel >= 40
                    ? 'w-[40%]'
                    : 'w-[20%]'
                } ${
                  stage.pressureLevel >= 80
                    ? 'bg-[var(--cs-danger)]'
                    : stage.pressureLevel >= 55
                    ? 'bg-[var(--cs-bronze)]'
                    : 'bg-[var(--cs-bronze)]'
                }`}
              />
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--cs-ink)] sm:text-base">
          {stage.description}
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-bronze-deep)]">
              Typical Script Line (Fictional Example)
            </p>
            <p className="text-sm italic leading-relaxed text-[var(--cs-ink)]">
              “{stage.exampleLine}”
            </p>
          </div>
          <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-bronze-deep)]">
              What the Scammer Wants
            </p>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{stage.scammerGoal}</p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-sage-deep)]">
              How to break the chain here
            </p>
            <p className="text-sm leading-relaxed text-[var(--cs-sage-deep)]">{stage.breakTheChain}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => {
                setIsPlaying(false);
                setActiveIndex((prev) => Math.max(0, prev - 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-medium text-[var(--cs-ink)] hover:border-[var(--cs-bronze)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous Stage
            </button>
            <button
              type="button"
              disabled={activeIndex >= total - 1}
              onClick={() => {
                setIsPlaying(false);
                setActiveIndex((prev) => Math.min(total - 1, prev + 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-medium text-[var(--cs-ink)] hover:border-[var(--cs-bronze)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              Next Stage
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            Practice Call Simulation
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </GlassCard>
    </div>
  );
}

const WARNING_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  'warn-arrest': AlertTriangle,
  'warn-money': Landmark,
  'warn-otp': KeyRound,
  'warn-video': VideoOff,
  'warn-family': Users,
  'warn-docs': FileText,
};

function severityAccent(severity: ThreatSeverity) {
  if (severity === 'critical') {
    return {
      border: 'border-[var(--cs-danger)]/45',
      iconBg: 'bg-[var(--cs-danger-soft)] text-[var(--cs-danger)] border-[var(--cs-danger)]/45',
      label: 'text-[var(--cs-danger)]',
      text: 'Critical Red Flag',
    };
  }
  if (severity === 'high') {
    return {
      border: 'border-[var(--cs-bronze)]/55',
      iconBg: 'bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] border-[var(--cs-bronze)]/55',
      label: 'text-[var(--cs-bronze-deep)]',
      text: 'High-Risk Tactic',
    };
  }
  return {
    border: 'border-[var(--cs-bronze)]',
    iconBg: 'bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] border-[var(--cs-bronze)]',
    label: 'text-[var(--cs-bronze-deep)]',
    text: 'Verification Warning',
  };
}

export function WarningSignsSection({ onNext }: { onNext: () => void }) {
  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Section 04 · Red Flag Recognition"
        title="Six warning signs of a digital arrest scam"
        description="Even one of these behaviors is enough reason to end the call calmly and verify through an independent official source."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {DIGITAL_ARREST_WARNING_CARDS.map((card) => {
          const Icon = WARNING_ICON_MAP[card.id] || AlertOctagon;
          const accent = severityAccent(card.severity);
          return (
            <GlassCard
              key={card.id}
              hover
              className={`flex h-full flex-col gap-4 border p-5 ${accent.border}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${accent.iconBg}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className={`text-[11px] font-semibold ${accent.label}`}>
                  {accent.text}
                </span>
              </div>

              <h3 className="text-base font-semibold text-[var(--cs-ink)]">{card.title}</h3>

              <div className="space-y-2.5 text-sm">
                <div className="rounded-lg bg-[var(--cs-surface)] p-3">
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--cs-muted)]">
                    What scammers say
                  </p>
                  <p className="italic leading-relaxed text-[var(--cs-ink)]">“{card.scamLine}”</p>
                </div>
                <p className="leading-relaxed text-[var(--cs-muted)]">
                  <span className="font-semibold text-[var(--cs-ink)]">Why it is fake: </span>
                  {card.whyFake}
                </p>
              </div>

              <div className="mt-auto border-t border-[var(--cs-border)] pt-3">
                <p className="text-xs font-medium leading-relaxed text-[var(--cs-sage-deep)]">
                  Calm response: {card.calmAction}
                </p>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
        >
          View Emergency Checklist
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function EmergencyResponseSection({ onNext }: { onNext: () => void }) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const total = DIGITAL_ARREST_EMERGENCY_CHECKLIST.length;
  const doneCount = checkedIds.length;

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Section 05 · Emergency Action Plan"
        title="What to do if you or someone you know is targeted"
        description="Use this step-by-step response checklist to stop contact, protect financial accounts, preserve evidence, and report officially."
      />

      <GlassCard className="space-y-5 p-6 sm:p-8">
        <ProgressBar
          value={doneCount}
          max={total}
          label={`Checklist Steps Reviewed (${doneCount} of ${total})`}
          tone="emerald"
        />

        <div className="divide-y divide-[var(--cs-border)] rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)]">
          {DIGITAL_ARREST_EMERGENCY_CHECKLIST.map((item, idx) => {
            const checked = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
                className="flex w-full items-start gap-4 p-4 text-left transition-colors hover:bg-white/[0.03] sm:p-5"
              >
                <span className="mt-0.5 shrink-0 text-[var(--cs-bronze-deep)]">
                  {checked ? (
                    <CheckSquare className="h-5 w-5 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                  ) : (
                    <Square className="h-5 w-5 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
                  )}
                </span>
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold sm:text-base ${
                        checked ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-ink)]'
                      }`}
                    >
                      {idx + 1}. {item.title}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        item.priority === 'Immediate' ? 'text-[var(--cs-bronze-deep)]' : 'text-[var(--cs-bronze-deep)]'
                      }`}
                    >
                      {item.priority}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        {doneCount === total && (
          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-4 text-sm text-[var(--cs-sage-deep)]">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
            All six emergency response actions reviewed. Keep official helpline numbers accessible for family members too.
          </div>
        )}
      </GlassCard>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[var(--cs-bronze-deep)]">
          <PhoneCall className="h-4 w-4" aria-hidden="true" />
          <h3 className="text-base font-semibold text-[var(--cs-ink)]">Official Cybercrime Reporting Resources</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {EMERGENCY_HELPLINES.map((entry) => {
            const safePortal = isSafeHttpUrl(entry.portal);
            return (
              <GlassCard key={entry.region} className="flex flex-col gap-2 p-5">
                <p className="text-sm font-semibold text-[var(--cs-ink)]">{entry.region}</p>
                <p className="font-mono text-lg font-semibold text-[var(--cs-bronze-deep)]">{entry.number}</p>
                <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{entry.note}</p>
                {safePortal && (
                  <a
                    href={entry.portal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-bronze-deep)] hover:text-[var(--cs-bronze-deep)]"
                  >
                    Visit official portal
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </GlassCard>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
        >
          Take the Digital Arrest Quiz
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function DigitalArrestQuizSection({
  onSaveQuizResult,
}: {
  onSaveQuizResult: (result: Omit<QuizResultRecord, 'ownerUid' | 'createdAt'>) => void;
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [submitted, setSubmitted] = useState(false);

  const questions = DIGITAL_ARREST_QUIZ;
  const question = questions[currentIdx];
  const selected = answers[currentIdx];

  const handleSelectOption = (optionIdx: number) => {
    if (selected !== undefined || submitted) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIdx] = optionIdx;
      return next;
    });
  };

  const handleNextOrFinish = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
      return;
    }

    const correctCount = questions.reduce(
      (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
      0
    );
    const result = computeQuizScore(correctCount, questions.length);
    const durationSeconds = Math.max(5, Math.round((Date.now() - startedAt) / 1000));
    onSaveQuizResult({
      category: 'digital_arrest',
      score: correctCount,
      total: questions.length,
      percent: result.percent,
      xpEarned: result.xpEarned,
      durationSeconds,
    });
    setSubmitted(true);
  };

  const handleRetake = () => {
    setCurrentIdx(0);
    setAnswers([]);
    setStartedAt(Date.now());
    setSubmitted(false);
  };

  if (submitted) {
    const correctCount = questions.reduce(
      (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
      0
    );
    const result = computeQuizScore(correctCount, questions.length);
    return (
      <GlassCard className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--cs-border)] pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--cs-bronze-deep)]">Digital Arrest Quiz Complete</p>
            <h2 className="text-2xl font-semibold text-[var(--cs-ink)]">{result.grade}</h2>
            <p className="text-sm text-[var(--cs-muted)]">
              Your result has been saved to My Dashboard (+{result.xpEarned} XP).
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-4xl font-semibold tabular-nums text-[var(--cs-ink)]">
              {result.percent}%
            </p>
            <p className="text-xs text-[var(--cs-muted)]">
              {correctCount} of {questions.length} correct
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {questions.map((q, idx) => {
            const userChoice = answers[idx];
            const isCorrect = userChoice === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-[var(--cs-ink)]">
                    Q{idx + 1}. {q.question}
                  </p>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isCorrect ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-danger)]'
                    }`}
                  >
                    {isCorrect ? 'Correct' : 'Review'}
                  </span>
                </div>
                <p className="text-xs text-[var(--cs-muted)]">{q.explanation}</p>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleRetake}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Retake Quiz
        </button>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Section 06 · Knowledge Verification"
        title="Digital Arrest Safety Quiz"
        description="Test your ability to recognize impersonation, isolation tactics, forged notices, and safe recovery steps across six fictional scenarios."
      />

      <GlassCard className="space-y-6 p-6 sm:p-8">
        <ProgressBar
          value={currentIdx + (selected !== undefined ? 1 : 0)}
          max={questions.length}
          label={`Question ${currentIdx + 1} of ${questions.length} · ${question.difficulty}`}
          tone="blue"
        />

        <div className="space-y-4">
          <h3 className="text-lg font-semibold leading-snug text-[var(--cs-ink)] sm:text-xl">
            {question.question}
          </h3>

          <div className="grid gap-3">
            {question.options.map((opt, idx) => {
              const isChosen = selected === idx;
              const isCorrect = idx === question.correctIndex;
              let style =
                'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-bronze)] hover:bg-[var(--cs-surface)]';
              if (selected !== undefined) {
                if (isCorrect) {
                  style = 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]';
                } else if (isChosen) {
                  style = 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]';
                } else {
                  style = 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)]';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selected !== undefined}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left text-sm leading-relaxed transition-colors ${style}`}
                >
                  <span className="font-mono text-xs font-semibold text-[var(--cs-bronze-deep)] mt-0.5">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span className="flex-1">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>

        {selected !== undefined && (
          <div className="cs-fade-slide space-y-4">
            <div
              className={`rounded-xl border p-4 text-sm leading-relaxed ${
                selected === question.correctIndex
                  ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                  : 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
              }`}
            >
              <p className="mb-1 font-semibold">
                {selected === question.correctIndex
                  ? 'Correct response'
                  : 'Safer option to remember'}
              </p>
              <p>{question.explanation}</p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextOrFinish}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {currentIdx + 1 < questions.length ? 'Next Question' : 'View Final Score'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
