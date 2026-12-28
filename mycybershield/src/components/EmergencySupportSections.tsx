import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Landmark,
  Lightbulb,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  CYBER_SAFETY_TIPS,
  GOVERNMENT_HELPLINES,
  OFFICIAL_CYBERCRIME_PORTAL,
  OFFICIAL_GOVERNMENT_RESOURCES,
  QUICK_INCIDENT_GUIDES,
  formatTelHref,
  getTipIndexForDate,
} from '../data/indianEmergencySupport';
import type { RouteId } from '../types/cybershield';
import { isSafeHttpUrl } from '../utils/security';
import { GlassCard } from './CyberUI';

/* -------------------------------------------------------------------------- */
/* FEATURE 2: Expandable Government Emergency Contacts                        */
/* -------------------------------------------------------------------------- */

export function EmergencyContactsAccordion({
  defaultOpen = false,
}: {
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      aria-labelledby="emergency-contacts-heading"
      className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)]"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="emergency-contacts-panel"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--cs-surface)]/60 sm:px-6"
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-bronze-deep)]">
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
              Official Government Helplines (India)
            </p>
            <h2
              id="emergency-contacts-heading"
              className="font-display text-base font-semibold text-[var(--cs-ink)] sm:text-lg"
            >
              Emergency Contacts
            </h2>
            <p className="text-xs text-[var(--cs-muted)]">
              1930, 112, 181, 1098 &amp; 14567 — click to view descriptions and direct call links.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden font-mono text-[11px] text-[var(--cs-muted-subtle)] sm:inline">
            {open ? 'Hide' : 'Expand'}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[var(--cs-muted)] transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {open && (
        <div
          id="emergency-contacts-panel"
          className="border-t border-[var(--cs-border)] px-5 py-5 sm:px-6 space-y-4"
        >
          <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
            These are official Indian public helpline numbers. Only{' '}
            <strong className="font-semibold text-[var(--cs-ink)]">1930</strong> is dedicated specifically to cybercrime and financial cyber fraud; the other numbers serve broader emergency and citizen support needs.
          </p>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {GOVERNMENT_HELPLINES.map((line) => (
              <div
                key={line.number}
                className="flex flex-col justify-between gap-3 rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/65 p-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--cs-bronze-deep)]">
                      {line.scopeLabel}
                    </span>
                    <span
                      className={`font-mono text-[10px] font-medium shrink-0 ${
                        line.cybercrimeOnly
                          ? 'text-[var(--cs-sage-deep)]'
                          : 'text-[var(--cs-muted-subtle)]'
                      }`}
                    >
                      {line.cybercrimeOnly ? 'Cybercrime' : 'General Support'}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[var(--cs-ink)]">
                    {line.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                    {line.description}
                  </p>
                </div>

                <a
                  href={formatTelHref(line.number)}
                  aria-label={`Call ${line.number} ${line.title}`}
                  className="inline-flex min-h-9 w-full items-center justify-between rounded-md border border-[var(--cs-border-strong)] bg-[var(--cs-paper)] px-3 py-2 text-xs font-medium text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-ink)] hover:bg-[var(--cs-surface)]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <PhoneCall className="h-3.5 w-3.5 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                    Call now
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {line.number}
                  </span>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* FEATURE 3: Quick Incident Response ("What should I do now?")               */
/* -------------------------------------------------------------------------- */

export function QuickIncidentResponse({
  onNavigate,
}: {
  onNavigate?: (route: RouteId) => void;
}) {
  const [selectedId, setSelectedId] = useState(QUICK_INCIDENT_GUIDES[0].id);

  const activeGuide = useMemo(
    () =>
      QUICK_INCIDENT_GUIDES.find((g) => g.id === selectedId) || QUICK_INCIDENT_GUIDES[0],
    [selectedId]
  );

  const safePortal = isSafeHttpUrl(OFFICIAL_CYBERCRIME_PORTAL)
    ? OFFICIAL_CYBERCRIME_PORTAL
    : 'https://cybercrime.gov.in/';

  return (
    <section
      aria-labelledby="quick-incident-heading"
      className="space-y-4 border-t border-[var(--cs-border)] pt-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
            CyberShield Educational Guidance
          </p>
          <h2
            id="quick-incident-heading"
            className="font-display text-lg font-semibold text-[var(--cs-ink)] sm:text-xl"
          >
            What should I do now?
          </h2>
          <p className="text-xs text-[var(--cs-muted)]">
            Select a situation for calm, step-by-step actions. For active emergencies or loss, rely on official government channels below.
          </p>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--cs-muted-subtle)] shrink-0">
          6 Quick Scenarios
        </span>
      </div>

      {/* Scenario Selector */}
      <div
        role="tablist"
        aria-label="Incident response scenarios"
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
      >
        {QUICK_INCIDENT_GUIDES.map((guide) => {
          const active = guide.id === activeGuide.id;
          return (
            <button
              key={guide.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(guide.id)}
              className={`flex items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                active
                  ? 'border-[var(--cs-ink)] bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                  : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface)]'
              }`}
            >
              <span className="truncate">{guide.title}</span>
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  guide.urgency === 'critical'
                    ? 'bg-[#D9827B]'
                    : guide.urgency === 'high'
                    ? 'bg-[#B58A62]'
                    : 'bg-[#A9C9A3]'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {/* Active Step-by-Step Guidance Panel */}
      <GlassCard className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 border-b border-[var(--cs-border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldAlert
                className={`h-4 w-4 shrink-0 ${
                  activeGuide.urgency === 'critical'
                    ? 'text-[var(--cs-danger)]'
                    : 'text-[var(--cs-bronze-deep)]'
                }`}
                aria-hidden="true"
              />
              <h3 className="font-display text-base font-semibold text-[var(--cs-ink)]">
                {activeGuide.title}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
              {activeGuide.summary}
            </p>
          </div>
          <span className="cs-mono-label text-[var(--cs-muted-subtle)] shrink-0">
            Educational Checklist
          </span>
        </div>

        {/* Financial fraud urgent callout */}
        {activeGuide.financialFraudRecommended && (
          <div className="flex flex-col gap-3 rounded-md border border-[#8B332E]/30 bg-[var(--cs-danger-soft)] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[var(--cs-ink)]">
                Official financial fraud escalation (India)
              </p>
              <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                Call <strong className="font-mono text-[var(--cs-ink)]">1930</strong> immediately and file an official complaint through{' '}
                <strong className="font-mono text-[var(--cs-ink)]">cybercrime.gov.in</strong>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href={formatTelHref('1930')}
                className="cs-btn-primary min-h-9 px-3.5 py-2 text-xs whitespace-nowrap shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                Call 1930
              </a>
              <a
                href={safePortal}
                target="_blank"
                rel="noopener noreferrer"
                className="cs-btn-secondary min-h-9 px-3.5 py-2 text-xs whitespace-nowrap shrink-0"
              >
                Official Portal
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        {/* Numbered Actions */}
        <ol className="space-y-3">
          {activeGuide.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] font-mono text-[11px] font-semibold tabular-nums text-[var(--cs-ink)]">
                {idx + 1}
              </span>
              <span className="text-[13px] leading-relaxed text-[var(--cs-ink)]">
                {step}
              </span>
            </li>
          ))}
        </ol>

        {/* Avoid Note & Related Lab Link */}
        <div className="flex flex-col gap-3 border-t border-[var(--cs-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 text-xs text-[var(--cs-muted)]">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[var(--cs-ink)]">Avoid:</strong>{' '}
              {activeGuide.avoid}
            </span>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate(activeGuide.relatedRoute)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{activeGuide.relatedLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </GlassCard>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* FEATURE 4: Compact Cyber Safety Tip of the Day                             */
/* -------------------------------------------------------------------------- */

export function SafetyTipOfTheDay() {
  const [index, setIndex] = useState(() =>
    getTipIndexForDate(new Date(), CYBER_SAFETY_TIPS.length)
  );

  const tip = CYBER_SAFETY_TIPS[index];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + CYBER_SAFETY_TIPS.length) % CYBER_SAFETY_TIPS.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % CYBER_SAFETY_TIPS.length);
  };

  return (
    <GlassCard className="flex flex-col justify-between gap-4 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--cs-sage)]/50 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="cs-mono-label text-[var(--cs-sage-deep)]">
              CyberShield Tip of the Day
            </p>
            <h2 className="truncate font-display text-sm font-semibold text-[var(--cs-ink)]">
              {tip.topic}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="mr-1 font-mono text-[11px] tabular-nums text-[var(--cs-muted-subtle)]">
            {index + 1}/{CYBER_SAFETY_TIPS.length}
          </span>
          <button
            type="button"
            aria-label="Previous safety tip"
            onClick={handlePrev}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)] text-[var(--cs-ink)] transition-colors hover:bg-[var(--cs-surface)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next safety tip"
            onClick={handleNext}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)] text-[var(--cs-ink)] transition-colors hover:bg-[var(--cs-surface)]"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="text-[13px] leading-relaxed text-[var(--cs-ink)]">
        {tip.tip}
      </p>

      <div className="flex items-start gap-2 border-t border-[var(--cs-border)] pt-3 text-xs text-[var(--cs-muted)]">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
        <span>
          <strong className="font-medium text-[var(--cs-ink)]">Quick habit:</strong>{' '}
          {tip.action}
        </span>
      </div>
    </GlassCard>
  );
}

/* -------------------------------------------------------------------------- */
/* FEATURE 5: Official Government Resources                                   */
/* -------------------------------------------------------------------------- */

export function OfficialResourcesSection() {
  return (
    <section
      aria-labelledby="official-resources-heading"
      className="space-y-4 border-t border-[var(--cs-border)] pt-8"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
            External Official Websites &middot; Government of India
          </p>
          <h2
            id="official-resources-heading"
            className="font-display text-lg font-semibold text-[var(--cs-ink)] sm:text-xl"
          >
            Official Resources
          </h2>
          <p className="text-xs text-[var(--cs-muted)]">
            CyberShield is an independent educational awareness platform. File complaints and verify advisories directly on these official government portals.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {OFFICIAL_GOVERNMENT_RESOURCES.map((resource) =>
          isSafeHttpUrl(resource.url) ? (
            <a
              key={resource.id}
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-4 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] p-5 transition-colors hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface)]/45"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)]">
                    <Landmark className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[var(--cs-sage-deep)]">
                    Official Gov
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="font-display text-sm font-semibold leading-snug text-[var(--cs-ink)] group-hover:text-[var(--cs-bronze-deep)] transition-colors">
                  {resource.name}
                </h3>
                <p className="text-[11px] font-medium text-[var(--cs-muted-subtle)]">
                  {resource.authority}
                </p>
                <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                  {resource.description}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--cs-border)] pt-3 font-mono text-[11px] text-[var(--cs-bronze-deep)]">
                <span className="truncate">{resource.displayUrl}</span>
                <span className="shrink-0">Open ↗</span>
              </div>
            </a>
          ) : null
        )}
      </div>
    </section>
  );
}
