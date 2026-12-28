import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
} from 'lucide-react';
import type { ThreatSeverity } from '../types/cybershield';

export function GlassCard({
  children,
  className = '',
  hover = false,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div
      className={`cs-glass rounded-md ${hover ? 'cs-glass-hover' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  kicker,
  title,
  description,
  action,
}: {
  kicker?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl space-y-2">
        {kicker && (
          <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
            {kicker}
          </p>
        )}
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-[28px]">
          {title}
        </h2>
        {description && (
          <p className="text-sm leading-relaxed text-[var(--cs-muted)] sm:text-[15px]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function AnimatedCounter({
  target,
  suffix = '',
  prefix = '',
  duration = 700,
}: {
  target: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    let rafId = 0;
    let start: number | null = null;

    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = Math.max(0, now - start);
      const progress = Math.max(0, Math.min(1, elapsed / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return (
    <span className="font-mono tabular-nums">
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'sage',
  onDark = false,
}: {
  value: number;
  max?: number;
  label?: string;
  tone?: 'cyan' | 'blue' | 'purple' | 'emerald' | 'sage' | 'bronze' | 'graphite';
  onDark?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(1, max)) * 100)));
  const colorMap: Record<string, string> = {
    cyan: 'bg-[#A9C9A3]',
    emerald: 'bg-[#5B8255]',
    sage: onDark ? 'bg-[#A9C9A3]' : 'bg-[#6F9669]',
    blue: 'bg-[#B58A62]',
    bronze: 'bg-[#B58A62]',
    purple: onDark ? 'bg-[#A9C9A3]' : 'bg-[#171A19]',
    graphite: onDark ? 'bg-[#F4F0E8]' : 'bg-[#2E3431]',
  };

  return (
    <div className="space-y-1.5">
      {label && (
        <div
          className={`flex items-center justify-between gap-2 text-xs ${
            onDark ? 'text-[#D8D3C7]' : 'text-[var(--cs-muted)]'
          }`}
        >
          <span className="truncate">{label}</span>
          <span
            className={`font-mono tabular-nums shrink-0 ${
              onDark ? 'text-[#F4F0E8]' : 'text-[var(--cs-ink)]'
            }`}
          >
            {pct}%
          </span>
        </div>
      )}
      <div
        className={`h-1.5 w-full overflow-hidden rounded-full ${
          onDark ? 'bg-white/20' : 'bg-[var(--cs-surface)]'
        }`}
      >
        <div
          className={`h-full rounded-full ${colorMap[tone] || 'bg-[#6F9669]'} transition-[width] duration-300 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function RiskIndicator({
  severity,
  labelOverride,
}: {
  severity: ThreatSeverity;
  labelOverride?: string;
}) {
  const map = {
    low: {
      icon: CheckCircle2,
      text: labelOverride || 'Low Risk',
      cls: 'text-[var(--cs-sage-deep)]',
    },
    medium: {
      icon: Info,
      text: labelOverride || 'Medium Risk',
      cls: 'text-[var(--cs-bronze-deep)]',
    },
    high: {
      icon: AlertTriangle,
      text: labelOverride || 'High Risk',
      cls: 'text-[#9A4E28] dark:text-[#DF9C76]',
    },
    critical: {
      icon: AlertOctagon,
      text: labelOverride || 'Critical Risk',
      cls: 'text-[var(--cs-danger)]',
    },
  };
  const cfg = map[severity];
  const Icon = cfg.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium whitespace-nowrap shrink-0 ${cfg.cls}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.text}</span>
    </span>
  );
}

export function ModuleHeroBanner({
  imageSrc,
  imageAlt,
  kicker,
  title,
  description,
  children,
}: {
  imageSrc: string;
  imageAlt: string;
  kicker: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-lg border border-[var(--cs-border)] bg-[#171A19]">
      {!imgFailed ? (
        <img
          src={imageSrc}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#171A19]"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#171A19]/95 via-[#171A19]/82 to-[#171A19]/40"
      />
      <div className="relative z-10 flex flex-col gap-5 p-7 sm:p-9 lg:p-11">
        <div className="max-w-2xl space-y-2.5">
          <p className="cs-mono-label text-[#A9C9A3]">
            {kicker}
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F4F0E8] sm:text-[36px] sm:leading-[1.15]">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-[#D8D3C7] sm:text-[15px]">
            {description}
          </p>
        </div>
        {children && <div className="flex flex-wrap items-center gap-3 text-[#F4F0E8]">{children}</div>}
      </div>
    </div>
  );
}

export function AdvisoryBanner({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 text-sm text-[var(--cs-ink)]">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
      <p className="leading-relaxed text-[13px] text-[var(--cs-muted)]">{text}</p>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interface error occurred.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[320px] items-center justify-center p-6">
          <div className="cs-glass max-w-md space-y-3 rounded-md p-6 text-center">
            <AlertTriangle className="mx-auto h-7 w-7 text-[var(--cs-bronze-deep)]" />
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              Something went wrong
            </h2>
            <p className="text-sm text-[var(--cs-muted)]">
              {this.state.message.startsWith('{')
                ? 'A database permission or connection issue interrupted this view.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="cs-btn-primary px-4 py-2 text-sm whitespace-nowrap shrink-0"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
