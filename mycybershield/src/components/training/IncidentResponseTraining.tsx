import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Landmark,
  PhoneCall,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { CYBER_RESPONSE_TRAINING_SCENARIOS } from '../../data/responseTrainingData';
import { getVerifiedDestination } from '../../data/incidentRoutingData';
import { GlassCard, ProgressBar } from '../CyberUI';

export function IncidentResponseTraining() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const scenario = CYBER_RESPONSE_TRAINING_SCENARIOS[activeIndex];
  const chosenId = answers[scenario.id] || null;
  const chosenChoice = useMemo(
    () => scenario.choices.find((c) => c.id === chosenId) || null,
    [chosenId, scenario]
  );

  const completedCount = CYBER_RESPONSE_TRAINING_SCENARIOS.filter((s) => Boolean(answers[s.id])).length;
  const correctCount = CYBER_RESPONSE_TRAINING_SCENARIOS.filter((s) => {
    const picked = answers[s.id];
    return Boolean(picked && s.choices.some((c) => c.id === picked && c.isCorrect));
  }).length;

  const primaryDest = getVerifiedDestination(scenario.officialDestinationId);
  const secondaryDest = scenario.secondaryDestinationId
    ? getVerifiedDestination(scenario.secondaryDestinationId)
    : null;

  const handleSelectChoice = (choiceId: string) => {
    if (chosenId) return;
    setAnswers((prev) => ({ ...prev, [scenario.id]: choiceId }));
  };

  const handleResetScenario = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[scenario.id];
      return next;
    });
  };

  const handleResetAll = () => {
    setAnswers({});
    setActiveIndex(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 max-w-2xl">
          <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
            Fictional Educational Drills · All 10 Incident Scenarios
          </p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
            Cyber Incident Response Training
          </h2>
          <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
            Practise choosing the right response and official Indian reporting destination for realistic fictional incidents. Every scenario is purely educational.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-xs tabular-nums text-[var(--cs-sage-deep)]">
            {correctCount}/{completedCount || 0} accurate
          </span>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] px-3 py-1.5 text-xs font-medium text-[var(--cs-muted)] hover:text-[var(--cs-ink)] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset All
          </button>
        </div>
      </div>

      <ProgressBar
        value={completedCount}
        max={CYBER_RESPONSE_TRAINING_SCENARIOS.length}
        label={`Training progress (${completedCount} of ${CYBER_RESPONSE_TRAINING_SCENARIOS.length} scenarios completed)`}
        tone="emerald"
      />

      {/* 10 Scenario Picker Grid */}
      <div
        role="tablist"
        aria-label="Cyber incident response training scenarios"
        className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5"
      >
        {CYBER_RESPONSE_TRAINING_SCENARIOS.map((item, idx) => {
          const active = idx === activeIndex;
          const picked = answers[item.id];
          const gotRight = Boolean(picked && item.choices.some((c) => c.id === picked && c.isCorrect));

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveIndex(idx)}
              className={`cs-press flex flex-col justify-between gap-1.5 rounded-md border p-3 text-left transition-colors ${
                active
                  ? 'border-[var(--cs-ink)] bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                  : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface)]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider">
                <span className={active ? 'text-[#A9C9A3]' : 'text-[var(--cs-bronze-deep)]'}>
                  {String(item.number).padStart(2, '0')} · {item.categoryLabel}
                </span>
                {picked && (
                  <span className={gotRight ? (active ? 'text-[#A9C9A3]' : 'text-[var(--cs-sage-deep)]') : 'text-[#D9827B]'}>
                    {gotRight ? 'OK' : 'Review'}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold leading-snug">{item.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Fictional Scenario Card */}
      <GlassCard className="space-y-6 p-6 sm:p-7">
        <div className="flex flex-col gap-3 border-b border-[var(--cs-border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5 max-w-3xl">
            <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
              Scenario {scenario.number} of 10 · Fictional Educational Example
            </p>
            <h3 className="font-display text-xl font-semibold text-[var(--cs-ink)]">
              {scenario.title}
            </h3>
          </div>
          {chosenId && (
            <button
              type="button"
              onClick={handleResetScenario}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)] px-3 py-1.5 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Try Again
            </button>
          )}
        </div>

        <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]/65 p-4 text-sm leading-relaxed text-[var(--cs-ink)]">
          {scenario.fictionalSituation}
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-[var(--cs-ink)]">{scenario.prompt}</p>
          <div className="space-y-2.5">
            {scenario.choices.map((choice, idx) => {
              const selected = choice.id === chosenId;
              const revealedCorrect = Boolean(chosenId && choice.isCorrect);
              const revealedWrong = Boolean(selected && !choice.isCorrect);

              let cls =
                'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface)]/50';
              if (revealedCorrect) {
                cls = 'border-[var(--cs-sage-deep)]/45 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]';
              } else if (revealedWrong) {
                cls = 'border-[#8B332E]/40 bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]';
              }

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={Boolean(chosenId)}
                  onClick={() => handleSelectChoice(choice.id)}
                  className={`flex w-full items-start gap-3 rounded-md border p-4 text-left text-sm transition-colors disabled:cursor-default ${cls}`}
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/25 font-mono text-xs font-semibold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1 leading-relaxed text-[var(--cs-ink)]">{choice.label}</span>
                  {revealedCorrect && (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                  )}
                  {revealedWrong && (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Evaluation & Official Destination Feedback */}
        {chosenChoice && (
          <div className="space-y-5 border-t border-[var(--cs-border)] pt-5" aria-live="polite">
            <div
              className={`rounded-md border p-4 text-sm leading-relaxed ${
                chosenChoice.isCorrect
                  ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                  : 'border-[var(--cs-bronze)]/50 bg-[var(--cs-bronze-soft)]'
              }`}
            >
              <p className="font-semibold text-[var(--cs-ink)]">
                {chosenChoice.isCorrect
                  ? 'Correct response — well handled.'
                  : 'Safer option highlighted above.'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--cs-ink)]">
                {chosenChoice.feedback}
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="space-y-2">
                <p className="cs-mono-label text-[var(--cs-bronze-deep)]">Immediate Safety Steps</p>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--cs-ink)]">
                  {scenario.immediateSafetySteps.map((step) => (
                    <li key={step} className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="cs-mono-label text-[var(--cs-bronze-deep)]">Evidence to Preserve</p>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--cs-ink)]">
                  {scenario.evidenceToPreserve.map((ev) => (
                    <li key={ev} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <p className="cs-mono-label text-[var(--cs-sage-deep)]">Official Reporting Destination</p>
                {primaryDest && (
                  <a
                    href={primaryDest.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col gap-1 rounded-md border border-[var(--cs-border-strong)] bg-[var(--cs-bg)] p-3 text-xs transition-colors hover:border-[var(--cs-ink)]"
                  >
                    <span className="inline-flex items-center justify-between gap-2 font-semibold text-[var(--cs-ink)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Landmark className="h-3.5 w-3.5 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                        {primaryDest.name}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[10px] text-[var(--cs-sage-deep)]">
                      {primaryDest.domain} · {primaryDest.kind === 'government' ? 'Government Portal' : 'Official Platform'}
                    </span>
                  </a>
                )}

                {secondaryDest && (
                  <a
                    href={secondaryDest.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] px-3 py-2 text-[11px] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)]"
                  >
                    <span className="truncate">
                      {secondaryDest.name} <span className="font-mono text-[var(--cs-muted)]">({secondaryDest.domain})</span>
                    </span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                )}

                <div className="flex flex-wrap gap-2">
                  {scenario.show1930 && (
                    <a
                      href="tel:1930"
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#8B332E] px-3 py-1.5 text-[11px] font-semibold text-[#F4F0E8] hover:bg-[#722824]"
                    >
                      <PhoneCall className="h-3 w-3" aria-hidden="true" />
                      Call 1930
                    </a>
                  )}
                  {scenario.show112 && (
                    <a
                      href="tel:112"
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#8B332E]/40 bg-[var(--cs-danger-soft)] px-3 py-1.5 text-[11px] font-semibold text-[var(--cs-danger)]"
                    >
                      <PhoneCall className="h-3 w-3" aria-hidden="true" />
                      Call 112
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-[var(--cs-border)] pt-4">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % CYBER_RESPONSE_TRAINING_SCENARIOS.length)
                }
                className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cs-ink)] px-5 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {activeIndex < CYBER_RESPONSE_TRAINING_SCENARIOS.length - 1
                  ? 'Next Scenario'
                  : 'Back to Scenario 1'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
