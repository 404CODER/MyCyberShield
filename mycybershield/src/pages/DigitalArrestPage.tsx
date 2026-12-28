import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  HelpCircle,
  MessageSquareWarning,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { ASSETS, DIGITAL_ARREST_BRANCHES } from '../data/cybershieldData';
import {
  EXTRA_DIGITAL_ARREST_SCENARIOS,
  type DigitalArrestScenarioPack,
} from '../data/digitalArrestScenarios';
import type { DigitalArrestBranchChoice, QuizResultRecord } from '../types/cybershield';
import { GlassCard, ModuleHeroBanner } from '../components/CyberUI';
import {
  DigitalArrestQuizSection,
  EmergencyResponseSection,
  ScamTimelineSection,
  UnderstandingDigitalArrestSection,
  WarningSignsSection,
} from '../components/digitalArrest/DigitalArrestSubsections';

type DigitalArrestTab =
  | 'understanding'
  | 'timeline'
  | 'simulation'
  | 'warnings'
  | 'emergency'
  | 'quiz';

interface DigitalArrestPageProps {
  completedIds: string[];
  onCompleteSimulation: (simulationId: string, xpEarned: number) => void;
  onSaveQuizResult: (result: Omit<QuizResultRecord, 'ownerUid' | 'createdAt'>) => void;
}

interface DecisionRecord {
  stepLabel: string;
  key: 'A' | 'B' | 'C';
  choiceLabel: string;
  verdict: DigitalArrestBranchChoice['verdict'];
  explanation: string;
  tacticHighlighted: string;
}

const TABS: Array<{
  id: DigitalArrestTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'understanding', label: '1. Understanding', icon: BookOpen },
  { id: 'timeline', label: '2. How It Works', icon: Clock },
  { id: 'simulation', label: '3. Call Simulation', icon: PhoneCall },
  { id: 'warnings', label: '4. Warning Signs', icon: ShieldAlert },
  { id: 'emergency', label: '5. What To Do', icon: ClipboardCheck },
  { id: 'quiz', label: '6. Safety Quiz', icon: HelpCircle },
];

export function DigitalArrestPage({
  completedIds,
  onCompleteSimulation,
  onSaveQuizResult,
}: DigitalArrestPageProps) {
  const [activeTab, setActiveTab] = useState<DigitalArrestTab>('understanding');

  const scenarioPacks: DigitalArrestScenarioPack[] = [
    {
      id: 'classic-police',
      title: 'Fake Police / Courier Digital Arrest Call',
      badge: 'Fictional · Classic Script',
      shortDesc: 'An unsolicited call accuses you of an illegal shipment and escalates to a video-call threat.',
      scammerGoal: 'Keep you frightened and isolated on the line until you share ID numbers or send a "verification deposit".',
      startNodeId: 'call_1',
      nodes: DIGITAL_ARREST_BRANCHES,
    },
    ...EXTRA_DIGITAL_ARREST_SCENARIOS,
  ];

  // Branching fictional simulation state
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('classic-police');
  const activeScenarioPack =
    scenarioPacks.find((s) => s.id === selectedScenarioId) || scenarioPacks[0];

  const [currentNodeId, setCurrentNodeId] = useState<string>(activeScenarioPack.startNodeId);
  const [pendingChoice, setPendingChoice] = useState<DigitalArrestBranchChoice | null>(null);
  const [history, setHistory] = useState<DecisionRecord[]>([]);
  const [debrief, setDebrief] = useState<{ score: number; summary: string } | null>(null);

  const node =
    activeScenarioPack.nodes[currentNodeId] ||
    activeScenarioPack.nodes[activeScenarioPack.startNodeId];
  const simDone = completedIds.includes('digital-arrest-core');

  const handleSwitchScenario = (pack: DigitalArrestScenarioPack) => {
    setSelectedScenarioId(pack.id);
    setCurrentNodeId(pack.startNodeId);
    setPendingChoice(null);
    setHistory([]);
    setDebrief(null);
  };

  const handleSelectChoice = (choice: DigitalArrestBranchChoice) => {
    if (pendingChoice || debrief) return;
    setPendingChoice(choice);
    setHistory((prev) => [
      ...prev,
      {
        stepLabel: node.stepLabel,
        key: choice.key,
        choiceLabel: choice.label,
        verdict: choice.verdict,
        explanation: choice.explanation,
        tacticHighlighted: node.tacticHighlighted,
      },
    ]);
  };

  const handleAdvanceSimulation = () => {
    if (!pendingChoice) return;
    if (pendingChoice.nextNodeId && activeScenarioPack.nodes[pendingChoice.nextNodeId]) {
      setCurrentNodeId(pendingChoice.nextNodeId);
      setPendingChoice(null);
    } else {
      const score = pendingChoice.scoreValue;
      setDebrief({ score, summary: pendingChoice.explanation });
      setPendingChoice(null);
      onCompleteSimulation('digital-arrest-core', score >= 75 ? 80 : 35);
    }
  };

  const handleRestartSimulation = () => {
    setCurrentNodeId(activeScenarioPack.startNodeId);
    setPendingChoice(null);
    setHistory([]);
    setDebrief(null);
  };

  const goToTab = (tab: DigitalArrestTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8 pb-12">
      <ModuleHeroBanner
        imageSrc={ASSETS.digitalArrest}
        imageAlt="Smartphone protected by calm blue and purple security rings representing resistance to impersonation calls"
        kicker="Module 02 · Citizen Awareness Guide"
        title="Digital Arrest Scam Awareness"
        description="Learn how scammers impersonate police, CBI, ED, TRAI, customs officers, and government officials using fake notices and video-call threats—and practice responding calmly without sharing money or details."
      >
        <button
          type="button"
          onClick={() => goToTab('simulation')}
          className="inline-flex items-center gap-2 rounded-md bg-[#A9C9A3] px-5 py-2.5 text-sm font-semibold text-[#171A19] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <PhoneCall className="h-4 w-4" aria-hidden="true" />
          Open Call Simulation
        </button>
        {simDone && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A9C9A3]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Simulation Completed
          </span>
        )}
      </ModuleHeroBanner>

      {/* Clean horizontal underline tab bar */}
      <nav
        aria-label="Digital arrest awareness sections"
        className="flex gap-1 overflow-x-auto border-b border-[var(--cs-border)] pb-px"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                active
                  ? 'border-[var(--cs-bronze)] text-[var(--cs-bronze-deep)]'
                  : 'border-transparent text-[var(--cs-muted)] hover:border-[var(--cs-border)] hover:text-[var(--cs-ink)]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Active section content */}
      {activeTab === 'understanding' && (
        <UnderstandingDigitalArrestSection onNext={() => goToTab('timeline')} />
      )}

      {activeTab === 'timeline' && (
        <ScamTimelineSection onNext={() => goToTab('simulation')} />
      )}

      {activeTab === 'simulation' && (
        <div className="space-y-6">
          {/* Explicit fictional awareness disclaimer */}
          <div className="flex items-start gap-3 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-bronze-deep)]">
                Fictional Awareness Exercise — Not a Real Call
              </p>
              <p className="text-xs leading-relaxed text-[var(--cs-ink)] sm:text-sm">
                All scenarios below are strictly fictional and educational. No calls are placed, your camera is never accessed, and no real government authority is imitated.
              </p>
            </div>
          </div>

          {/* Multi-scenario selector */}
          <div className="grid gap-3 md:grid-cols-3">
            {scenarioPacks.map((pack) => {
              const active = pack.id === selectedScenarioId;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => handleSwitchScenario(pack)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-muted)] hover:border-[var(--cs-border-strong)]'
                  }`}
                >
                  <p className="text-[11px] font-medium text-[var(--cs-bronze-deep)]">{pack.badge}</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--cs-ink)]">{pack.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--cs-muted)]">{pack.shortDesc}</p>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-3 text-xs text-[var(--cs-muted)]">
            <strong className="text-[var(--cs-ink)]">Scammer&rsquo;s Goal in This Scenario:</strong>{' '}
            {activeScenarioPack.scammerGoal}
          </div>

          <GlassCard className="space-y-6 p-6 sm:p-8">
            {debrief ? (
              <div className="cs-fade-slide space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--cs-border)] pb-5">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[var(--cs-bronze-deep)]">Simulation Debrief</p>
                    <h2 className="text-2xl font-semibold text-[var(--cs-ink)]">
                      {debrief.score >= 75
                        ? 'You responded safely and stopped the scam script'
                        : 'Key takeaway: disconnect before sharing details or funds'}
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
                      {debrief.score}/100
                    </p>
                    <p className="text-xs text-[var(--cs-muted)]">Safety Response Score</p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--cs-ink)] sm:text-base">
                  {debrief.summary}
                </p>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[var(--cs-ink)]">
                    Your Decisions & Tactics Encountered
                  </h3>
                  {history.map((item, idx) => (
                    <div
                      key={`${item.stepLabel}-${idx}`}
                      className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--cs-bronze-deep)]">
                          {item.stepLabel} · Option {item.key}: {item.choiceLabel}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            item.verdict === 'safe'
                              ? 'text-[var(--cs-sage-deep)]'
                              : item.verdict === 'caution'
                              ? 'text-[var(--cs-bronze-deep)]'
                              : 'text-[var(--cs-danger)]'
                          }`}
                        >
                          {item.verdict === 'safe'
                            ? 'Safe Response'
                            : item.verdict === 'caution'
                            ? 'Risk Remains'
                            : 'Unsafe Response'}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{item.explanation}</p>
                      <p className="text-xs text-[var(--cs-muted)]">
                        Tactic highlighted: {item.tacticHighlighted}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleRestartSimulation}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-ink)] hover:border-[var(--cs-bronze)] whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Replay Simulation
                  </button>
                  <button
                    type="button"
                    onClick={() => goToTab('warnings')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    Review Warning Signs
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <div key={node.id} className="cs-fade-slide space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cs-border)] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
                      {node.channel === 'Video Call' ? (
                        <Video className="h-5 w-5" aria-hidden="true" />
                      ) : node.channel === 'Messaging Notice' ? (
                        <MessageSquareWarning className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <PhoneCall className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <p className="font-mono text-xs font-medium text-[var(--cs-bronze-deep)]">
                        {node.stepLabel}
                      </p>
                      <h2 className="text-lg font-semibold text-[var(--cs-ink)]">
                        Fictional Incoming {node.channel}
                      </h2>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[var(--cs-muted)]">{node.callerLabel}</span>
                    {history.length > 0 && (
                      <button
                        type="button"
                        onClick={handleRestartSimulation}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] px-2.5 py-1 text-xs text-[var(--cs-muted)] hover:border-[var(--cs-bronze)] hover:text-[var(--cs-ink)] whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Fictional call transcript box */}
                <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-5 space-y-3 sm:p-6">
                  <p className="text-base font-medium leading-relaxed text-[var(--cs-ink)] sm:text-lg">
                    “{node.fictionalQuote}”
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{node.contextNote}</p>
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-bronze-deep)]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Manipulation tactic: {node.tacticHighlighted}
                  </p>
                </div>

                {/* Three choices A / B / C */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-muted)]">
                    Choose how you would respond
                  </p>
                  <div className="grid gap-3">
                    {node.choices.map((choice) => {
                      const isSelected = pendingChoice?.key === choice.key;
                      let cardStyle =
                        'border-[var(--cs-border)] bg-[var(--cs-surface)] hover:border-[var(--cs-bronze)] hover:bg-[var(--cs-surface)]';
                      if (pendingChoice) {
                        if (isSelected) {
                          cardStyle =
                            choice.verdict === 'safe'
                              ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                              : choice.verdict === 'caution'
                              ? 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]'
                              : 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)]';
                        } else {
                          cardStyle = 'border-[var(--cs-border)] bg-[var(--cs-surface)] opacity-60';
                        }
                      }

                      return (
                        <button
                          key={choice.key}
                          type="button"
                          disabled={Boolean(pendingChoice)}
                          onClick={() => handleSelectChoice(choice)}
                          className={`flex items-start gap-4 rounded-xl border p-4 text-left transition-colors sm:p-5 ${cardStyle}`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] font-mono text-xs font-semibold text-[var(--cs-bronze-deep)]">
                            {choice.key}
                          </span>
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-[var(--cs-ink)] sm:text-base">
                              {choice.label}
                            </p>
                            <p className="text-xs leading-relaxed text-[var(--cs-muted)] sm:text-sm">
                              {choice.subtext}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Immediate safe/unsafe feedback after selection */}
                {pendingChoice && (
                  <div className="cs-fade-slide space-y-4">
                    <div
                      className={`flex items-start gap-3 rounded-xl border p-4 sm:p-5 ${
                        pendingChoice.verdict === 'safe'
                          ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                          : pendingChoice.verdict === 'caution'
                          ? 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                          : 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]'
                      }`}
                    >
                      {pendingChoice.verdict === 'safe' ? (
                        <PhoneOff className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                      ) : (
                        <AlertTriangle
                          className={`mt-0.5 h-5 w-5 shrink-0 ${
                            pendingChoice.verdict === 'caution'
                              ? 'text-[var(--cs-bronze-deep)]'
                              : 'text-[var(--cs-danger)]'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <div className="space-y-1">
                        <p className="text-sm font-semibold">
                          {pendingChoice.verdict === 'safe'
                            ? 'Safe response — you broke the coercion cycle'
                            : pendingChoice.verdict === 'caution'
                            ? 'Caution — staying engaged keeps you exposed'
                            : 'Unsafe response — why this puts you at risk'}
                        </p>
                        <p className="text-sm leading-relaxed opacity-95">
                          {pendingChoice.explanation}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleAdvanceSimulation}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
                      >
                        {pendingChoice.nextNodeId
                          ? 'Continue to Next Stage'
                          : 'View Debrief & Score'}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {activeTab === 'warnings' && (
        <WarningSignsSection onNext={() => goToTab('emergency')} />
      )}

      {activeTab === 'emergency' && (
        <EmergencyResponseSection onNext={() => goToTab('quiz')} />
      )}

      {activeTab === 'quiz' && (
        <DigitalArrestQuizSection onSaveQuizResult={onSaveQuizResult} />
      )}
    </div>
  );
}
