import React from 'react';
import { GitMerge, Link2, MessageSquare, QrCode, Smartphone, Trash2 } from 'lucide-react';
import type {
  ArtifactSource,
  CorrelatedCluster,
  ThreatArtifact,
} from '../../utils/threatCorrelation';
import { GlassCard } from '../CyberUI';

const SOURCE_META: Record<
  ArtifactSource,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  message: { label: 'SMS / Email', icon: MessageSquare },
  url: { label: 'URL', icon: Link2 },
  qr: { label: 'QR Code', icon: QrCode },
  permissions: { label: 'App Perms', icon: Smartphone },
};

export function CorrelationPanel({
  artifacts,
  clusters,
  onClear,
}: {
  artifacts: ThreatArtifact[];
  clusters: CorrelatedCluster[];
  onClear: () => void;
}) {
  if (artifacts.length === 0) return null;

  return (
    <section
      aria-labelledby="correlation-heading"
      className="space-y-4 border-t border-[var(--cs-border)] pt-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
            Cross-Submission Correlation
          </p>
          <h3
            id="correlation-heading"
            className="font-display text-base font-semibold text-[var(--cs-ink)] sm:text-lg"
          >
            Linked Indicators Across Your Checks
          </h3>
          <p className="text-xs text-[var(--cs-muted)]">
            Session-only correlation links shared domains, URLs, phone numbers, UPI IDs, and APK cues across SMS, URL, QR, and App Permission analyses.
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="cs-btn-secondary cs-press px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Clear Session ({artifacts.length})
        </button>
      </div>

      {/* Submitted artifact chips */}
      <div className="flex flex-wrap gap-2">
        {artifacts.map((art) => {
          const meta = SOURCE_META[art.source];
          const Icon = meta.icon;
          return (
            <div
              key={art.id}
              className="inline-flex items-center gap-2 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] px-3 py-1.5 text-xs"
            >
              <Icon className="h-3.5 w-3.5 text-[var(--cs-bronze-deep)] shrink-0" aria-hidden="true" />
              <span className="font-medium text-[var(--cs-ink)]">{meta.label}</span>
              <span className="max-w-[160px] truncate text-[var(--cs-muted)]">{art.label}</span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--cs-muted-subtle)]">
                {art.riskScore}/100
              </span>
            </div>
          );
        })}
      </div>

      {/* Correlated clusters */}
      {clusters.length === 0 ? (
        <GlassCard className="p-4 text-xs text-[var(--cs-muted)]">
          <div className="flex items-start gap-2.5">
            <GitMerge className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
            <p>
              {artifacts.length < 2
                ? 'Run one more analysis (for example, inspect a URL extracted from an SMS or scan a related QR code) to check for shared risk indicators across submissions.'
                : 'No shared domains, URLs, phone numbers, email addresses, UPI IDs, or APK cues were found linking these session submissions yet.'}
            </p>
          </div>
        </GlassCard>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {clusters.map((cluster) => (
            <GlassCard
              key={cluster.key}
              className="cs-fade-slide space-y-2.5 border-[var(--cs-bronze)]/50 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <GitMerge className="h-4 w-4 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                  <span className="cs-mono-label text-[var(--cs-bronze-deep)] truncate">
                    Shared {cluster.kind}
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--cs-danger)] shrink-0">
                  Combined {cluster.combinedRiskScore}/100
                </span>
              </div>
              <p className="font-mono text-xs font-medium text-[var(--cs-ink)] break-all">
                {cluster.value}
              </p>
              <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                {cluster.explanation}
              </p>
              <div className="flex flex-wrap gap-1.5 border-t border-[var(--cs-border)] pt-2">
                {cluster.sources.map((src) => (
                  <span
                    key={src}
                    className="rounded border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--cs-ink)]"
                  >
                    {SOURCE_META[src].label}
                  </span>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </section>
  );
}
