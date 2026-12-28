import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Mail,
  MessageSquare,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Target,
  XCircle,
} from 'lucide-react';
import {
  ATTACK_SIMULATOR_SCENARIOS,
  scoreSimulatorScenario,
} from '../../data/attackSimulatorData';
import {
  HOTSPOT_POINTS,
  INTERACTIVE_SCAM_SCENARIOS,
  VERDICT_POINTS,
  scoreInteractiveScenario,
  summarizeInteractiveSuite,
  type ScenarioAttempt,
  type SimulationChannel,
  type SimulationVerdict,
} from '../../data/interactiveScamSimulations';
import { GlassCard, ProgressBar } from '../CyberUI';

type SimulatorMode = 'interactive' | 'drills';

function getChannelIcon(channel: SimulationChannel) {
  switch (channel) {
    case 'email':
      return Mail;
    case 'whatsapp':
      return MessageSquare;
    case 'notification':
      return Bell;
    case 'social_dm':
      return MessageSquare;
    case 'voice_call':
      return PhoneCall;
    case 'sms':
    default:
      return Smartphone;
  }
}

export function CyberAttackSimulator() {
  const [mode, setMode] = useState<SimulatorMode>('interactive');

  // State for new 10 Interactive Incident Simulations
  const [interactiveId, setInteractiveId] = useState(INTERACTIVE_SCAM_SCENARIOS[0].id);
  const [attempts, setAttempts] = useState<Record<string, ScenarioAttempt>>({});
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  // State for preserved 6 Multi-Step Drills
  const [activeDrillId, setActiveDrillId] = useState(ATTACK_SIMULATOR_SCENARIOS[0].id);
  const [selectedByScenario, setSelectedByScenario] = useState<
    Record<string, Record<string, string>>
  >({});

  const interactiveScenario = useMemo(
    () =>
      INTERACTIVE_SCAM_SCENARIOS.find((s) => s.id === interactiveId) ||
      INTERACTIVE_SCAM_SCENARIOS[0],
    [interactiveId]
  );

  const currentAttempt: ScenarioAttempt = attempts[interactiveScenario.id] || {
    discoveredHotspotIds: [],
    verdict: null,
  };
  const currentScore = scoreInteractiveScenario(interactiveScenario, currentAttempt);
  const suiteSummary = summarizeInteractiveSuite(attempts);

  const activeHotspot =
    interactiveScenario.hotspots.find((h) => h.id === activeHotspotId) || null;

  const handleSelectScenario = (id: string) => {
    setInteractiveId(id);
    setActiveHotspotId(null);
  };

  const handleInspectHotspot = (hotspotId: string) => {
    setActiveHotspotId(hotspotId);
    setAttempts((prev) => {
      const existing = prev[interactiveScenario.id] || {
        discoveredHotspotIds: [],
        verdict: null,
      };
      if (existing.discoveredHotspotIds.includes(hotspotId)) return prev;
      return {
        ...prev,
        [interactiveScenario.id]: {
          ...existing,
          discoveredHotspotIds: [...existing.discoveredHotspotIds, hotspotId],
        },
      };
    });
  };

  const handleSubmitVerdict = (verdict: SimulationVerdict) => {
    setAttempts((prev) => {
      const existing = prev[interactiveScenario.id] || {
        discoveredHotspotIds: [],
        verdict: null,
      };
      return {
        ...prev,
        [interactiveScenario.id]: {
          ...existing,
          verdict,
        },
      };
    });
  };

  const handleResetInteractiveScenario = () => {
    setActiveHotspotId(null);
    setAttempts((prev) => ({
      ...prev,
      [interactiveScenario.id]: {
        discoveredHotspotIds: [],
        verdict: null,
      },
    }));
  };

  const handleResetAllInteractive = () => {
    setAttempts({});
    setActiveHotspotId(null);
    setInteractiveId(INTERACTIVE_SCAM_SCENARIOS[0].id);
  };

  const handleNextInteractiveScenario = () => {
    const idx = INTERACTIVE_SCAM_SCENARIOS.findIndex(
      (s) => s.id === interactiveScenario.id
    );
    const next =
      INTERACTIVE_SCAM_SCENARIOS[(idx + 1) % INTERACTIVE_SCAM_SCENARIOS.length];
    handleSelectScenario(next.id);
  };

  // Preserved 6-drill logic
  const drillScenario = useMemo(
    () =>
      ATTACK_SIMULATOR_SCENARIOS.find((s) => s.id === activeDrillId) ||
      ATTACK_SIMULATOR_SCENARIOS[0],
    [activeDrillId]
  );

  const scenarioSelections = selectedByScenario[drillScenario.id] || {};
  const drillScore = scoreSimulatorScenario(drillScenario, scenarioSelections);

  const completedDrillCount = ATTACK_SIMULATOR_SCENARIOS.filter((s) =>
    scoreSimulatorScenario(s, selectedByScenario[s.id] || {}).complete
  ).length;

  const handleChooseDrill = (stepId: string, choiceId: string) => {
    setSelectedByScenario((prev) => ({
      ...prev,
      [drillScenario.id]: {
        ...(prev[drillScenario.id] || {}),
        [stepId]: choiceId,
      },
    }));
  };

  const handleResetDrill = () => {
    setSelectedByScenario((prev) => ({
      ...prev,
      [drillScenario.id]: {},
    }));
  };

  const handleNextDrill = () => {
    const idx = ATTACK_SIMULATOR_SCENARIOS.findIndex((s) => s.id === drillScenario.id);
    const next = ATTACK_SIMULATOR_SCENARIOS[(idx + 1) % ATTACK_SIMULATOR_SCENARIOS.length];
    setActiveDrillId(next.id);
  };

  const ChannelIcon = getChannelIcon(interactiveScenario.channel);

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-1">
          <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
            {mode === 'interactive'
              ? 'Fictional Interactive Training · 10 Scam Incident Simulations'
              : 'Fictional Interactive Training · 6 Multi-Step Drills'}
          </p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)]">
            {mode === 'interactive'
              ? 'Cybersecurity Practice & Simulations'
              : 'Interactive Cyber Attack Simulator'}
          </h2>
          <p className="text-xs leading-relaxed text-[var(--cs-muted)] sm:text-sm">
            {mode === 'interactive'
              ? 'Inspect realistic fictional messages, click suspicious threat hotspots to uncover clues, and decide whether each communication is safe or a scam.'
              : 'Practise handling realistic scam situations step by step. Every decision immediately explains why it reduces or increases risk.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Simulation mode"
          className="inline-flex rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-1 self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'interactive'}
            onClick={() => setMode('interactive')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'interactive'
                ? 'bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
            }`}
          >
            10 Incident Simulations
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'drills'}
            onClick={() => setMode('drills')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'drills'
                ? 'bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
            }`}
          >
            6 Multi-Step Drills
          </button>
        </div>
      </div>

      {mode === 'interactive' ? (
        <div className="space-y-6">
          {/* Progress & Score Strip */}
          <div className="grid gap-3 sm:grid-cols-4">
            <GlassCard className="p-3.5">
              <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Completed</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--cs-ink)]">
                {suiteSummary.completedCount} / {suiteSummary.totalCount}
              </p>
            </GlassCard>
            <GlassCard className="p-3.5">
              <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Correct Verdicts</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--cs-sage-deep)]">
                {suiteSummary.correctVerdicts}
                {suiteSummary.completedCount > 0 && (
                  <span className="ml-1.5 text-xs font-normal text-[var(--cs-muted)]">
                    ({suiteSummary.accuracyPercent}%)
                  </span>
                )}
              </p>
            </GlassCard>
            <GlassCard className="p-3.5">
              <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Hotspots Found</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--cs-bronze-deep)]">
                {suiteSummary.hotspotsFound} / {suiteSummary.hotspotsTotal}
              </p>
            </GlassCard>
            <GlassCard className="p-3.5">
              <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Score Earned</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--cs-ink)]">
                {suiteSummary.totalPoints} / {suiteSummary.maxPoints}
              </p>
            </GlassCard>
          </div>

          <ProgressBar
            value={suiteSummary.completedCount}
            max={suiteSummary.totalCount}
            label="Interactive simulations progress"
            tone="sage"
          />

          {/* 10 Scenario Navigation Grid */}
          <div
            role="tablist"
            aria-label="10 interactive scam simulation scenarios"
            className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5"
          >
            {INTERACTIVE_SCAM_SCENARIOS.map((item) => {
              const active = item.id === interactiveScenario.id;
              const itemScore = scoreInteractiveScenario(item, attempts[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectScenario(item.id)}
                  className={`cs-press flex flex-col justify-between gap-1.5 rounded-md border p-3 text-left transition-colors ${
                    active
                      ? 'border-[var(--cs-ink)] bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] font-semibold tracking-wider ${
                        active ? 'text-[#A9C9A3]' : 'text-[var(--cs-bronze-deep)]'
                      }`}
                    >
                      #{item.number}
                    </span>
                    {itemScore.completed ? (
                      itemScore.verdictCorrect ? (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 ${
                            active ? 'text-[#A9C9A3]' : 'text-[var(--cs-sage-deep)]'
                          }`}
                          aria-label="Correct verdict"
                        />
                      ) : (
                        <XCircle
                          className={`h-3.5 w-3.5 ${
                            active ? 'text-[#F0B4AE]' : 'text-[var(--cs-danger)]'
                          }`}
                          aria-label="Incorrect verdict"
                        />
                      )
                    ) : (
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          active ? 'opacity-75' : 'text-[var(--cs-muted-subtle)]'
                        }`}
                      >
                        {itemScore.hotspotsFound}/{itemScore.hotspotsTotal}
                      </span>
                    )}
                  </div>
                  <p className="font-display text-xs font-semibold leading-snug">
                    {item.shortTitle}
                  </p>
                  <p
                    className={`text-[10px] ${
                      active ? 'opacity-75' : 'text-[var(--cs-muted)]'
                    }`}
                  >
                    {item.channelLabel}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Interactive Incident Card */}
          <GlassCard key={interactiveScenario.id} className="cs-fade-slide space-y-6 p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--cs-border)] pb-4">
              <div className="space-y-1">
                <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
                  Scenario {interactiveScenario.number} &middot; {interactiveScenario.difficulty} &middot;{' '}
                  {interactiveScenario.fictionalNotice}
                </p>
                <h3 className="font-display text-xl font-semibold text-[var(--cs-ink)]">
                  {interactiveScenario.title}
                </h3>
                <p className="text-xs text-[var(--cs-muted)]">
                  {interactiveScenario.contextBrief}
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetInteractiveScenario}
                className="cs-btn-secondary cs-press px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Scenario
              </button>
            </div>

            {/* A. Realistic Incident Preview + B. Interactive Threat Hotspots */}
            <div className="grid gap-5 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                    Realistic Incident Preview (Click Highlighted Clues)
                  </p>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--cs-bronze-deep)]">
                    {currentScore.hotspotsFound} / {currentScore.hotspotsTotal} hotspots inspected
                  </span>
                </div>

                <div className="rounded-lg border border-[var(--cs-border-strong)] bg-[var(--cs-surface)] overflow-hidden">
                  {/* Channel Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cs-border)] bg-[var(--cs-bg)]/80 px-4 py-2.5 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-bronze-deep)]">
                        <ChannelIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--cs-ink)] truncate">
                          {interactiveScenario.senderName}
                        </p>
                        <p className="font-mono text-[10px] text-[var(--cs-muted)] truncate">
                          {interactiveScenario.senderHandle}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                        {interactiveScenario.channelLabel}
                      </p>
                      <p className="font-mono text-[10px] text-[var(--cs-muted)]">
                        {interactiveScenario.timestamp}
                      </p>
                    </div>
                  </div>

                  {/* Email Subject Line if applicable */}
                  {interactiveScenario.subject && (
                    <div className="border-b border-[var(--cs-border)] bg-[var(--cs-paper)]/60 px-4 py-2 text-xs">
                      <span className="font-semibold text-[var(--cs-muted)]">Subject: </span>
                      <span className="font-medium text-[var(--cs-ink)]">
                        {interactiveScenario.subject}
                      </span>
                    </div>
                  )}

                  {/* Simulated Message Body with Clickable Inline Hotspots */}
                  <div className="p-4 sm:p-5">
                    <p className="text-sm leading-relaxed text-[var(--cs-ink)]">
                      {interactiveScenario.messageSegments.map((seg, idx) => {
                        if (!seg.hotspotId) {
                          return <span key={idx}>{seg.text}</span>;
                        }
                        const hotspotId = seg.hotspotId;
                        const found = currentAttempt.discoveredHotspotIds.includes(hotspotId);
                        const isSelected = activeHotspotId === hotspotId;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleInspectHotspot(hotspotId)}
                            className={`inline rounded px-1 py-0.5 text-left font-medium underline decoration-dotted underline-offset-2 transition-colors mx-0.5 ${
                              isSelected
                                ? 'bg-[var(--cs-ink)] text-[var(--cs-bg)] decoration-transparent'
                                : found
                                ? 'bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] decoration-[var(--cs-bronze-deep)]'
                                : 'bg-[var(--cs-danger-soft)]/70 text-[var(--cs-ink)] decoration-[var(--cs-danger)] hover:bg-[var(--cs-danger-soft)]'
                            }`}
                          >
                            {seg.text}
                          </button>
                        );
                      })}
                    </p>
                    <p className="mt-4 border-t border-[var(--cs-border)] pt-2.5 text-[10px] text-[var(--cs-muted-subtle)]">
                      Safety Note: All links, phone numbers, handles, APKs, and QR prompts above are fictional plain text — nothing is clickable or executable.
                    </p>
                  </div>
                </div>
              </div>

              {/* Hotspot Inspector Panel */}
              <div className="space-y-3">
                <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                  Threat Hotspot Inspector
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {interactiveScenario.hotspots.map((hs) => {
                    const found = currentAttempt.discoveredHotspotIds.includes(hs.id);
                    const isSelected = activeHotspotId === hs.id;
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => handleInspectHotspot(hs.id)}
                        className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                          isSelected
                            ? 'border-[var(--cs-ink)] bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                            : found
                            ? 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                            : 'border-[var(--cs-border)] bg-[var(--cs-bg)] text-[var(--cs-muted)] hover:border-[var(--cs-border-strong)] hover:text-[var(--cs-ink)]'
                        }`}
                      >
                        {found ? '✓ ' : ''}
                        {hs.category}
                      </button>
                    );
                  })}
                </div>

                {activeHotspot ? (
                  <div className="cs-fade-slide rounded-md border border-[var(--cs-bronze)]/50 bg-[var(--cs-bronze-soft)] p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[var(--cs-ink)]">{activeHotspot.label}</p>
                      <span
                        className={`font-mono text-[10px] font-semibold uppercase ${
                          activeHotspot.severity === 'critical'
                            ? 'text-[var(--cs-danger)]'
                            : 'text-[var(--cs-bronze-deep)]'
                        }`}
                      >
                        {activeHotspot.severity}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-[var(--cs-bronze-deep)] break-words">
                      &ldquo;{activeHotspot.snippet}&rdquo;
                    </p>
                    <p className="leading-relaxed text-[var(--cs-ink)]">
                      {activeHotspot.explanation}
                    </p>
                    <p className="pt-1 font-mono text-[10px] text-[var(--cs-sage-deep)]">
                      +{HOTSPOT_POINTS} learning points credited
                    </p>
                  </div>
                ) : (
                  <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-4 text-xs text-[var(--cs-muted)] flex items-start gap-2">
                    <Target className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                    <span>
                      Click any highlighted phrase inside the message preview or a clue button above to reveal why it is suspicious.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* C. User Decision */}
            <div className="space-y-3 border-t border-[var(--cs-border)] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[var(--cs-ink)]">
                  What is your verdict on this communication?
                </p>
                <span className="font-mono text-[11px] text-[var(--cs-muted)]">
                  Correct verdict: +{VERDICT_POINTS} pts &middot; Each hotspot: +{HOTSPOT_POINTS} pts
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={currentScore.completed}
                  onClick={() => handleSubmitVerdict('safe')}
                  className={`cs-press flex items-center justify-center gap-2 rounded-md border px-5 py-3.5 text-sm font-semibold transition-colors ${
                    currentAttempt.verdict === 'safe'
                      ? currentScore.verdictCorrect
                        ? 'border-[var(--cs-sage-deep)] bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                        : 'border-[var(--cs-danger)] bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]'
                      : 'border-[var(--cs-border-strong)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:border-[var(--cs-sage-deep)] hover:bg-[var(--cs-sage-soft)] disabled:opacity-55'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  It&apos;s Safe.
                </button>
                <button
                  type="button"
                  disabled={currentScore.completed}
                  onClick={() => handleSubmitVerdict('scam')}
                  className={`cs-press flex items-center justify-center gap-2 rounded-md border px-5 py-3.5 text-sm font-semibold transition-colors ${
                    currentAttempt.verdict === 'scam'
                      ? currentScore.verdictCorrect
                        ? 'border-[var(--cs-sage-deep)] bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                        : 'border-[var(--cs-danger)] bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]'
                      : 'border-[var(--cs-border-strong)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:border-[var(--cs-danger)] hover:bg-[var(--cs-danger-soft)] disabled:opacity-55'
                  }`}
                >
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  It&apos;s a Scam.
                </button>
              </div>
            </div>

            {/* D. Instant Feedback */}
            {currentScore.completed && (
              <div
                role="status"
                className={`cs-fade-slide rounded-md border p-5 space-y-4 ${
                  currentScore.verdictCorrect
                    ? 'border-[var(--cs-sage)] bg-[var(--cs-sage-soft)]'
                    : 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p
                      className={`cs-mono-label ${
                        currentScore.verdictCorrect
                          ? 'text-[var(--cs-sage-deep)]'
                          : 'text-[var(--cs-danger)]'
                      }`}
                    >
                      {currentScore.verdictCorrect
                        ? 'Correct Verdict — Well Spotted'
                        : 'Incorrect Verdict — Review the Clues'}
                      {' · '}Correct Answer:{' '}
                      {interactiveScenario.correctVerdict === 'scam'
                        ? "It's a Scam."
                        : "It's Safe."}
                    </p>
                    <p className="text-sm font-medium leading-relaxed text-[var(--cs-ink)]">
                      {interactiveScenario.verdictExplanation}
                    </p>
                  </div>
                  <div className="rounded border border-[var(--cs-border)] bg-[var(--cs-paper)] px-3 py-1.5 text-right shrink-0">
                    <p className="font-mono text-[10px] uppercase text-[var(--cs-muted)]">
                      Points Awarded
                    </p>
                    <p className="font-mono text-sm font-semibold tabular-nums text-[var(--cs-ink)]">
                      {currentScore.totalPoints} / {currentScore.maxPoints}
                    </p>
                  </div>
                </div>

                {/* Every Threat Indicator Explanation */}
                <div className="space-y-2 border-t border-[var(--cs-border)]/70 pt-3">
                  <p className="cs-mono-label text-[var(--cs-ink)]">
                    All Threat Indicators in This Scenario ({interactiveScenario.hotspots.length})
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {interactiveScenario.hotspots.map((hs) => (
                      <div
                        key={hs.id}
                        className="rounded border border-[var(--cs-border)] bg-[var(--cs-paper)] p-3 text-xs space-y-1"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--cs-ink)]">
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0 text-[var(--cs-danger)]"
                              aria-hidden="true"
                            />
                            {hs.label}
                          </span>
                          <span className="font-mono text-[10px] uppercase text-[var(--cs-muted)] shrink-0">
                            {hs.severity}
                          </span>
                        </div>
                        <p className="leading-relaxed text-[var(--cs-muted)]">
                          {hs.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Correct Actions to Take */}
                <div className="space-y-1.5 border-t border-[var(--cs-border)]/70 pt-3">
                  <p className="cs-mono-label text-[var(--cs-ink)]">Correct Action to Take</p>
                  <ul className="space-y-1 text-xs text-[var(--cs-ink)]">
                    {interactiveScenario.safeActions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-sage-deep)]"
                          aria-hidden="true"
                        />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="pt-1 text-[11px] font-medium text-[var(--cs-bronze-deep)]">
                    Official Verification Tip: {interactiveScenario.officialChannelHint}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cs-border)]/70 pt-3">
                  <p className="text-xs italic text-[var(--cs-ink)]">
                    Key Takeaway: {interactiveScenario.learningPoint}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextInteractiveScenario}
                    className="cs-btn-primary cs-press px-4 py-2 text-xs whitespace-nowrap shrink-0"
                  >
                    Next Scenario
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </GlassCard>

          {/* E. Final Learning Summary */}
          {suiteSummary.allCompleted && (
            <GlassCard className="cs-pop space-y-4 border-[var(--cs-sage)] bg-[var(--cs-sage-soft)] p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="cs-mono-label text-[var(--cs-sage-deep)]">
                    Final Learning Summary &middot; All 10 Scenarios Completed
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[var(--cs-ink)]">
                    You scored {suiteSummary.totalPoints} / {suiteSummary.maxPoints} points (
                    {suiteSummary.accuracyPercent}% verdict accuracy)
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--cs-ink)]">
                    You inspected {suiteSummary.hotspotsFound} of {suiteSummary.hotspotsTotal}{' '}
                    threat hotspots and correctly identified {suiteSummary.correctVerdicts} of{' '}
                    {suiteSummary.totalCount} scam communications.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetAllInteractive}
                  className="cs-btn-secondary cs-press px-3.5 py-2 text-xs whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Practice All Again
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3 text-xs text-[var(--cs-ink)]">
                <div className="rounded border border-[var(--cs-border)] bg-[var(--cs-paper)] p-3">
                  <p className="font-semibold">Pause Before Acting</p>
                  <p className="mt-0.5 text-[var(--cs-muted)]">
                    Scammers rely on 2-hour deadlines, midnight cutoffs, and fear of arrest. Always slow down and verify independently.
                  </p>
                </div>
                <div className="rounded border border-[var(--cs-border)] bg-[var(--cs-paper)] p-3">
                  <p className="font-semibold">Protect OTPs, PINs &amp; APKs</p>
                  <p className="mt-0.5 text-[var(--cs-muted)]">
                    Never enter a UPI PIN to receive money, never share OTPs, and never install APK or remote-control apps from messages.
                  </p>
                </div>
                <div className="rounded border border-[var(--cs-border)] bg-[var(--cs-paper)] p-3">
                  <p className="font-semibold">Use Official Channels</p>
                  <p className="mt-0.5 text-[var(--cs-muted)]">
                    Dial saved contact numbers, check official apps directly, and report suspected cyber fraud to 1930 or cybercrime.gov.in.
                  </p>
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      ) : (
        /* Preserved 6 Multi-Step Drills Mode */
        <div className="space-y-6">
          <div className="flex items-center justify-end">
            <span className="font-mono text-xs tabular-nums text-[var(--cs-sage-deep)] shrink-0">
              {completedDrillCount} / {ATTACK_SIMULATOR_SCENARIOS.length} completed
            </span>
          </div>

          <ProgressBar
            value={completedDrillCount}
            max={ATTACK_SIMULATOR_SCENARIOS.length}
            label="Multi-step drills progress"
            tone="sage"
          />

          <div
            role="tablist"
            aria-label="Cyber attack simulator drills"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {ATTACK_SIMULATOR_SCENARIOS.map((item) => {
              const active = item.id === drillScenario.id;
              const itemScore = scoreSimulatorScenario(item, selectedByScenario[item.id] || {});
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveDrillId(item.id)}
                  className={`cs-press flex flex-col justify-between gap-2 rounded-md border p-4 text-left transition-colors ${
                    active
                      ? 'border-[var(--cs-ink)] bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider ${
                        active ? 'text-[#A9C9A3]' : 'text-[var(--cs-bronze-deep)]'
                      }`}
                    >
                      {item.categoryLabel}
                    </span>
                    {itemScore.complete && (
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[10px] tabular-nums ${
                          active ? 'text-[#A9C9A3]' : 'text-[var(--cs-sage-deep)]'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {itemScore.correct}/{itemScore.total}
                      </span>
                    )}
                  </div>
                  <p className="font-display text-sm font-semibold">{item.shortTitle}</p>
                  <p
                    className={`text-xs leading-relaxed ${
                      active ? 'opacity-80' : 'text-[var(--cs-muted)]'
                    }`}
                  >
                    {item.summary}
                  </p>
                </button>
              );
            })}
          </div>

          <GlassCard key={drillScenario.id} className="cs-fade-slide space-y-6 p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--cs-border)] pb-4">
              <div className="space-y-1">
                <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
                  {drillScenario.difficulty} &middot; {drillScenario.fictionalNotice}
                </p>
                <h3 className="font-display text-xl font-semibold text-[var(--cs-ink)]">
                  {drillScenario.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleResetDrill}
                className="cs-btn-secondary cs-press px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Drill
              </button>
            </div>

            <div className="space-y-6">
              {drillScenario.steps.map((step, sIdx) => {
                const chosenId = scenarioSelections[step.id];
                const chosen = step.choices.find((c) => c.id === chosenId);

                return (
                  <div key={step.id} className="space-y-3">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] font-mono text-[11px] font-semibold text-[var(--cs-ink)]">
                        {sIdx + 1}
                      </span>
                      <div className="space-y-2 flex-1 min-w-0">
                        <p className="text-sm font-medium leading-relaxed text-[var(--cs-ink)]">
                          {step.prompt}
                        </p>
                        {step.snippet && (
                          <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3.5 py-2.5 font-mono text-xs text-[var(--cs-ink)] break-words">
                            {step.snippet}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-2 sm:pl-8">
                      {step.choices.map((choice) => {
                        const isPicked = chosenId === choice.id;
                        let cls =
                          'border-[var(--cs-border)] bg-[var(--cs-bg)]/60 text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)]';
                        if (isPicked && choice.isSafe) {
                          cls = 'border-[var(--cs-sage-deep)] bg-[var(--cs-sage-soft)] text-[var(--cs-ink)]';
                        } else if (isPicked && !choice.isSafe) {
                          cls = 'border-[var(--cs-danger)]/60 bg-[var(--cs-danger-soft)] text-[var(--cs-ink)]';
                        }
                        return (
                          <button
                            key={choice.id}
                            type="button"
                            onClick={() => handleChooseDrill(step.id, choice.id)}
                            className={`cs-press flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-left text-xs leading-relaxed transition-colors sm:text-[13px] ${cls}`}
                          >
                            <span>{choice.label}</span>
                            {isPicked &&
                              (choice.isSafe ? (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                              ) : (
                                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
                              ))}
                          </button>
                        );
                      })}
                    </div>

                    {chosen && (
                      <div
                        role="status"
                        className={`cs-fade-slide flex items-start gap-2.5 rounded-md border p-3.5 text-xs leading-relaxed sm:ml-8 ${
                          chosen.isSafe
                            ? 'border-[var(--cs-sage)] bg-[var(--cs-sage-soft)] text-[var(--cs-ink)]'
                            : 'border-[var(--cs-danger)]/40 bg-[var(--cs-danger-soft)] text-[var(--cs-ink)]'
                        }`}
                      >
                        {chosen.isSafe ? (
                          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                        ) : (
                          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
                        )}
                        <div>
                          <p className="font-semibold">
                            {chosen.isSafe ? 'Safe decision' : 'Risky decision — try again'}
                          </p>
                          <p className="mt-0.5 text-[var(--cs-muted)]">{chosen.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {drillScore.complete && (
              <div className="cs-pop flex flex-col gap-4 rounded-md border border-[var(--cs-sage)] bg-[var(--cs-sage-soft)] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="cs-mono-label text-[var(--cs-sage-deep)]">
                    Exercise Complete &middot; {drillScore.correct}/{drillScore.total} Safe Decisions ({drillScore.percent}%)
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--cs-ink)]">
                    {drillScenario.takeaway}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleNextDrill}
                  className="cs-btn-primary cs-press px-4 py-2 text-xs whitespace-nowrap shrink-0"
                >
                  Next Scenario
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}
