import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  FileText,
  Lock,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Siren,
} from 'lucide-react';
import {
  CRIME_REPORTING_GUIDES,
  INCIDENT_RESPONSE_SCENARIOS,
  MONEY_LOSS_ACTION_PLAN,
  OFFICIAL_HELPLINE_NUMBER,
  OFFICIAL_INDIA_PORTAL_URL,
  REPORTING_PREP_CHECKLIST,
  type CrimeGuideId,
} from '../data/reportingData';
import type {
  ReportCategory,
  ReportChannel,
  ScamReportRecord,
  ThreatSeverity,
} from '../types/cybershield';
import {
  LIMITS,
  generateReportRef,
  isSafeHttpUrl,
  validateReportInput,
} from '../utils/security';
import {
  AdvisoryBanner,
  GlassCard,
  ProgressBar,
  RiskIndicator,
} from '../components/CyberUI';
import { ReadAloudButton, useAccessibility } from '../context/AccessibilityContext';
import { IncidentReportGenerator } from '../components/reporting/IncidentReportGenerator';
import { EvidenceLocker } from '../components/reporting/EvidenceLocker';
import { IncidentRoutingCentre } from '../components/reporting/IncidentRoutingCentre';
import { RevealOnScroll } from '../components/RevealOnScroll';
import type { IncidentCategoryId } from '../data/incidentRoutingData';

interface ReportingPageProps {
  reports: ScamReportRecord[];
  isSignedIn: boolean;
  ownerUid?: string;
  initialCategoryId?: IncidentCategoryId | null;
  selectionNonce?: number;
  onOpenQuickPopup?: () => void;
  onSignIn: () => void;
  onSubmitReport: (
    payload: Omit<
      ScamReportRecord,
      'id' | 'reporterUid' | 'status' | 'adminNote' | 'createdAt' | 'updatedAt'
    >
  ) => Promise<ScamReportRecord>;
}

export function ReportingPage({
  reports,
  isSignedIn,
  ownerUid,
  initialCategoryId = null,
  selectionNonce = 0,
  onOpenQuickPopup,
  onSignIn,
  onSubmitReport,
}: ReportingPageProps) {
  const { t } = useAccessibility();
  // Section 1: Step-by-step crime reporting guide
  const [selectedGuideId, setSelectedGuideId] = useState<CrimeGuideId>('financial_fraud');

  // Section 2: Clipboard feedback for 1930
  const [copiedHelpline, setCopiedHelpline] = useState(false);

  // Section 3: Interactive reporting checklist
  const [checkedPrepIds, setCheckedPrepIds] = useState<Record<string, boolean>>({});
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  // Section 4: Money-loss action plan checkboxes
  const [completedMoneySteps, setCompletedMoneySteps] = useState<Record<number, boolean>>({});

  // Section 5: Interactive incident response scenario guide
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    INCIDENT_RESPONSE_SCENARIOS[0].id
  );
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  // Optional personal draft note tracker (NOT a government filing)
  const [category, setCategory] = useState<ReportCategory>('phishing');
  const [severity, setSeverity] = useState<ThreatSeverity>('high');
  const [channel, setChannel] = useState<ReportChannel>('sms');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [moneyLost, setMoneyLost] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [savedDraftRef, setSavedDraftRef] = useState<string | null>(null);

  const activeGuide = useMemo(
    () =>
      CRIME_REPORTING_GUIDES.find((g) => g.id === selectedGuideId) ||
      CRIME_REPORTING_GUIDES[0],
    [selectedGuideId]
  );

  const activeScenario = useMemo(
    () =>
      INCIDENT_RESPONSE_SCENARIOS.find((s) => s.id === selectedScenarioId) ||
      INCIDENT_RESPONSE_SCENARIOS[0],
    [selectedScenarioId]
  );

  const activeScenarioOption = useMemo(
    () => activeScenario.options.find((o) => o.id === selectedOptionId) || null,
    [activeScenario, selectedOptionId]
  );

  const prepCompletedCount = REPORTING_PREP_CHECKLIST.filter(
    (item) => checkedPrepIds[item.id]
  ).length;

  const moneyStepsCompletedCount = MONEY_LOSS_ACTION_PLAN.filter(
    (item) => completedMoneySteps[item.step]
  ).length;

  const safePortalUrl = isSafeHttpUrl(OFFICIAL_INDIA_PORTAL_URL)
    ? OFFICIAL_INDIA_PORTAL_URL
    : 'https://cybercrime.gov.in/';

  const handleCopyHelpline = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_HELPLINE_NUMBER);
      setCopiedHelpline(true);
      window.setTimeout(() => setCopiedHelpline(false), 2200);
    } catch {
      setCopiedHelpline(false);
    }
  };

  const handleCopyChecklist = async () => {
    const lines = [
      'Cybercrime Reporting Preparation Checklist (India)',
      `Helpline: ${OFFICIAL_HELPLINE_NUMBER} | Portal: ${safePortalUrl}`,
      '',
      ...REPORTING_PREP_CHECKLIST.map(
        (item) => `[${checkedPrepIds[item.id] ? 'x' : ' '}] ${item.label} — ${item.hint}`
      ),
      '',
      'Reminder: Never share OTPs, PINs, passwords, CVV, or complete banking credentials.',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedChecklist(true);
      window.setTimeout(() => setCopiedChecklist(false), 2400);
    } catch {
      setCopiedChecklist(false);
    }
  };

  const togglePrepItem = (id: string) => {
    setCheckedPrepIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleMoneyStep = (step: number) => {
    setCompletedMoneySteps((prev) => ({ ...prev, [step]: !prev[step] }));
  };

  const handleSelectScenario = (scenarioId: string) => {
    setSelectedScenarioId(scenarioId);
    setSelectedOptionId(null);
  };

  const handleSavePersonalDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedDraftRef(null);
    const check = validateReportInput({ title, description });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors([]);
    setSubmitting(true);
    try {
      const refCode = generateReportRef();
      const created = await onSubmitReport({
        referenceCode: refCode,
        category,
        severity,
        channel,
        title: title.trim(),
        description: description.trim(),
        moneyLost,
      });
      setSavedDraftRef(created.referenceCode);
      setTitle('');
      setDescription('');
      setMoneyLost(false);
    } catch {
      setErrors(['Could not save your private draft note right now. Please try again.']);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Page Header & Dedicated Cyber Incident Assistance Centre */}
      <section aria-labelledby="emergency-help-heading" className="space-y-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-[#b91c1c] dark:text-[#f87171]">
              <Siren className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Cyber Incident Assistance Centre · Official Indian Portals
            </span>
            <div className="flex items-center gap-2">
              {onOpenQuickPopup && (
                <button
                  type="button"
                  onClick={onOpenQuickPopup}
                  className="cs-press inline-flex items-center gap-1.5 rounded-md border border-[#b91c1c]/35 bg-[#b91c1c]/10 px-3 py-1.5 text-xs font-semibold text-[#991b1b] dark:text-[#fca5a5] transition-colors hover:bg-[#b91c1c]/15 whitespace-nowrap"
                >
                  <Siren className="h-3.5 w-3.5" aria-hidden="true" />
                  Quick Incident Popup
                </button>
              )}
              <ReadAloudButton
                speechKey="reporting-emergency"
                text="Report a Cyber Incident. Experiencing cybercrime? Choose your incident below to understand what to do, prepare the required information and reach the correct official reporting website. Financial cyber fraud: call 1930 immediately. Immediate physical danger: call 112."
              />
            </div>
          </div>

          <div className="flex items-start gap-3.5 max-w-4xl">
            <div className="mt-1 hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#b91c1c] text-white shadow-sm">
              <Siren className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-2 min-w-0">
              <h1
                id="emergency-help-heading"
                className="font-display text-3xl font-extrabold tracking-tight text-[#b91c1c] dark:text-[#f87171] text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]"
              >
                REPORT A CYBER INCIDENT
              </h1>
              <p className="text-sm leading-relaxed text-[var(--cs-muted)] sm:text-base max-w-3xl">
                Experiencing cybercrime? Choose your incident below to understand what to do, prepare the required information and reach the correct official reporting website.
              </p>
            </div>
          </div>
        </div>

        {/* Prominent Red Emergency Information Strip: 1930 & 112 */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-xl border-2 border-[#b91c1c]/55 bg-[#b91c1c]/[0.07] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#991b1b] dark:text-[#fca5a5]">
                <AlertOctagon className="h-4 w-4 shrink-0 text-[#b91c1c]" aria-hidden="true" />
                <span>Financial Cyber Fraud · Call Immediately</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-mono text-5xl font-extrabold tracking-tight tabular-nums text-[#991b1b] dark:text-[#fca5a5] sm:text-6xl">
                  {OFFICIAL_HELPLINE_NUMBER}
                </span>
                <span className="text-sm font-semibold text-[var(--cs-ink)]">
                  National Cyber Crime Helpline
                </span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--cs-ink)]/90">
                Lost money via UPI, bank transfer, card, or online scam? Call <strong>1930</strong> promptly to alert banks and help freeze stolen funds before filing on cybercrime.gov.in.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={`tel:${OFFICIAL_HELPLINE_NUMBER}`}
                className="cs-press inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#b91c1c] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#991b1b] whitespace-nowrap shrink-0"
              >
                <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                Call 1930 Now
              </a>
              <a
                href={safePortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cs-press inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--cs-ink)] px-4 py-2.5 text-xs font-semibold text-[var(--cs-bg)] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              >
                cybercrime.gov.in
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => void handleCopyHelpline()}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--cs-border-strong)] bg-[var(--cs-paper)] px-3.5 py-2 text-xs font-medium text-[var(--cs-ink)] transition-colors hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
              >
                {copiedHelpline ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                    Copied 1930
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy 1930
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#b91c1c]/40 bg-[var(--cs-paper)] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#b91c1c] dark:text-[#fca5a5]">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Immediate Physical Danger</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-[var(--cs-ink)] sm:text-5xl">
                  112
                </span>
                <span className="text-sm font-semibold text-[var(--cs-muted)]">
                  Emergency Police &amp; Safety
                </span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--cs-muted)]">
                Facing in-person threats, stalking, severe harassment, or any urgent safety risk? Dial <strong className="text-[var(--cs-ink)]">112</strong> immediately for emergency assistance anywhere in India.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--cs-border)] pt-4">
              <a
                href="tel:112"
                className="cs-press inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#b91c1c]/50 bg-[#b91c1c]/12 px-4 py-2 text-xs font-bold text-[#991b1b] dark:text-[#fca5a5] transition-colors hover:bg-[#b91c1c] hover:text-white whitespace-nowrap shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Call 112 (Emergency)
              </a>
              <span className="text-[11px] text-[var(--cs-muted)]">
                24×7 National Response
              </span>
            </div>
          </div>
        </div>

        <AdvisoryBanner text="Important Notice: CyberShield provides educational guidance and verified links to official government portals only. This website does NOT submit complaints to police or cybercrime.gov.in, never claims a complaint has been filed, and never asks for passwords, OTPs, PINs, or private images." />
      </section>

      {/* Smart Incident Reporting & Official Portal Routing (Categories A–I) */}
      <IncidentRoutingCentre
        initialCategoryId={initialCategoryId}
        selectionNonce={selectionNonce}
      />

      {/* Section 1: Report a Cybercrime (Step-by-Step Guide) */}
      <RevealOnScroll>
      <section aria-labelledby="report-cybercrime-heading" className="space-y-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">
            Step-by-Step Official Reporting
          </p>
          <h2
            id="report-cybercrime-heading"
            className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl"
          >
            1. Report a Cybercrime
          </h2>
          <p className="text-sm leading-relaxed text-[var(--cs-muted)] sm:text-base">
            Select the type of incident below to see which option to choose on cybercrime.gov.in, what evidence to collect, and how to file properly.
          </p>
        </div>

        {/* Category Selector Tabs */}
        <div
          role="tablist"
          aria-label="Cybercrime reporting categories"
          className="flex flex-wrap gap-2"
        >
          {CRIME_REPORTING_GUIDES.map((guide) => {
            const active = guide.id === selectedGuideId;
            return (
              <button
                key={guide.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedGuideId(guide.id)}
                className={`rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cs-bronze)] ${
                  active
                    ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                    : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-muted)] hover:border-[var(--cs-border-strong)] hover:text-[var(--cs-ink)]'
                }`}
              >
                {guide.shortTitle}
              </button>
            );
          })}
        </div>

        {/* Selected Guide Details */}
        <GlassCard className="p-6 sm:p-7 space-y-6">
          <div className="flex flex-col gap-4 border-b border-[var(--cs-border)] pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cs-muted)]">
                <span>Portal category: {activeGuide.portalSection}</span>
                {activeGuide.call1930First && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[var(--cs-danger)]">Prioritize calling 1930 first</span>
                  </>
                )}
              </div>
              <h3 className="text-xl font-semibold text-[var(--cs-ink)]">{activeGuide.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{activeGuide.summary}</p>
            </div>

            <a
              href={safePortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--cs-ink)] px-4 py-2 text-sm font-semibold text-[var(--cs-bg)] transition-colors hover:opacity-90 whitespace-nowrap shrink-0"
            >
              Go to cybercrime.gov.in
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h4 className="text-sm font-semibold text-[var(--cs-ink)]">Step-by-step reporting process</h4>
              <ol className="space-y-3">
                {activeGuide.steps.map((stepText, idx) => (
                  <li key={stepText} className="flex items-start gap-3 text-sm text-[var(--cs-ink)]">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] font-mono text-xs font-semibold tabular-nums text-[var(--cs-bronze-deep)]">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-4 lg:col-span-5 lg:border-l lg:border-[var(--cs-border)] lg:pl-6">
              <div className="space-y-2.5">
                <h4 className="text-sm font-semibold text-[var(--cs-ink)]">Evidence to keep ready</h4>
                <ul className="space-y-2 text-sm text-[var(--cs-muted)]">
                  {activeGuide.evidenceToKeep.map((ev) => (
                    <li key={ev} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[var(--cs-border)] pt-4 text-xs leading-relaxed text-[var(--cs-bronze-deep)]">
                <p className="font-semibold text-[var(--cs-bronze-deep)]">Timing Note</p>
                <p className="mt-1 text-[var(--cs-ink)]">{activeGuide.urgencyNote}</p>
              </div>
            </div>
          </div>
        </GlassCard>
      </section>
      </RevealOnScroll>

      {/* Section 3: Reporting Checklist + Credential Warning */}
      <RevealOnScroll>
      <section aria-labelledby="checklist-heading" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">
              Prepare Before You File
            </p>
            <h2
              id="checklist-heading"
              className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl"
            >
              3. Reporting Checklist
            </h2>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)] sm:text-base">
              Tick off each detail you have gathered so calling 1930 or filing on cybercrime.gov.in is faster and complete.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleCopyChecklist()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3.5 py-2 text-xs font-medium text-[var(--cs-ink)] transition-colors hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              {copiedChecklist ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                  Copied Checklist
                </>
              ) : (
                <>
                  <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Checklist
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCheckedPrepIds({})}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-transparent px-3 py-2 text-xs font-medium text-[var(--cs-muted)] transition-colors hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <GlassCard className="space-y-6 p-6 sm:p-7">
          <ProgressBar
            value={prepCompletedCount}
            max={REPORTING_PREP_CHECKLIST.length}
            label={`Preparation progress (${prepCompletedCount} of ${REPORTING_PREP_CHECKLIST.length} ready)`}
            tone="emerald"
          />

          <div className="grid gap-3 md:grid-cols-2">
            {REPORTING_PREP_CHECKLIST.map((item) => {
              const checked = Boolean(checkedPrepIds[item.id]);
              return (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    checked
                      ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-surface)] hover:border-[var(--cs-border-strong)]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePrepItem(item.id)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#345631]"
                  />
                  <div className="space-y-1 min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        checked ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-ink)]'
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{item.hint}</p>
                    <p className="text-[11px] text-[var(--cs-muted)]">{item.exampleSafe}</p>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Explicit Credential Warning */}
          <div className="flex items-start gap-3 rounded-xl border border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] p-4 text-sm text-[var(--cs-bronze-deep)]">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold text-[var(--cs-bronze-deep)]">
                {t.footer.otpWarning}
              </p>
              <p className="text-xs leading-relaxed text-[var(--cs-ink)]">
                {t.reporting.neverShareWarning}
              </p>
            </div>
          </div>
        </GlassCard>
      </section>
      </RevealOnScroll>

      {/* Section 4: What to Do After Losing Money */}
      <RevealOnScroll>
      <section aria-labelledby="after-loss-heading" className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">
              Rapid Recovery Action Plan
            </p>
            <h2
              id="after-loss-heading"
              className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl"
            >
              4. What to Do After Losing Money
            </h2>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)] sm:text-base">
              Follow these six steps calmly in order. Check each step off as you complete it.
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-[var(--cs-sage-deep)] shrink-0">
            {moneyStepsCompletedCount} / {MONEY_LOSS_ACTION_PLAN.length} steps done
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MONEY_LOSS_ACTION_PLAN.map((item) => {
            const done = Boolean(completedMoneySteps[item.step]);
            return (
              <GlassCard
                key={item.step}
                className={`flex flex-col justify-between gap-4 p-5 transition-colors ${
                  done ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-[var(--cs-muted)]">
                      <span className="font-mono font-semibold tabular-nums text-[var(--cs-bronze-deep)]">
                        Step {item.step}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.timeframe}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleMoneyStep(item.step)}
                      aria-pressed={done}
                      aria-label={
                        done ? `Mark step ${item.step} incomplete` : `Mark step ${item.step} done`
                      }
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        done
                          ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                          : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:bg-[var(--cs-surface)]'
                      }`}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      {done ? 'Done' : 'Mark Done'}
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-[var(--cs-ink)]">{item.title}</h3>
                    <p className="text-sm font-medium text-[var(--cs-ink)]">{item.action}</p>
                    <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{item.detail}</p>
                  </div>
                </div>

                {item.ctaType === 'call_1930' && (
                  <a
                    href={`tel:${OFFICIAL_HELPLINE_NUMBER}`}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#8B332E] px-4 py-2 text-xs font-semibold text-[#F4F0E8] hover:bg-[#722824] whitespace-nowrap shrink-0"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    Call 1930
                  </a>
                )}

                {item.ctaType === 'portal' && (
                  <a
                    href={safePortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    Open cybercrime.gov.in
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </GlassCard>
            );
          })}
        </div>
      </section>
      </RevealOnScroll>

      {/* Section 5: Interactive Incident Response Guide */}
      <section aria-labelledby="incident-response-heading" className="space-y-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">
            Interactive Scenario Triage
          </p>
          <h2
            id="incident-response-heading"
            className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl"
          >
            5. Incident Response Guide
          </h2>
          <p className="text-sm leading-relaxed text-[var(--cs-muted)] sm:text-base">
            Pick the situation that best matches what just happened to receive step-by-step instructions tailored to your moment.
          </p>
        </div>

        <GlassCard className="p-6 sm:p-7 space-y-6">
          {/* Step A: Pick Scenario */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-[var(--cs-muted)]">
              Step 1 of 2 · Choose what happened
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {INCIDENT_RESPONSE_SCENARIOS.map((scenario) => {
                const selected = scenario.id === selectedScenarioId;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => handleSelectScenario(scenario.id)}
                    className={`rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cs-bronze)] ${
                      selected
                        ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]'
                        : 'border-[var(--cs-border)] bg-[var(--cs-surface)] hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface)]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[var(--cs-ink)]">{scenario.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--cs-muted)]">
                      {scenario.shortSummary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step B: Quick Triage Question */}
          <div className="space-y-3 border-t border-[var(--cs-border)] pt-5">
            <p className="text-xs font-medium text-[var(--cs-muted)]">
              Step 2 of 2 · Quick triage question
            </p>
            <h3 className="text-base font-semibold text-[var(--cs-ink)] sm:text-lg">
              {activeScenario.triageQuestion}
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {activeScenario.options.map((opt) => {
                const active = opt.id === selectedOptionId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOptionId(opt.id)}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cs-bronze)] ${
                      active
                        ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]'
                        : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface)]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step C: Tailored Response Plan */}
          {activeScenarioOption && (
            <div className="space-y-5 border-t border-[var(--cs-border)] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[var(--cs-sage-deep)]">
                  <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <h4 className="text-base font-semibold text-[var(--cs-ink)]">
                    Your Recommended Response Plan
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOptionId(null)}
                  className="text-xs font-medium text-[var(--cs-bronze-deep)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
                >
                  Change answer
                </button>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[var(--cs-danger)]">Do Right Now</p>
                  <ul className="space-y-2 text-xs leading-relaxed text-[var(--cs-ink)]">
                    {activeScenarioOption.doNow.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-danger)]"
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[var(--cs-bronze-deep)]">Do Next (First Hour)</p>
                  <ul className="space-y-2 text-xs leading-relaxed text-[var(--cs-ink)]">
                    {activeScenarioOption.doNext.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]"
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[var(--cs-bronze-deep)]">What Not To Do</p>
                  <ul className="space-y-2 text-xs leading-relaxed text-[var(--cs-ink)]">
                    {activeScenarioOption.avoid.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <ShieldOff
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]"
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {activeScenarioOption.showEmergency1930 && (
                  <a
                    href={`tel:${OFFICIAL_HELPLINE_NUMBER}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#8B332E] px-4 py-2 text-xs font-semibold text-[#F4F0E8] hover:bg-[#722824] whitespace-nowrap shrink-0"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    Call 1930 Helpline
                  </a>
                )}
                <a
                  href={safePortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  File Official Complaint (cybercrime.gov.in)
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </GlassCard>
      </section>

      {/* Section 6: Structured Cyber Incident Report PDF Generator */}
      <IncidentReportGenerator />

      {/* Optional Private Draft Note Tracker (Clearly Non-Government) */}
      <section aria-labelledby="personal-draft-heading" className="space-y-5 border-t border-[var(--cs-border)] pt-10">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--cs-muted)]">
            <ShieldAlert className="h-3.5 w-3.5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <span>Optional Workspace Tool · Not a Government Complaint</span>
          </div>
          <h2 id="personal-draft-heading" className="text-xl font-semibold text-[var(--cs-ink)]">
            Personal Incident Note Tracker
          </h2>
          <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
            Organize a private, non-sensitive summary before you file officially on cybercrime.gov.in. Saving a note here does <strong className="text-[var(--cs-ink)]">not</strong> register a complaint with police or any government agency.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <GlassCard className="space-y-5 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[var(--cs-muted)]">
                {isSignedIn
                  ? 'Saved privately to your CyberShield account.'
                  : 'Stored only in this browser session — sign in with Google to save across devices.'}
              </p>
              {!isSignedIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="rounded-lg border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-3 py-1.5 text-xs font-medium text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] whitespace-nowrap shrink-0"
                >
                  Sign In to Sync
                </button>
              )}
            </div>

            <form onSubmit={handleSavePersonalDraft} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="draft-category" className="text-xs font-medium text-[var(--cs-muted)]">
                    Category
                  </label>
                  <select
                    id="draft-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ReportCategory)}
                    className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-2 text-sm text-[var(--cs-ink)] focus:border-[var(--cs-bronze)] focus:outline-none"
                  >
                    <option value="financial_fraud">Financial Fraud</option>
                    <option value="phishing">Phishing</option>
                    <option value="digital_arrest">Digital Arrest Scam</option>
                    <option value="malicious_app">Malicious App</option>
                    <option value="impersonation">Impersonation / Identity</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="draft-channel" className="text-xs font-medium text-[var(--cs-muted)]">
                    Channel
                  </label>
                  <select
                    id="draft-channel"
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as ReportChannel)}
                    className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-2 text-sm text-[var(--cs-ink)] focus:border-[var(--cs-bronze)] focus:outline-none"
                  >
                    <option value="phone_call">Phone Call</option>
                    <option value="video_call">Video Call</option>
                    <option value="sms">SMS</option>
                    <option value="email">Email</option>
                    <option value="messaging_app">WhatsApp / Messaging</option>
                    <option value="website">Website</option>
                    <option value="app_store">App Source</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="draft-severity" className="text-xs font-medium text-[var(--cs-muted)]">
                    Urgency
                  </label>
                  <select
                    id="draft-severity"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as ThreatSeverity)}
                    className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-2 text-sm text-[var(--cs-ink)] focus:border-[var(--cs-bronze)] focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="draft-title" className="text-xs font-medium text-[var(--cs-muted)]">
                    Brief Incident Summary
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--cs-muted)]">
                    {title.length}/{LIMITS.REPORT_TITLE_MAX}
                  </span>
                </div>
                <input
                  id="draft-title"
                  type="text"
                  maxLength={LIMITS.REPORT_TITLE_MAX}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Example: Fake KYC SMS threatening account block"
                  className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3.5 py-2.5 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="draft-description" className="text-xs font-medium text-[var(--cs-muted)]">
                    Notes (Never enter OTPs, PINs, passwords, or card numbers)
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--cs-muted)]">
                    {description.length}/{LIMITS.REPORT_DESC_MAX}
                  </span>
                </div>
                <textarea
                  id="draft-description"
                  rows={4}
                  maxLength={LIMITS.REPORT_DESC_MAX}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write date/time, suspicious number or sender style, and what happened — without any private banking credentials..."
                  className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3.5 py-2.5 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--cs-muted)]">
                <input
                  type="checkbox"
                  checked={moneyLost}
                  onChange={(e) => setMoneyLost(e.target.checked)}
                  className="h-4 w-4 accent-[#7A5430]"
                />
                <span>Financial loss occurred (remember to call 1930 and your bank immediately)</span>
              </label>

              {errors.length > 0 && (
                <div
                  className="space-y-1 rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] p-3 text-xs text-[var(--cs-danger)]"
                  role="alert"
                >
                  {errors.map((err) => (
                    <p key={err} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{err}</span>
                    </p>
                  ))}
                </div>
              )}

              {savedDraftRef && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-3.5 text-sm text-[var(--cs-sage-deep)]">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Personal draft note saved in CyberShield</p>
                    <p className="mt-0.5 text-xs text-[var(--cs-sage-deep)]">
                      Draft ID: <span className="font-mono font-semibold">{savedDraftRef}</span> — Remember to file officially on cybercrime.gov.in or call 1930.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-5 py-2 text-sm font-semibold text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  {submitting ? 'Saving...' : 'Save Private Draft Note'}
                </button>
              </div>
            </form>
          </GlassCard>

          <GlassCard className="space-y-3 p-6 lg:col-span-5">
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">Saved Personal Draft Notes</h3>
            <p className="text-xs text-[var(--cs-muted)]">
              Private awareness notes only — not official police complaint numbers.
            </p>
            {reports.length === 0 ? (
              <p className="pt-2 text-sm text-[var(--cs-muted)]">
                No personal draft notes saved yet. Use this only if you want to organize details before reporting officially.
              </p>
            ) : (
              <div className="divide-y divide-[var(--cs-border)]">
                {reports.slice(0, 5).map((r) => (
                  <div key={r.id || r.referenceCode} className="py-3 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[var(--cs-bronze-deep)]">{r.referenceCode}</span>
                      <RiskIndicator
                        severity={r.severity}
                        labelOverride={r.status
                          .split('_')
                          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                          .join(' ')}
                      />
                    </div>
                    <p className="text-sm font-medium text-[var(--cs-ink)]">{r.title}</p>
                    {r.adminNote && (
                      <p className="text-xs text-[var(--cs-muted)]">Note: {r.adminNote}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </section>

      {/* Digital Incident Evidence Locker */}
      <EvidenceLocker ownerScope={ownerUid || 'guest'} />
    </div>
  );
}
