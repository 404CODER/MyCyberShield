import React, { useEffect, useRef } from 'react';
import {
  ArrowRight,
  ImageOff,
  KeyRound,
  MessageSquareWarning,
  PhoneCall,
  PhoneOff,
  ShieldAlert,
  Siren,
  Smartphone,
  UserX,
  Wallet,
  X,
} from 'lucide-react';
import type { IncidentCategoryId } from '../../data/incidentRoutingData';

export const URGENT_POPUP_STORAGE_KEY = 'cybershield_hide_urgent_popup_v1';

interface QuickIncidentOption {
  categoryId: IncidentCategoryId;
  title: string;
  description: string;
  actionLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  urgent?: boolean;
  portalHint: string;
}

const QUICK_INCIDENT_OPTIONS: readonly QuickIncidentOption[] = [
  {
    categoryId: 'lost_mobile',
    title: 'Lost or Stolen Mobile Phone',
    description: 'Block your lost phone IMEI via CEIR, file a police report, and secure your SIM.',
    actionLabel: 'Report / Block Here',
    icon: Smartphone,
    portalHint: 'www.ceir.gov.in',
  },
  {
    categoryId: 'private_images',
    title: 'Private Photos or Videos Leaked',
    description: 'Confidential reporting steps for leaked, morphed, or threatened private media.',
    actionLabel: 'Get Help Here',
    icon: ImageOff,
    urgent: true,
    portalHint: 'cybercrime.gov.in',
  },
  {
    categoryId: 'deepfake_ai',
    title: 'Deepfake or AI-generated Image/Video Abuse',
    description: 'Report fake AI videos, cloned voice scams, or image-based blackmail.',
    actionLabel: 'Report Here',
    icon: ShieldAlert,
    urgent: true,
    portalHint: 'cybercrime.gov.in',
  },
  {
    categoryId: 'hacked_accounts',
    title: 'Hacked Instagram / Facebook Account',
    description: 'Official recovery steps for Instagram, Facebook, WhatsApp, and Gmail accounts.',
    actionLabel: 'Get Help Here',
    icon: KeyRound,
    portalHint: 'Official Recovery',
  },
  {
    categoryId: 'financial_fraud',
    title: 'UPI / Bank / Online Payment Fraud',
    description: 'Lost money? Call 1930 immediately and follow the step-by-step freeze guide.',
    actionLabel: 'Report Immediately',
    icon: Wallet,
    urgent: true,
    portalHint: '1930 · cybercrime.gov.in',
  },
  {
    categoryId: 'cyberbullying_harassment',
    title: 'Cyberbullying, Blackmail or Online Harassment',
    description: 'Steps for threats, stalking, blackmail, and repeated abusive calls or messages.',
    actionLabel: 'Report Here',
    icon: PhoneOff,
    urgent: true,
    portalHint: 'cybercrime.gov.in',
  },
  {
    categoryId: 'fake_profiles_identity',
    title: 'Fake Social Media Profile / Identity Theft',
    description: 'Report impersonation accounts misusing your name, photo, or identity.',
    actionLabel: 'Report Here',
    icon: UserX,
    portalHint: 'cybercrime.gov.in',
  },
  {
    categoryId: 'suspicious_comms',
    title: 'Suspicious Calls, SMS or WhatsApp Messages',
    description: 'Report fake KYC, bank, or government scam attempts before losing money.',
    actionLabel: 'Report Here',
    icon: MessageSquareWarning,
    portalHint: 'sancharsaathi.gov.in',
  },
];

interface UrgentReportingModalProps {
  open: boolean;
  dontShowAgain: boolean;
  onToggleDontShowAgain: (value: boolean) => void;
  onClose: () => void;
  onSelectCategory: (categoryId: IncidentCategoryId) => void;
  onViewAllOptions: () => void;
}

export function UrgentReportingModal({
  open,
  dontShowAgain,
  onToggleDontShowAgain,
  onClose,
  onSelectCategory,
  onViewAllOptions,
}: UrgentReportingModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="cs-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-[#171A19]/75 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="urgent-reporting-modal-title"
      aria-describedby="urgent-reporting-modal-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cs-modal-card relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-xl border border-[#b91c1c]/35 bg-[var(--cs-paper)] shadow-2xl sm:max-h-[90vh] sm:rounded-xl">
        {/* Top Red Emergency Accent Strip */}
        <div className="h-1.5 w-full shrink-0 bg-[#b91c1c]" aria-hidden="true" />

        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--cs-border)] bg-[var(--cs-paper)] px-5 pb-4 pt-4 sm:px-6 sm:pt-5">
          <div className="flex items-start gap-3 min-w-0">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#b91c1c]/30 bg-[#b91c1c] text-white shadow-sm">
              <Siren className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.09em] text-[#b91c1c] dark:text-[#f87171]">
                Emergency Assistance Centre · Verified Official Guides
              </p>
              <h2
                id="urgent-reporting-modal-title"
                className="font-display text-lg font-bold tracking-tight text-[var(--cs-ink)] sm:text-2xl"
              >
                NEED TO REPORT A CYBERCRIME?
              </h2>
              <p
                id="urgent-reporting-modal-desc"
                className="text-xs leading-relaxed text-[var(--cs-muted)] sm:text-sm"
              >
                Facing an online scam, hacked account, leaked private content or another cyber incident? Find the correct official reporting channel here.
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close emergency reporting popup"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-border-strong)] hover:bg-[var(--cs-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5 space-y-4">
          {/* Compact Emergency Call Strip */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <a
              href="tel:1930"
              className="cs-press flex items-center justify-between gap-3 rounded-lg border border-[#b91c1c]/40 bg-[#b91c1c]/10 px-4 py-2.5 text-left transition-colors hover:bg-[#b91c1c]/15"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#b91c1c] text-white">
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#991b1b] dark:text-[#fca5a5]">
                    Financial Cyber Fraud
                  </p>
                  <p className="text-xs font-medium text-[var(--cs-ink)]">
                    Call <span className="font-mono font-bold">1930</span> immediately
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#b91c1c]" aria-hidden="true" />
            </a>

            <a
              href="tel:112"
              className="cs-press flex items-center justify-between gap-3 rounded-lg border border-[#b91c1c]/30 bg-[var(--cs-surface)] px-4 py-2.5 text-left transition-colors hover:border-[#b91c1c]/55"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#b91c1c]/35 bg-[#b91c1c]/12 text-[#b91c1c]">
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--cs-muted)]">
                    Immediate Physical Danger
                  </p>
                  <p className="text-xs font-medium text-[var(--cs-ink)]">
                    Dial <span className="font-mono font-bold">112</span> for emergency help
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--cs-muted)]" aria-hidden="true" />
            </a>
          </div>

          {/* 8 Quick-Access Incident Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {QUICK_INCIDENT_OPTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.categoryId}
                  type="button"
                  onClick={() => onSelectCategory(item.categoryId)}
                  className={`cs-incident-card cs-press group flex h-full flex-col justify-between gap-3 rounded-lg border p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                    item.urgent
                      ? 'border-[#b91c1c]/30 bg-[var(--cs-paper)] hover:border-[#b91c1c]/65 hover:bg-[#b91c1c]/[0.04]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-bg)]/55 hover:border-[#b91c1c]/50 hover:bg-[var(--cs-surface)]/75'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        item.urgent
                          ? 'border-[#b91c1c]/30 bg-[#b91c1c]/10 text-[#b91c1c] group-hover:bg-[#b91c1c] group-hover:text-white'
                          : 'border-[var(--cs-border-strong)] bg-[var(--cs-paper)] text-[#b91c1c] group-hover:border-[#b91c1c]/45 group-hover:bg-[#b91c1c]/10'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-display text-sm font-semibold leading-snug text-[var(--cs-ink)] group-hover:text-[#991b1b] dark:group-hover:text-[#fca5a5] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--cs-border)] pt-2.5 text-[11px]">
                    <span className="truncate font-mono text-[var(--cs-muted-subtle)]">
                      {item.portalHint}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#b91c1c] dark:text-[#fca5a5]">
                      {item.actionLabel}
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Safety Disclaimer */}
          <p className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]/65 px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--cs-muted)]">
            <strong className="font-semibold text-[var(--cs-ink)]">Safety Notice:</strong> Selecting an option opens a step-by-step guide inside CyberShield before directing you to verified official government portals. CyberShield does not submit complaints or collect passwords, OTPs, PINs, or private images.
          </p>
        </div>

        {/* Footer Controls */}
        <div className="flex shrink-0 flex-col gap-3 border-t border-[var(--cs-border)] bg-[var(--cs-surface)]/75 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--cs-muted)] select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => onToggleDontShowAgain(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--cs-border-strong)] accent-[#b91c1c]"
            />
            <span>Don&apos;t show this again (reopen anytime via REPORT NOW)</span>
          </label>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="cs-btn-secondary min-h-10 px-4 py-2 text-xs font-medium whitespace-nowrap"
            >
              Continue to Website
            </button>
            <button
              type="button"
              onClick={onViewAllOptions}
              className="cs-press inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#b91c1c] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#991b1b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] whitespace-nowrap"
            >
              View All Reporting Options
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
