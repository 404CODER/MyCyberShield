import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  ClipboardList,
  Compass,
  ExternalLink,
  HelpCircle,
  Info,
  Landmark,
  Lock,
  PhoneCall,
  SearchCheck,
  ShieldCheck,
} from 'lucide-react';
import {
  getVerifiedDestination,
  type IncidentCategoryRoute,
  type VerifiedDestination,
} from '../../data/incidentRoutingData';
import type { DetailedIncidentGuide } from '../../data/incidentReportingGuides';
import { GlassCard } from '../CyberUI';

interface IncidentGuidePanelProps {
  category: IncidentCategoryRoute;
  guide: DetailedIncidentGuide;
  checkedEvidence: Record<string, boolean>;
  onToggleEvidence: (key: string) => void;
}

function DestinationLinkCard({
  destination,
  emphasized = false,
  customLabel,
}: {
  destination: VerifiedDestination;
  emphasized?: boolean;
  customLabel?: string;
}) {
  const isGov = destination.kind === 'government';

  return (
    <div
      className={`flex flex-col justify-between gap-4 rounded-md border p-4 ${
        emphasized
          ? 'border-[var(--cs-ink)]/25 bg-[var(--cs-bg)]'
          : 'border-[var(--cs-border)] bg-[var(--cs-paper)]'
      }`}
    >
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span
            className={`inline-flex items-center gap-1.5 font-mono uppercase tracking-wider ${
              isGov ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-bronze-deep)]'
            }`}
          >
            <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
            {isGov ? 'Official Government Portal' : 'Official Platform Support'}
          </span>
          <span className="font-mono text-[var(--cs-muted)]">{destination.domain}</span>
        </div>
        <h5 className="font-display text-sm font-semibold text-[var(--cs-ink)]">
          {destination.name}
        </h5>
        <p className="text-[11px] font-medium text-[var(--cs-muted-subtle)]">
          {destination.authority}
        </p>
        <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{destination.purpose}</p>
      </div>

      <a
        href={destination.url}
        target="_blank"
        rel="noopener noreferrer"
        className={
          emphasized
            ? 'inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] transition-opacity hover:opacity-90'
            : 'inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-md border border-[var(--cs-border-strong)] bg-[var(--cs-surface)] px-3.5 py-2 text-xs font-medium text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-ink)]'
        }
      >
        <span>{customLabel || destination.ctaLabel}</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </a>
    </div>
  );
}

const GUIDE_SECTIONS = [
  { id: 'understand', label: '1. What happened?' },
  { id: 'immediate', label: '2. Do immediately' },
  { id: 'prepare', label: '3. Keep ready' },
  { id: 'steps', label: '4. How to report?' },
  { id: 'where', label: '5. Where to report?' },
  { id: 'after', label: '6. After reporting' },
] as const;

export function IncidentGuidePanel({
  category,
  guide,
  checkedEvidence,
  onToggleEvidence,
}: IncidentGuidePanelProps) {
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activePlatformTab, setActivePlatformTab] = useState<'google' | 'instagram' | 'facebook' | 'whatsapp'>('google');

  const primaryDest = getVerifiedDestination(category.primaryDestinationId);
  const secondaryDests = category.secondaryDestinationIds
    .map((id) => getVerifiedDestination(id))
    .filter((d): d is VerifiedDestination => d !== null);

  const trackingDest = guide.afterReporting.trackingDestinationId
    ? getVerifiedDestination(guide.afterReporting.trackingDestinationId)
    : null;

  const toggleStep = (stepNumber: number) => {
    const key = `${category.id}-${stepNumber}`;
    setCompletedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const doneCount = guide.navigationSteps.filter(
    (s) => completedSteps[`${category.id}-${s.stepNumber}`]
  ).length;

  const activePlatform = guide.platformRecoveryGuides?.find((p) => p.id === activePlatformTab)
    || guide.platformRecoveryGuides?.[0];
  const activePlatformDest = activePlatform
    ? getVerifiedDestination(activePlatform.destinationId)
    : null;

  const scrollToSection = (sectionKey: string) => {
    const el = document.getElementById(`guide-${category.id}-${sectionKey}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <GlassCard className="space-y-7 p-5 sm:p-7">
      {/* Top Tutorial Header */}
      <div className="space-y-4 border-b border-[var(--cs-border)] pb-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cs-muted)]">
              <span className="font-mono uppercase tracking-wider text-[var(--cs-bronze-deep)]">
                Category {category.code} · Step-by-Step Tutorial
              </span>
              {primaryDest && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[var(--cs-sage-deep)]">{primaryDest.domain}</span>
                </>
              )}
            </div>
            <h3 className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-[26px]">
              {guide.guideTitle}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
              {guide.officialPortalSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {category.call1930First && (
              <a
                href="tel:1930"
                className="cs-press inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#b91c1c] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#991b1b] whitespace-nowrap shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                Call 1930
              </a>
            )}
            {category.show112Emergency && (
              <a
                href="tel:112"
                className="cs-press inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-[#b91c1c]/45 bg-[#b91c1c]/12 px-4 py-2 text-xs font-bold text-[#991b1b] dark:text-[#fca5a5] hover:bg-[#b91c1c]/20 whitespace-nowrap shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                Call 112 (Emergency)
              </a>
            )}
            {primaryDest && (
              <a
                href={primaryDest.url}
                target="_blank"
                rel="noopener noreferrer"
                className="cs-press inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Open Official Reporting Website
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Section Jump Bar & Educational Notice */}
        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Guide sections" className="flex flex-wrap gap-1.5">
            {GUIDE_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]/70 px-3 py-1.5 text-[11px] font-medium text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface)] whitespace-nowrap"
              >
                {sec.label}
              </button>
            ))}
          </nav>
          <span className="font-mono text-[11px] tabular-nums text-[var(--cs-sage-deep)]">
            {doneCount}/{guide.navigationSteps.length} steps checked off locally
          </span>
        </div>

        {category.urgentWarning && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-md border border-[#8B332E]/35 bg-[var(--cs-danger-soft)] p-4 text-xs leading-relaxed text-[var(--cs-ink)]"
          >
            <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
            <span>{category.urgentWarning}</span>
          </div>
        )}

        {category.privacyReminder && (
          <div className="flex items-start gap-3 rounded-md border border-[var(--cs-bronze)]/45 bg-[var(--cs-bronze-soft)] p-4 text-xs leading-relaxed text-[var(--cs-ink)]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <span>{category.privacyReminder}</span>
          </div>
        )}
      </div>

      {/* SECTION 1: Understand the Incident */}
      <div
        id={`guide-${category.id}-understand`}
        className="scroll-mt-24 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-bronze-deep)]">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div>
            <p className="cs-mono-label text-[var(--cs-bronze-deep)]">Part 1</p>
            <h4 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              What happened?
            </h4>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-sm leading-relaxed text-[var(--cs-ink)]">
              {guide.understand.explanation}
            </p>
            <div className="space-y-2 rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-4">
              <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                Simple examples to check if this fits your situation
              </p>
              <ul className="space-y-2 text-xs leading-relaxed text-[var(--cs-muted)]">
                {guide.understand.simpleExamples.map((ex) => (
                  <li key={ex} className="flex items-start gap-2">
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <div className="rounded-md border border-[var(--cs-bronze)]/35 bg-[var(--cs-bronze-soft)]/60 p-4 space-y-2">
              <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
                When to call 1930 or 112
              </p>
              <p className="text-xs leading-relaxed text-[var(--cs-ink)]">
                {guide.understand.whenToCall1930Or112}
              </p>
            </div>
            {category.distinctionNote && (
              <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]/70 p-4 text-xs leading-relaxed text-[var(--cs-ink)]">
                {category.distinctionNote}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: What should I do immediately? */}
      <div
        id={`guide-${category.id}-immediate`}
        className="scroll-mt-24 space-y-4 border-t border-[var(--cs-border)] pt-6"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#b91c1c]/35 bg-[#b91c1c]/12 text-[#b91c1c]">
            <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div>
            <p className="cs-mono-label text-[#b91c1c] dark:text-[#fca5a5]">Part 2 · Urgent First Response</p>
            <h4 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              What should I do immediately?
            </h4>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {category.safetyPrecautions.map((precaution, idx) => (
            <div
              key={precaution}
              className="flex items-start gap-3 rounded-lg border border-[#b91c1c]/25 bg-[#b91c1c]/[0.05] p-4"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#b91c1c] font-mono text-xs font-bold text-white">
                {idx + 1}
              </span>
              <p className="text-xs leading-relaxed text-[var(--cs-ink)]">{precaution}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: What should I keep ready? */}
      <div
        id={`guide-${category.id}-prepare`}
        className="scroll-mt-24 space-y-5 border-t border-[var(--cs-border)] pt-6"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-sage-deep)]">
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div>
            <p className="cs-mono-label text-[var(--cs-sage-deep)]">Part 3</p>
            <h4 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              What should I keep ready?
            </h4>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
          {guide.beforeOpening.intro}
        </p>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <h5 className="text-xs font-semibold uppercase tracking-wide text-[var(--cs-ink)]">
              Documents &amp; information to gather
            </h5>
            <ul className="space-y-2.5 text-xs leading-relaxed text-[var(--cs-muted)]">
              {guide.beforeOpening.itemsToPrepare.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 lg:col-span-6">
            <h5 className="text-xs font-semibold uppercase tracking-wide text-[var(--cs-ink)]">
              Where to find these details
            </h5>
            <div className="space-y-2.5">
              {guide.beforeOpening.whereToFindHints.map((hint) => (
                <div
                  key={hint.label}
                  className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-3.5 space-y-1"
                >
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--cs-ink)]">
                    <SearchCheck className="h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                    {hint.label}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                    {hint.whereToFind}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Optional Local Evidence Checklist */}
        <div className="space-y-3 rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]/45 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[var(--cs-ink)]">
                Optional Local Preparation Checklist ({category.shortTitle})
              </p>
              <p className="text-[11px] text-[var(--cs-muted)]">
                Tick items off locally while preparing. Nothing is uploaded or submitted from CyberShield.
              </p>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-[var(--cs-sage-deep)]">
              {category.evidenceChecklist.filter((i) => checkedEvidence[i.id]).length}/
              {category.evidenceChecklist.length} ready
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {category.evidenceChecklist.map((item) => {
              const checked = Boolean(checkedEvidence[item.id]);
              return (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-3 text-xs transition-colors ${
                    checked
                      ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-paper)] hover:border-[var(--cs-border-strong)]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleEvidence(item.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#345631]"
                  />
                  <span className="space-y-0.5">
                    <span className="block font-medium text-[var(--cs-ink)]">{item.label}</span>
                    <span className="block text-[11px] text-[var(--cs-muted)]">{item.hint}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 3: Step-by-Step Website Navigation */}
      <div
        id={`guide-${category.id}-steps`}
        className="scroll-mt-24 space-y-5 border-t border-[var(--cs-border)] pt-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <div>
              <p className="cs-mono-label text-[var(--cs-bronze-deep)]">Part 4 · Visual Step Cards</p>
              <h4 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
                How to report?
              </h4>
            </div>
          </div>

          <p className="inline-flex items-center gap-1.5 text-[11px] text-[var(--cs-muted)]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            Verified option names only — no fake portal screenshots.
          </p>
        </div>

        {/* Numbered Instruction Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          {guide.navigationSteps.map((step) => {
            const checked = Boolean(completedSteps[`${category.id}-${step.stepNumber}`]);
            return (
              <article
                key={step.stepNumber}
                className={`flex flex-col justify-between gap-3 rounded-md border p-4 transition-colors ${
                  checked
                    ? 'border-[var(--cs-sage-deep)]/45 bg-[var(--cs-sage-soft)]/50'
                    : 'border-[var(--cs-border)] bg-[var(--cs-paper)]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                          checked
                            ? 'bg-[var(--cs-sage-deep)] text-[#F4F0E8]'
                            : 'bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                        }`}
                      >
                        {step.stepNumber}
                      </span>
                      <div>
                        {step.portalLabel && (
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--cs-muted-subtle)]">
                            {step.portalLabel}
                          </p>
                        )}
                        <h5 className="font-display text-sm font-semibold leading-snug text-[var(--cs-ink)]">
                          {step.title}
                        </h5>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleStep(step.stepNumber)}
                      aria-pressed={checked}
                      className={`rounded-md border px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                        checked
                          ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                          : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
                      }`}
                    >
                      {checked ? 'Done' : 'Mark'}
                    </button>
                  </div>

                  {step.highlightedOption && (
                    <div className="rounded-md border border-[var(--cs-bronze)]/35 bg-[var(--cs-bronze-soft)]/55 px-3 py-2 text-[11px] font-medium text-[var(--cs-ink)]">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--cs-bronze-deep)] mr-1.5">
                        Look for:
                      </span>
                      {step.highlightedOption}
                    </div>
                  )}

                  <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                    {step.instruction}
                  </p>

                  {step.fieldsToEnter && step.fieldsToEnter.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--cs-muted-subtle)]">
                        Information you may need to enter
                      </p>
                      <ul className="space-y-1 text-[11px] text-[var(--cs-ink)]">
                        {step.fieldsToEnter.map((field) => (
                          <li key={field} className="flex items-start gap-1.5">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--cs-bronze-deep)]" />
                            <span>{field}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {step.tip && (
                  <p className="border-t border-[var(--cs-border)] pt-2.5 text-[11px] leading-relaxed text-[var(--cs-sage-deep)]">
                    <strong className="font-semibold">Tip:</strong> {step.tip}
                  </p>
                )}
              </article>
            );
          })}
        </div>

        {/* Dedicated Platform Recovery Sub-Guides (Category H: Hacked Accounts) */}
        {guide.platformRecoveryGuides && guide.platformRecoveryGuides.length > 0 && activePlatform && (
          <div className="space-y-4 rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]/45 p-4 sm:p-5">
            <div className="space-y-1">
              <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
                Official Platform Recovery Walkthroughs
              </p>
              <p className="text-xs text-[var(--cs-muted)]">
                Pick the hacked account below to see exact official recovery steps from the platform itself.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {guide.platformRecoveryGuides.map((plat) => {
                const isSelected = plat.id === activePlatform.id;
                return (
                  <button
                    key={plat.id}
                    type="button"
                    onClick={() => setActivePlatformTab(plat.id)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'border-[var(--cs-ink)] bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                        : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)]'
                    }`}
                  >
                    {plat.platformName}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-7">
                <ol className="space-y-2.5">
                  {activePlatform.steps.map((txt, idx) => (
                    <li
                      key={txt}
                      className="flex items-start gap-2.5 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] p-3 text-xs leading-relaxed text-[var(--cs-ink)]"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--cs-surface)] font-mono text-[10px] font-semibold text-[var(--cs-ink)]">
                        {idx + 1}
                      </span>
                      <span>{txt}</span>
                    </li>
                  ))}
                </ol>
                <p className="text-[11px] leading-relaxed text-[var(--cs-muted)]">
                  {activePlatform.afterNote}
                </p>
              </div>
              <div className="lg:col-span-5">
                {activePlatformDest && (
                  <DestinationLinkCard destination={activePlatformDest} emphasized />
                )}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 5: Where to report? (Official Website Button Strip) */}
        <div
          id={`guide-${category.id}-where`}
          className="scroll-mt-24 rounded-lg border border-[#b91c1c]/35 bg-[var(--cs-bg)] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 max-w-xl">
              <p className="cs-mono-label text-[#b91c1c] dark:text-[#fca5a5]">
                Part 5 · Where to report? (Verified Official Portal)
              </p>
              <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                Opens in a new tab so this CyberShield guide stays open here while you complete the official website. Always confirm the exact domain in your browser address bar.
              </p>
            </div>
            {primaryDest && (
              <a
                href={primaryDest.url}
                target="_blank"
                rel="noopener noreferrer"
                className="cs-press inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#b91c1c] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#991b1b] whitespace-nowrap shrink-0"
              >
                Open Official Reporting Website
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          {secondaryDests.length > 0 && (
            <div className="space-y-2 border-t border-[var(--cs-border)] pt-4">
              <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                Additional Official Routes &amp; Platform Support
              </p>
              <div
                className={`grid gap-3 ${
                  secondaryDests.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
                }`}
              >
                {secondaryDests.map((dest) => (
                  <DestinationLinkCard key={dest.id} destination={dest} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 4: After Reporting */}
      <div
        id={`guide-${category.id}-after`}
        className="scroll-mt-24 space-y-5 border-t border-[var(--cs-border)] pt-6"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-sage-deep)]">
            <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div>
            <p className="cs-mono-label text-[var(--cs-sage-deep)]">Part 6</p>
            <h4 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              What happens after reporting?
            </h4>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-md border border-[var(--cs-sage-deep)]/30 bg-[var(--cs-sage-soft)]/50 p-4 space-y-1.5">
              <h5 className="text-xs font-semibold text-[var(--cs-ink)]">
                {guide.afterReporting.preserveRefTitle}
              </h5>
              <p className="text-xs leading-relaxed text-[var(--cs-ink)]/90">
                {guide.afterReporting.preserveRefNote}
              </p>
            </div>

            <div className="space-y-2.5">
              <h5 className="text-xs font-semibold uppercase tracking-wide text-[var(--cs-ink)]">
                How to track your complaint
              </h5>
              <ol className="space-y-2 text-xs leading-relaxed text-[var(--cs-muted)]">
                {guide.afterReporting.trackingSteps.map((step, i) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[var(--cs-border)] bg-[var(--cs-surface)] font-mono text-[10px] font-semibold text-[var(--cs-ink)]">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              {trackingDest && (
                <a
                  href={trackingDest.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[var(--cs-border-strong)] bg-[var(--cs-paper)] px-3.5 py-2 text-xs font-medium text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-ink)]"
                >
                  {trackingDest.ctaLabel} ({trackingDest.domain})
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="space-y-3 lg:col-span-6">
            <h5 className="text-xs font-semibold uppercase tracking-wide text-[var(--cs-ink)]">
              Immediate safety advice
            </h5>
            <ul className="space-y-2.5 text-xs leading-relaxed text-[var(--cs-muted)]">
              {guide.afterReporting.immediateSafetyAdvice.map((advice) => (
                <li
                  key={advice}
                  className="flex items-start gap-2.5 rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-3"
                >
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                  <span>{advice}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Honesty & Verification Footer */}
        <div className="flex items-start gap-2.5 border-t border-[var(--cs-border)] pt-4 text-[11px] leading-relaxed text-[var(--cs-muted)]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
          <span>
            {guide.verificationNote} CyberShield is strictly educational and does <strong className="text-[var(--cs-ink)]">not</strong> submit complaints to police, banks, or government portals, and never asks for OTPs, UPI PINs, passwords, CVVs, or intimate images.
          </span>
        </div>
      </div>
    </GlassCard>
  );
}
