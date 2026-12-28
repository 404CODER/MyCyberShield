import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  ImageOff,
  KeyRound,
  Megaphone,
  MessageSquareWarning,
  PhoneCall,
  PhoneOff,
  ShieldAlert,
  Smartphone,
  UserX,
  Wallet,
} from 'lucide-react';
import {
  INCIDENT_CATEGORIES,
  OFFICIAL_PORTAL_QUICK_LINKS,
  getVerifiedDestination,
  type IncidentCategoryId,
  type VerifiedDestination,
} from '../../data/incidentRoutingData';
import { INCIDENT_REPORTING_GUIDES } from '../../data/incidentReportingGuides';
import { RevealOnScroll } from '../RevealOnScroll';
import { IncidentGuidePanel } from './IncidentGuidePanel';

const CATEGORY_ICONS: Record<
  IncidentCategoryId,
  React.ComponentType<{ className?: string }>
> = {
  financial_fraud: Wallet,
  lost_mobile: Smartphone,
  deepfake_ai: ShieldAlert,
  private_images: ImageOff,
  cyberbullying_harassment: PhoneOff,
  suspicious_comms: MessageSquareWarning,
  fake_profiles_identity: UserX,
  hacked_accounts: KeyRound,
  promotional_spam: Megaphone,
};

const PRIMARY_ACTION_LABELS: Record<IncidentCategoryId, string> = {
  financial_fraud: 'REPORT FINANCIAL FRAUD',
  lost_mobile: 'BLOCK LOST MOBILE',
  private_images: 'REPORT PRIVATE CONTENT ABUSE',
  deepfake_ai: 'REPORT DEEPFAKE ABUSE',
  hacked_accounts: 'GET ACCOUNT RECOVERY HELP',
  cyberbullying_harassment: 'REPORT HARASSMENT',
  fake_profiles_identity: 'REPORT IDENTITY MISUSE',
  suspicious_comms: 'REPORT SUSPICIOUS COMMUNICATION',
  promotional_spam: 'REPORT SPAM',
};

const CATEGORY_HIGHLIGHTS: Record<IncidentCategoryId, readonly string[]> = {
  financial_fraud: [
    'UPI & bank account fraud',
    'Online payment fraud',
    'Investment and loan scams',
  ],
  lost_mobile: [
    'Police complaint guidance',
    'Duplicate SIM requirement',
    'IMEI blocking via CEIR',
  ],
  private_images: [
    'Non-consensual leaked photos/videos',
    'Morphed images & blackmail',
    'Safe evidence preservation',
  ],
  deepfake_ai: [
    'Fake AI-generated images & videos',
    'Voice impersonation scams',
    'Image-based blackmail',
  ],
  hacked_accounts: [
    'Hacked Instagram & Facebook',
    'Hacked WhatsApp accounts',
    'Hacked email (Gmail) recovery',
  ],
  cyberbullying_harassment: [
    'Threatening messages & stalking',
    'Blackmail & abusive calls',
    'Targeted online harassment',
  ],
  fake_profiles_identity: [
    'Fake social media accounts',
    'Impersonation for money',
    'Misuse of personal identity',
  ],
  suspicious_comms: [
    'Fake KYC & bank calls (Chakshu)',
    'Fake government impersonation',
    'If money lost, call 1930 instead',
  ],
  promotional_spam: [
    'Unwanted marketing calls & SMS',
    'TRAI DND & shortcode 1909',
    'Separate from threats & fraud',
  ],
};

interface IncidentRoutingCentreProps {
  initialCategoryId?: IncidentCategoryId | null;
  selectionNonce?: number;
}

export function IncidentRoutingCentre({
  initialCategoryId = null,
  selectionNonce = 0,
}: IncidentRoutingCentreProps) {
  const [selectedId, setSelectedId] = useState<IncidentCategoryId | null>(initialCategoryId);
  const [checkedEvidence, setCheckedEvidence] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!initialCategoryId) return;
    setSelectedId(initialCategoryId);
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById('smart-routing-heading')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [initialCategoryId, selectionNonce]);

  const selectedCategory = useMemo(
    () => INCIDENT_CATEGORIES.find((cat) => cat.id === selectedId) || null,
    [selectedId]
  );

  const selectedGuide = selectedCategory
    ? INCIDENT_REPORTING_GUIDES[selectedCategory.id]
    : null;

  const quickPortals = OFFICIAL_PORTAL_QUICK_LINKS.map((id) =>
    getVerifiedDestination(id)
  ).filter((d): d is VerifiedDestination => d !== null);

  const toggleEvidence = (key: string) => {
    setCheckedEvidence((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectCategory = (id: IncidentCategoryId) => {
    setSelectedId(id);
    window.requestAnimationFrame(() => {
      document
        .getElementById('smart-routing-heading')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <section aria-labelledby="smart-routing-heading" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 max-w-3xl">
          <p className="cs-mono-label text-[#b91c1c] dark:text-[#f87171]">
            Official Incident Routing · {INCIDENT_CATEGORIES.length} Verified Categories
          </p>
          <h2
            id="smart-routing-heading"
            className="scroll-mt-24 font-display text-2xl font-bold tracking-tight text-[var(--cs-ink)] sm:text-3xl"
          >
            Choose Your Incident &amp; Follow the Official Guide
          </h2>
          <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
            Every card below opens a step-by-step instruction guide inside CyberShield first, so you know what to prepare and where to click before opening the official government website. CyberShield does <strong className="text-[var(--cs-ink)]">not</strong> file complaints on your behalf.
          </p>
        </div>
        {selectedCategory && (
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="cs-press inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[var(--cs-border-strong)] bg-[var(--cs-paper)] px-4 py-2 text-xs font-semibold text-[var(--cs-ink)] transition-colors hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All {INCIDENT_CATEGORIES.length} Categories
          </button>
        )}
      </div>

      {/* Category Cards Grid (balanced 3x3 on desktop, single-column on mobile) */}
      {!selectedCategory && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INCIDENT_CATEGORIES.map((cat, idx) => {
              const Icon = CATEGORY_ICONS[cat.id];
              const dest = getVerifiedDestination(cat.primaryDestinationId);
              const guide = INCIDENT_REPORTING_GUIDES[cat.id];
              const isCritical = cat.urgency === 'critical';
              const isHigh = cat.urgency === 'high';
              const isSpam = cat.id === 'promotional_spam';
              const highlights = CATEGORY_HIGHLIGHTS[cat.id];

              return (
                <RevealOnScroll key={cat.id} delayMs={Math.min(idx * 45, 240)} className="h-full">
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`cs-incident-card cs-press group flex h-full w-full flex-col justify-between gap-4 rounded-lg border p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                      isCritical
                        ? 'border-[#b91c1c]/40 bg-[var(--cs-paper)] hover:border-[#b91c1c]'
                        : isHigh
                        ? 'border-[var(--cs-border-strong)] bg-[var(--cs-paper)] hover:border-[#b91c1c]/65'
                        : 'border-[var(--cs-border)] bg-[var(--cs-paper)] hover:border-[var(--cs-bronze)]'
                    }`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                            isCritical
                              ? 'border-[#b91c1c]/35 bg-[#b91c1c]/12 text-[#b91c1c] group-hover:bg-[#b91c1c] group-hover:text-white'
                              : isHigh
                              ? 'border-[#b91c1c]/25 bg-[var(--cs-danger-soft)] text-[#991b1b] dark:text-[#fca5a5] group-hover:bg-[#b91c1c]/15'
                              : 'border-[var(--cs-border-strong)] bg-[var(--cs-surface)] text-[var(--cs-bronze-deep)]'
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span
                          className={`font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border ${
                            isCritical
                              ? 'border-[#b91c1c]/30 bg-[#b91c1c]/10 text-[#991b1b] dark:text-[#fca5a5]'
                              : isSpam
                              ? 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)]'
                              : 'border-[var(--cs-bronze)]/35 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                          }`}
                        >
                          {isCritical ? 'Urgent' : isHigh ? 'Priority' : isSpam ? 'Spam Only' : 'Fraud Alert'}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-display text-base font-bold leading-snug text-[var(--cs-ink)] group-hover:text-[#991b1b] dark:group-hover:text-[#fca5a5] transition-colors">
                          {cat.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                          {cat.summary}
                        </p>
                      </div>

                      <ul className="space-y-1 border-t border-[var(--cs-border)] pt-3 text-xs text-[var(--cs-ink)]/90">
                        {highlights.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2">
                            <span
                              className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                                isCritical || isHigh ? 'bg-[#b91c1c]' : 'bg-[var(--cs-bronze)]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="truncate text-[var(--cs-sage-deep)]">
                          {cat.id === 'financial_fraud'
                            ? '1930 · cybercrime.gov.in'
                            : dest
                            ? dest.domain
                            : 'Verified Portal'}
                        </span>
                        <span className="shrink-0 text-[var(--cs-muted-subtle)]">
                          {guide.navigationSteps.length} steps
                        </span>
                      </div>

                      <span
                        className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-md px-3.5 py-2 text-[11px] font-bold tracking-wide transition-colors ${
                          isCritical
                            ? 'bg-[#b91c1c] text-white group-hover:bg-[#991b1b]'
                            : isHigh
                            ? 'border border-[#b91c1c]/40 bg-[#b91c1c]/10 text-[#991b1b] dark:text-[#fca5a5] group-hover:bg-[#b91c1c] group-hover:text-white'
                            : 'bg-[var(--cs-ink)] text-[var(--cs-bg)] group-hover:opacity-90'
                        }`}
                      >
                        <span className="truncate">{PRIMARY_ACTION_LABELS[cat.id]}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                </RevealOnScroll>
              );
            })}
          </div>

          {/* Clear Distinction Strip: Financial Fraud vs Fraud Comms vs Promotional Spam */}
          <div className="grid gap-3 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)]/65 p-4 text-xs md:grid-cols-3">
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 font-semibold text-[#991b1b] dark:text-[#fca5a5]">
                <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Already lost money?
              </p>
              <p className="leading-relaxed text-[var(--cs-muted)]">
                Call <strong className="font-mono text-[var(--cs-ink)]">1930</strong> immediately and file on <span className="font-mono text-[var(--cs-ink)]">cybercrime.gov.in</span>.
              </p>
            </div>
            <div className="space-y-1 md:border-l md:border-[var(--cs-border)] md:pl-4">
              <p className="font-semibold text-[var(--cs-ink)]">Suspected fraud call / SMS / WhatsApp?</p>
              <p className="leading-relaxed text-[var(--cs-muted)]">
                No money lost yet? Report on <span className="font-mono text-[var(--cs-ink)]">sancharsaathi.gov.in</span> (Chakshu) to block scam numbers.
              </p>
            </div>
            <div className="space-y-1 md:border-l md:border-[var(--cs-border)] md:pl-4">
              <p className="font-semibold text-[var(--cs-ink)]">Unwanted promotional ads only?</p>
              <p className="leading-relaxed text-[var(--cs-muted)]">
                Sales, loan, or real estate spam belongs on <span className="font-mono text-[var(--cs-ink)]">anubhav.trai.gov.in</span> / shortcode <span className="font-mono text-[var(--cs-ink)]">1909</span>.
              </p>
            </div>
          </div>
        </>
      )}

      {/* Dedicated Step-by-Step Guide Panel */}
      {selectedCategory && selectedGuide && (
        <div className="cs-guide-enter space-y-4">
          <IncidentGuidePanel
            key={selectedCategory.id}
            category={selectedCategory}
            guide={selectedGuide}
            checkedEvidence={checkedEvidence}
            onToggleEvidence={toggleEvidence}
          />

          {/* Quick Category Switcher */}
          <div className="flex flex-wrap gap-2 pt-1">
            {INCIDENT_CATEGORIES.map((cat) => {
              const active = cat.id === selectedCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`rounded-md border px-3 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                      : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-muted)] hover:border-[#b91c1c]/45 hover:text-[var(--cs-ink)]'
                  }`}
                >
                  {cat.code}. {cat.shortTitle}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Official Indian Government Portal Quick Directory */}
      <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
        {quickPortals.map((dest) => (
          <a
            key={dest.id}
            href={dest.url}
            target="_blank"
            rel="noopener noreferrer"
            className="cs-incident-card group flex items-center justify-between gap-3 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] px-4 py-3 text-left hover:border-[#b91c1c]/45"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--cs-ink)] group-hover:text-[#991b1b] dark:group-hover:text-[#fca5a5] transition-colors">
                {dest.name}
              </p>
              <p className="truncate font-mono text-[10px] text-[var(--cs-sage-deep)]">
                {dest.domain}
              </p>
            </div>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--cs-muted)] group-hover:text-[#b91c1c]" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}

