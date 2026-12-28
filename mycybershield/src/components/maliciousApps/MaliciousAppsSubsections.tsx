import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Ban,
  Camera,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Eye,
  FolderOpen,
  HardDrive,
  Keyboard,
  Landmark,
  Layers,
  Lock,
  MapPin,
  Megaphone,
  MessageSquare,
  Mic,
  Package,
  Pause,
  PhoneCall,
  Play,
  Radar,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Square,
  Star,
  Store,
  Bell,
  Users,
  Accessibility,
} from 'lucide-react';
import {
  APP_ANALYSER_CATEGORIES,
  APP_ANALYSER_PRESETS,
  APP_BEHAVIOR_STEPS,
  ASSETS,
  EMERGENCY_HELPLINES,
  FAKE_APP_GAME_ROUNDS,
  MALICIOUS_APP_CASES,
  MALICIOUS_APP_REMEDIATION_STEPS,
  MALICIOUS_APP_TYPES,
  MOBILE_SECURITY_CHECKLIST,
  SAFE_INSTALL_GUIDE_ITEMS,
} from '../../data/cybershieldData';
import type {
  AppCategoryKey,
  AppPermissionKey,
  MaliciousAppCase,
  ThreatSeverity,
} from '../../types/cybershield';
import {
  analyzeAppPermissions,
  isSafeHttpUrl,
  PERMISSION_LABELS,
} from '../../utils/security';
import { GlassCard, ProgressBar, RiskIndicator, SectionHeader } from '../CyberUI';

const TYPE_ICONS = {
  eye: Eye,
  lock: Lock,
  landmark: Landmark,
  megaphone: Megaphone,
  copy: Copy,
  radar: Radar,
  package: Package,
} as const;

const BEHAVIOR_ICONS = {
  file: FolderOpen,
  sms: MessageSquare,
  accessibility: Accessibility,
  contacts: Users,
  location: MapPin,
  overlay: Layers,
  capture: Keyboard,
} as const;

const GUIDE_ICONS = {
  store: Store,
  badge: BadgeCheck,
  shield: ShieldCheck,
  star: Star,
  ban: Ban,
  refresh: RefreshCw,
} as const;

const PERMISSION_OPTIONS: Array<{
  key: AppPermissionKey;
  icon: React.ComponentType<{ className?: string }>;
  hint: string;
}> = [
  { key: 'camera', icon: Camera, hint: 'Photos, video, QR, or flash LED' },
  { key: 'microphone', icon: Mic, hint: 'Voice notes, calls, audio capture' },
  { key: 'location', icon: MapPin, hint: 'GPS / approximate area' },
  { key: 'contacts', icon: Users, hint: 'Saved phone numbers & emails' },
  { key: 'sms', icon: MessageSquare, hint: 'Incoming text messages & OTPs' },
  { key: 'accessibility', icon: Accessibility, hint: 'Read screen & tap buttons' },
  { key: 'notifications', icon: Bell, hint: 'Read alerts from other apps' },
  { key: 'storage', icon: HardDrive, hint: 'Device files, photos & receipts' },
];

function severityLabel(severity: ThreatSeverity) {
  if (severity === 'critical') return { text: 'Critical Risk', cls: 'text-[var(--cs-danger)]' };
  if (severity === 'high') return { text: 'High Risk', cls: 'text-[var(--cs-bronze-deep)]' };
  return { text: 'Moderate Risk', cls: 'text-[var(--cs-bronze-deep)]' };
}

export function UnderstandingMaliciousAppsSection({ onNext }: { onNext: () => void }) {
  return (
    <div className="space-y-8">
      <GlassCard className="overflow-hidden">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-4 p-6 sm:p-8 lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">
              Section 01 · Mobile Threat Fundamentals
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
              Not every harmful app looks dangerous on your screen
            </h2>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)] sm:text-base">
              Many malicious mobile apps pretend to be everyday utilities — flashlights, PDF viewers, loan tools, or system boosters — so users install them willingly and approve powerful permissions. Knowing the seven main categories helps you spot trouble before it starts.
            </p>
            <div className="flex items-start gap-3 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-[var(--cs-bronze-deep)]">
                Educational lab only: CyberShield never downloads, installs, executes, or scans real APK files.
              </p>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="p-4 pt-0 sm:p-6 sm:pt-0 lg:p-6 lg:pl-0">
              <div className="overflow-hidden rounded-lg border border-[var(--cs-border)] bg-[#171A19]">
                <img
                  src={ASSETS.maliciousAppAnatomy}
                  alt="Isometric dark glass smartphone surrounded by glowing blue permission icons representing camera, shield, voice, message, and location access"
                  className="mx-auto max-h-64 w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {MALICIOUS_APP_TYPES.map((item) => {
          const Icon = TYPE_ICONS[item.iconKey];
          const sev = severityLabel(item.severity);
          return (
            <GlassCard key={item.id} hover className="flex h-full flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className={`text-[11px] font-semibold ${sev.cls}`}>{sev.text}</span>
              </div>
              <div>
                <h3 className="text-base font-semibold text-[var(--cs-ink)]">{item.title}</h3>
                <p className="text-xs text-[var(--cs-bronze-deep)]">{item.tagline}</p>
              </div>
              <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{item.summary}</p>
              <div className="mt-auto space-y-2 border-t border-[var(--cs-border)] pt-3 text-xs">
                <p className="text-[var(--cs-muted)]">
                  <span className="font-semibold text-[var(--cs-ink)]">Common disguise: </span>
                  {item.commonDisguise}
                </p>
                <p className="text-[var(--cs-bronze-deep)]">
                  <span className="font-semibold text-[var(--cs-bronze-deep)]">Key warning: </span>
                  {item.keyWarning}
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
          See How Malicious Apps Work
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function HowMaliciousAppsWorkSection({ onNext }: { onNext: () => void }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const step = APP_BEHAVIOR_STEPS[activeIdx];
  const total = APP_BEHAVIOR_STEPS.length;
  const ActiveIcon = BEHAVIOR_ICONS[step.iconKey];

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
      setActiveIdx((prev) => {
        if (prev + 1 >= total) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3400);

    return () => window.clearInterval(timer);
  }, [isPlaying, total]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (activeIdx >= total - 1) setActiveIdx(0);
    setIsPlaying(true);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Section 02 · Interactive Behavior Diagram"
        title="How malicious apps abuse phone access step by step"
        description="Explore each of the seven common abuse paths below or run the guided walkthrough to see how a single risky permission can expose personal data."
        action={
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-4 py-2 text-xs font-semibold text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] whitespace-nowrap shrink-0"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pause Diagram
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {activeIdx >= total - 1 ? 'Replay Diagram' : 'Play Diagram'}
              </>
            )}
          </button>
        }
      />

      {/* Interactive selector strip */}
      <GlassCard className="p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {APP_BEHAVIOR_STEPS.map((item, idx) => {
            const Icon = BEHAVIOR_ICONS[item.iconKey];
            const active = idx === activeIdx;
            const past = idx < activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIdx(idx);
                }}
                className={`flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]'
                    : past
                    ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-ink)] hover:border-[var(--cs-bronze)]'
                    : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:border-[var(--cs-border-strong)] hover:text-[var(--cs-ink)]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon
                    className={`h-4 w-4 ${active ? 'text-[var(--cs-bronze-deep)]' : past ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-muted-subtle)]'}`}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[10px] text-[var(--cs-muted)]">0{item.step}</span>
                </div>
                <span className="text-xs font-medium leading-tight">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
        <ProgressBar
          value={activeIdx + 1}
          max={total}
          label={`Behavior Diagram · Step ${step.step} of ${total}`}
          tone="cyan"
        />
      </GlassCard>

      {/* Main animated visual + explanation */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Conceptual smartphone visual diagram */}
        <GlassCard className="flex flex-col items-center justify-center p-6 lg:col-span-5">
          <div className="relative flex w-full max-w-[260px] flex-col rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-surface)] p-4 shadow-lg">
            <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[var(--cs-surface-hover)]" />
            <div className="flex items-center justify-between text-[10px] font-mono text-[var(--cs-muted)] pb-3 border-b border-[var(--cs-border)]">
              <span>Fictional Device</span>
              <span>Illustration</span>
            </div>

            <div key={step.id} className="cs-fade-slide py-5 space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] p-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
                  <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--cs-ink)] truncate">{step.shortLabel}</p>
                  <p className="text-[11px] text-[var(--cs-bronze-deep)]">Simulated access flow</p>
                </div>
              </div>

              {step.iconKey === 'overlay' ? (
                <div className="space-y-2 rounded-xl border border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] p-3">
                  <p className="text-[11px] font-semibold text-[var(--cs-bronze-deep)]">
                    Fake Layer Drawn Over Bank App
                  </p>
                  <div className="h-2.5 w-4/5 rounded bg-[var(--cs-surface-hover)]" />
                  <div className="h-6 w-full rounded-md border border-[var(--cs-bronze)]/55 bg-[var(--cs-surface)]" />
                  <p className="text-[10px] text-[var(--cs-bronze-deep)]">
                    Educational mock: never enter PINs inside unexpected double prompts.
                  </p>
                </div>
              ) : step.iconKey === 'sms' ? (
                <div className="space-y-2 rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] p-3">
                  <p className="text-[11px] font-semibold text-[var(--cs-danger)]">Incoming Alert Intercepted</p>
                  <p className="font-mono text-[11px] text-[var(--cs-ink)]">Code: [XXXXXX]</p>
                  <p className="text-[10px] text-[var(--cs-danger)]">
                    A harmful app reads the alert silently without your tap.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
                  <p className="text-[11px] font-semibold text-[var(--cs-ink)]">Abuse Pathway</p>
                  <p className="text-[11px] leading-relaxed text-[var(--cs-bronze-deep)]">{step.dataFlowLabel}</p>
                </div>
              )}

              <div className="flex items-center justify-center gap-2 text-[10px] font-medium text-[var(--cs-sage-deep)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Revoke in Settings → Permissions</span>
              </div>
            </div>

            <div className="mx-auto mt-2 h-1 w-20 rounded-full bg-[var(--cs-surface-hover)]" />
          </div>
        </GlassCard>

        {/* Step details */}
        <GlassCard key={step.id} className="cs-fade-slide flex flex-col justify-between space-y-5 p-6 sm:p-8 lg:col-span-7">
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="font-mono text-xs font-medium text-[var(--cs-bronze-deep)]">
                Mechanism 0{step.step} of 0{total}
              </p>
              <h3 className="text-2xl font-semibold text-[var(--cs-ink)]">{step.title}</h3>
            </div>

            <p className="text-sm leading-relaxed text-[var(--cs-ink)] sm:text-base">
              {step.summary}
            </p>

            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-bronze-deep)]">
                Fictional Example
              </p>
              <p className="text-sm leading-relaxed text-[var(--cs-ink)]">{step.exampleScenario}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-danger)]">
                  What Is at Risk
                </p>
                <p className="text-xs leading-relaxed text-[var(--cs-muted)] sm:text-sm">
                  {step.whatIsAtRisk}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-4 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-sage-deep)]">
                  How to Block It
                </p>
                <p className="text-xs leading-relaxed text-[var(--cs-sage-deep)] sm:text-sm">
                  {step.howToBlock}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={activeIdx === 0}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIdx((prev) => Math.max(0, prev - 1));
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-medium text-[var(--cs-ink)] hover:border-[var(--cs-bronze)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                disabled={activeIdx >= total - 1}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIdx((prev) => Math.min(total - 1, prev + 1));
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-medium text-[var(--cs-ink)] hover:border-[var(--cs-bronze)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              Try Permission Analyser
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

export function PermissionAnalyserSection({
  completedIds,
  onCompleteAudit,
  onNext,
}: {
  completedIds: string[];
  onCompleteAudit: (appId: string, xpEarned: number) => void;
  onNext: () => void;
}) {
  // Interactive category + permission analyser state
  const [category, setCategory] = useState<AppCategoryKey>('flashlight');
  const [selectedPerms, setSelectedPerms] = useState<AppPermissionKey[]>(['camera', 'sms']);

  // Existing fictional app profile audit lab state
  const [selectedCaseId, setSelectedCaseId] = useState(MALICIOUS_APP_CASES[0].id);
  const [verdict, setVerdict] = useState<'malicious' | 'suspicious' | 'safe' | null>(null);

  const analysis = analyzeAppPermissions(category, selectedPerms);
  const activeCategoryObj = APP_ANALYSER_CATEGORIES.find((c) => c.key === category)!;

  const appCase: MaliciousAppCase =
    MALICIOUS_APP_CASES.find((a) => a.id === selectedCaseId) || MALICIOUS_APP_CASES[0];

  const togglePerm = (key: AppPermissionKey) => {
    setSelectedPerms((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const applyPreset = (cat: AppCategoryKey, perms: AppPermissionKey[]) => {
    setCategory(cat);
    setSelectedPerms(perms);
  };

  const handleSelectCase = (id: string) => {
    setSelectedCaseId(id);
    setVerdict(null);
  };

  const handleClassifyCase = (choice: 'malicious' | 'suspicious' | 'safe') => {
    setVerdict(choice);
    const exactMatch = choice === appCase.verdict;
    onCompleteAudit(appCase.id, exactMatch ? 60 : 25);
  };

  const meterColor =
    analysis.overallLevel === 'excessive'
      ? 'bg-[var(--cs-danger)]'
      : analysis.overallLevel === 'review'
      ? 'bg-[var(--cs-bronze)]'
      : 'bg-[var(--cs-sage)]';

  const meterWidthClass =
    analysis.riskScore >= 90
      ? 'w-[95%]'
      : analysis.riskScore >= 75
      ? 'w-[80%]'
      : analysis.riskScore >= 55
      ? 'w-[60%]'
      : analysis.riskScore >= 35
      ? 'w-[42%]'
      : analysis.riskScore >= 15
      ? 'w-[22%]'
      : analysis.riskScore > 0
      ? 'w-[10%]'
      : 'w-0';

  return (
    <div className="space-y-10">
      <section className="space-y-6">
        <SectionHeader
          kicker="Section 03 · Interactive Permission Analyser"
          title="Test whether an app’s permissions match its purpose"
          description="Choose a fictional app category and toggle requested permissions to see an instant educational risk explanation. No real apps or files are scanned."
        />

        {/* Quick presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[var(--cs-muted)] mr-1">Try an example:</span>
          {APP_ANALYSER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.category, preset.permissions)}
              className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--cs-bronze-deep)] transition-colors hover:border-[var(--cs-bronze)] hover:bg-[var(--cs-bronze-soft)] whitespace-nowrap shrink-0"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Controls */}
          <GlassCard className="space-y-6 p-6 lg:col-span-6">
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-muted)]">
                1. Fictional App Category
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {APP_ANALYSER_CATEGORIES.map((cat) => {
                  const active = cat.key === category;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setCategory(cat.key)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]'
                          : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:border-[var(--cs-border-strong)]'
                      }`}
                    >
                      <p className="text-xs font-semibold">{cat.label}</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[var(--cs-muted)]">
                        {cat.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cs-muted)]">
                  2. Toggle Requested Permissions
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPerms([])}
                  className="text-xs text-[var(--cs-muted)] hover:text-[var(--cs-bronze-deep)]"
                >
                  Clear all
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {PERMISSION_OPTIONS.map((perm) => {
                  const Icon = perm.icon;
                  const checked = selectedPerms.includes(perm.key);
                  return (
                    <button
                      key={perm.key}
                      type="button"
                      onClick={() => togglePerm(perm.key)}
                      className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                        checked
                          ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]'
                          : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:border-[var(--cs-border-strong)]'
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${checked ? 'text-[var(--cs-bronze-deep)]' : 'text-[var(--cs-muted-subtle)]'}`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold">{PERMISSION_LABELS[perm.key]}</p>
                        <p className="text-[11px] text-[var(--cs-muted)]">{perm.hint}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </GlassCard>

          {/* Live risk evaluation */}
          <GlassCard className="flex flex-col space-y-5 p-6 lg:col-span-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--cs-border)] pb-4">
              <div>
                <p className="text-xs font-medium text-[var(--cs-bronze-deep)]">
                  Educational Assessment · {activeCategoryObj.label}
                </p>
                <h3 className="mt-1 text-xl font-semibold text-[var(--cs-ink)]">
                  {selectedPerms.length === 0
                    ? 'Select permissions to inspect'
                    : analysis.overallLevel === 'excessive'
                    ? 'Excessive Risk Profile'
                    : analysis.overallLevel === 'review'
                    ? 'Needs Closer Review'
                    : 'Reasonable Permission Match'}
                </h3>
              </div>
              <div className="text-right">
                <p className="font-mono text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
                  {analysis.riskScore}/100
                </p>
                <p className="text-[11px] text-[var(--cs-muted)]">Risk Index</p>
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--cs-surface-hover)]">
              <div
                className={`h-full rounded-full transition-[width] duration-300 ease-out ${meterWidthClass} ${meterColor}`}
              />
            </div>

            <p className="text-sm leading-relaxed text-[var(--cs-ink)]">{analysis.summary}</p>

            <div className="flex-1 space-y-2.5">
              {analysis.evaluations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--cs-border)] bg-[var(--cs-surface)] p-6 text-center text-xs text-[var(--cs-muted)]">
                  Toggle one or more permissions on the left, or pick a preset above to view per-permission risk explanations.
                </div>
              ) : (
                analysis.evaluations.map((ev) => {
                  const badge =
                    ev.verdict === 'critical'
                      ? { label: 'Critical Risk', cls: 'text-[var(--cs-danger)]' }
                      : ev.verdict === 'unnecessary'
                      ? { label: 'Unnecessary', cls: 'text-[var(--cs-bronze-deep)]' }
                      : ev.verdict === 'optional'
                      ? { label: 'Optional', cls: 'text-[var(--cs-bronze-deep)]' }
                      : { label: 'Expected', cls: 'text-[var(--cs-sage-deep)]' };
                  return (
                    <div
                      key={ev.key}
                      className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--cs-ink)]">{ev.label}</p>
                        <span className={`text-xs font-semibold ${badge.cls}`}>{badge.label}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{ev.reason}</p>
                    </div>
                  );
                })
              )}
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Real-world-style fictional app audit cases for XP */}
      <section className="space-y-4">
        <SectionHeader
          kicker="Hands-On Audit Practice"
          title="Classify four fictional app profiles"
          description="Apply what you learned by reviewing each fictional app listing, source, and requested permissions to earn learning XP."
        />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-4">
            {MALICIOUS_APP_CASES.map((item) => {
              const active = item.id === selectedCaseId;
              const done = completedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCase(item.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-paper)] hover:border-[var(--cs-border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--cs-muted)]">
                    <span>{item.category}</span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-[var(--cs-sage-deep)]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Audited
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--cs-ink)]">{item.appName}</p>
                  <p className="mt-0.5 truncate text-xs text-[var(--cs-muted)]">{item.source}</p>
                </button>
              );
            })}
          </div>

          <GlassCard className="space-y-5 p-6 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--cs-border)] pb-4">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[var(--cs-ink)]">{appCase.appName}</h3>
                  <p className="font-mono text-xs text-[var(--cs-muted)]">{appCase.packageName}</p>
                  <p className="mt-1 text-xs text-[var(--cs-muted)]">
                    Source: {appCase.source} · {appCase.installCount}
                  </p>
                </div>
              </div>
              <span className="text-xs text-[var(--cs-muted)]">{appCase.ratingNote}</span>
            </div>

            <div className="divide-y divide-[var(--cs-border)] overflow-hidden rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)]">
              {appCase.permissions.map((perm) => (
                <div key={perm.technicalKey} className="space-y-1 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[var(--cs-ink)]">{perm.name}</p>
                      <p className="font-mono text-[11px] text-[var(--cs-muted)]">{perm.technicalKey}</p>
                    </div>
                    <RiskIndicator severity={perm.risk} />
                  </div>
                  <p className="text-xs text-[var(--cs-muted)]">
                    <span className="text-[var(--cs-muted)]">Developer excuse:</span> {perm.whyRequestedClaim}
                  </p>
                  {verdict && (
                    <p className="text-xs text-[var(--cs-bronze-deep)]">
                      <span className="font-medium">Actual risk:</span> {perm.actualRisk}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {!verdict ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleClassifyCase('malicious')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-danger-soft)] px-4 py-2 text-xs font-semibold text-[var(--cs-danger)] hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  Malicious Risk
                </button>
                <button
                  type="button"
                  onClick={() => handleClassifyCase('suspicious')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-bronze-soft)] px-4 py-2 text-xs font-semibold text-[var(--cs-ink)] hover:bg-[#B58A62] whitespace-nowrap shrink-0"
                >
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  Suspicious
                </button>
                <button
                  type="button"
                  onClick={() => handleClassifyCase('safe')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-sage-soft)] px-4 py-2 text-xs font-semibold text-[var(--cs-sage-deep)] hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Least-Privilege / Safe
                </button>
              </div>
            ) : (
              <div
                className={`space-y-2.5 rounded-xl border p-4 ${
                  verdict === appCase.verdict
                    ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                    : 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]'
                }`}
              >
                <p className="text-sm font-semibold text-[var(--cs-ink)]">
                  {verdict === appCase.verdict
                    ? `Accurate classification: ${appCase.verdict.toUpperCase()} (+60 XP)`
                    : `Expected classification: ${appCase.verdict.toUpperCase()} (+25 XP)`}
                </p>
                <p className="text-xs leading-relaxed text-[var(--cs-ink)]">{appCase.summary}</p>
                <p className="text-xs text-[var(--cs-bronze-deep)]">Safer choice: {appCase.saferAlternative}</p>
              </div>
            )}
          </GlassCard>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
        >
          Read Safe Install Guide
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function SafeInstallGuideSection({ onNext }: { onNext: () => void }) {
  return (
    <div className="space-y-8">
      <GlassCard className="overflow-hidden">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 p-6 sm:p-8 lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">
              Section 04 · Safe App Installation Guide
            </p>
            <h2 className="text-2xl font-semibold text-[var(--cs-ink)] sm:text-3xl">
              Six quick checks before tapping Install
            </h2>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)] sm:text-base">
              Spending 30 seconds verifying an app’s store source, publisher identity, recent reviews, and requested permissions stops the vast majority of fake apps and spyware before they touch your device.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="p-4 pt-0 sm:p-6 sm:pt-0 lg:p-6 lg:pl-0">
              <div className="overflow-hidden rounded-lg border border-[var(--cs-border)] bg-[#171A19]">
                <img
                  src={ASSETS.fakeAppVsReal}
                  alt="Side-by-side glass icons contrasting a glowing verified cyan shield app tile with a cracked unverified smoked-glass tile"
                  className="mx-auto max-h-56 w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SAFE_INSTALL_GUIDE_ITEMS.map((item) => {
          const Icon = GUIDE_ICONS[item.iconKey];
          return (
            <GlassCard key={item.id} hover className="flex h-full flex-col gap-3 p-5">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="font-mono text-xs text-[var(--cs-muted)]">Step 0{item.step}</span>
              </div>
              <h3 className="text-base font-semibold text-[var(--cs-ink)]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{item.summary}</p>
              <p className="mt-auto border-t border-[var(--cs-border)] pt-3 text-xs font-medium text-[var(--cs-sage-deep)]">
                Tip: {item.tip}
              </p>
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
          Open Mobile Security Checklist
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

const CHECKLIST_STORAGE_KEY = 'cybershield_mobile_checklist_v1';

export function MobileSecurityChecklistSection({ onNext }: { onNext: () => void }) {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  const toggle = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const total = MOBILE_SECURITY_CHECKLIST.length;

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Section 05 · Personal Device Hygiene"
        title="Mobile Security Checklist"
        description="Check off the protective habits you have already enabled on your smartphone. Your progress stays saved on this browser."
        action={
          checkedIds.length > 0 ? (
            <button
              type="button"
              onClick={() => setCheckedIds([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cs-border)] px-3.5 py-2 text-xs text-[var(--cs-muted)] hover:border-[var(--cs-bronze)] hover:text-[var(--cs-ink)] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Checks
            </button>
          ) : undefined
        }
      />

      <GlassCard className="space-y-5 p-6 sm:p-8">
        <ProgressBar
          value={checkedIds.length}
          max={total}
          label={`Practices Completed (${checkedIds.length} of ${total})`}
          tone="emerald"
        />

        <div className="divide-y divide-[var(--cs-border)] rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)]">
          {MOBILE_SECURITY_CHECKLIST.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggle(item.id)}
                className="flex w-full items-start gap-4 p-4 text-left transition-colors hover:bg-white/[0.03] sm:p-5"
              >
                <span className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckSquare className="h-5 w-5 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                  ) : (
                    <Square className="h-5 w-5 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
                  )}
                </span>
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold sm:text-base ${
                        done ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-ink)]'
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="text-[11px] font-medium text-[var(--cs-bronze-deep)]">{item.area}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        {checkedIds.length === total && (
          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-4 text-sm text-[var(--cs-sage-deep)]">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
            Excellent mobile hygiene — every practice on this checklist is marked complete.
          </div>
        )}
      </GlassCard>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
        >
          Play Fake App Identification Game
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function FakeAppGameSection({
  onCompleteAudit,
  onNext,
}: {
  onCompleteAudit: (appId: string, xpEarned: number) => void;
  onNext: () => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const rounds = FAKE_APP_GAME_ROUNDS;
  const round = rounds[roundIdx];
  const pickedListing = round.listings.find((l) => l.id === pickedId) || null;

  const handlePick = (listingId: string) => {
    if (pickedId || finished) return;
    setPickedId(listingId);
    const chosen = round.listings.find((l) => l.id === listingId);
    if (chosen?.isSuspicious) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNextRound = () => {
    if (roundIdx + 1 < rounds.length) {
      setRoundIdx((prev) => prev + 1);
      setPickedId(null);
      return;
    }
    const xp = correctCount >= 3 ? 75 : 35;
    onCompleteAudit('fake-app-game', xp);
    setFinished(true);
  };

  const handleRestart = () => {
    setRoundIdx(0);
    setPickedId(null);
    setCorrectCount(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <GlassCard className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--cs-border)] pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--cs-bronze-deep)]">Fake App Game Complete</p>
            <h2 className="text-2xl font-semibold text-[var(--cs-ink)]">
              You spotted {correctCount} of {rounds.length} suspicious app listings
            </h2>
            <p className="text-sm text-[var(--cs-muted)]">
              {correctCount >= 3
                ? 'Sharp eye! You caught the classic sideloading, spelling, and permission red flags (+75 XP).'
                : 'Good practice! Replay anytime to sharpen your checks on developer names and permissions (+35 XP).'}
            </p>
          </div>
          <p className="font-mono text-4xl font-semibold tabular-nums text-[var(--cs-ink)]">
            {Math.round((correctCount / rounds.length) * 100)}%
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-ink)] hover:border-[var(--cs-bronze)] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Play Again
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
          >
            View Removal & Recovery Steps
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Section 06 · Spot the Fake App"
        title="Fake App Identification Game"
        description="Compare two fictional app listings side by side and click whichever one looks suspicious."
      />

      <GlassCard className="space-y-6 p-6 sm:p-8">
        <ProgressBar
          value={roundIdx + (pickedId ? 1 : 0)}
          max={rounds.length}
          label={`Round ${roundIdx + 1} of ${rounds.length} · ${round.category} (Score: ${correctCount})`}
          tone="blue"
        />

        <p className="text-base font-medium text-[var(--cs-ink)]">{round.prompt}</p>

        <div className="grid gap-5 md:grid-cols-2">
          {round.listings.map((listing) => {
            const isPicked = pickedId === listing.id;
            let borderCls =
              'border-[var(--cs-border)] bg-[var(--cs-surface)] hover:border-[var(--cs-bronze)] hover:bg-[var(--cs-surface)]';
            if (pickedId) {
              if (listing.isSuspicious) {
                borderCls = 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]';
              } else {
                borderCls = isPicked
                  ? 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)]'
                  : 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]';
              }
            }

            return (
              <button
                key={listing.id}
                type="button"
                disabled={Boolean(pickedId)}
                onClick={() => handlePick(listing.id)}
                className={`flex h-full flex-col gap-4 rounded-lg border p-5 text-left transition-colors ${borderCls}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-bronze-deep)]">
                      <Smartphone className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--cs-ink)]">{listing.appName}</h3>
                      <p className="text-xs text-[var(--cs-muted)]">{listing.developer}</p>
                    </div>
                  </div>
                  {pickedId && (
                    <span
                      className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                        listing.isSuspicious ? 'text-[var(--cs-bronze-deep)]' : 'text-[var(--cs-sage-deep)]'
                      }`}
                    >
                      {listing.isSuspicious ? 'Suspicious' : 'Legitimate Example'}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-[var(--cs-muted)]">
                  <p className="font-mono text-[11px] text-[var(--cs-muted)]">{listing.packageName}</p>
                  <p>
                    <span className="text-[var(--cs-muted)]">Source:</span> {listing.source}
                  </p>
                  <p>
                    <span className="text-[var(--cs-muted)]">Stats:</span> {listing.installs} · {listing.rating}
                  </p>
                  <p>
                    <span className="text-[var(--cs-muted)]">Updated:</span> {listing.lastUpdated}
                  </p>
                </div>

                <div className="space-y-1 border-t border-[var(--cs-border)] pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cs-muted)]">
                    Permissions Requested
                  </p>
                  <ul className="space-y-0.5 text-xs text-[var(--cs-ink)]">
                    {listing.permissionsSummary.map((perm) => (
                      <li key={perm}>• {perm}</li>
                    ))}
                  </ul>
                </div>

                <p className="mt-auto rounded-lg bg-[var(--cs-surface)] p-3 text-xs italic leading-relaxed text-[var(--cs-muted)]">
                  “{listing.reviewSnippet}”
                </p>

                {pickedId && listing.redFlags.length > 0 && (
                  <div className="space-y-1 border-t border-[var(--cs-bronze)]/55 pt-3">
                    <p className="text-xs font-semibold text-[var(--cs-bronze-deep)]">Warning signs found:</p>
                    <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--cs-bronze-deep)]">
                      {listing.redFlags.map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {pickedListing && (
          <div className="cs-fade-slide space-y-4">
            <div
              className={`rounded-xl border p-4 text-sm leading-relaxed ${
                pickedListing.isSuspicious
                  ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                  : 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
              }`}
            >
              <p className="mb-1 font-semibold">
                {pickedListing.isSuspicious
                  ? 'Correct — you spotted the suspicious listing'
                  : 'Not quite — review the warning signs highlighted above'}
              </p>
              <p>{round.explanation}</p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextRound}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {roundIdx + 1 < rounds.length ? 'Next Round' : 'Finish Game & Score'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}

export function RemediationGuideSection() {
  return (
    <div className="space-y-8">
      <SectionHeader
        kicker="Section 07 · Safe Recovery Steps"
        title="What to do if a malicious app is installed"
        description="Follow this calm, ordered recovery sequence to stop unauthorized access, remove the app safely, secure accounts from a trusted device, and notify your bank if needed."
      />

      <div className="space-y-4">
        {MALICIOUS_APP_REMEDIATION_STEPS.map((item) => (
          <GlassCard key={item.id} className="space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] font-mono text-xs font-semibold text-[var(--cs-bronze-deep)]">
                  0{item.step}
                </span>
                <h3 className="text-lg font-semibold text-[var(--cs-ink)]">{item.title}</h3>
              </div>
              <span
                className={`text-xs font-semibold ${
                  item.priority === 'Immediate'
                    ? 'text-[var(--cs-bronze-deep)]'
                    : item.priority === 'Recovery'
                    ? 'text-[var(--cs-bronze-deep)]'
                    : 'text-[var(--cs-sage-deep)]'
                }`}
              >
                {item.priority}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{item.summary}</p>
            <ul className="space-y-2">
              {item.actions.map((action) => (
                <li key={action} className="flex items-start gap-2.5 text-sm text-[var(--cs-ink)]">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]"
                    aria-hidden="true"
                  />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
        ))}
      </div>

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
    </div>
  );
}
