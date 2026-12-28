import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  Globe,
  Info,
  Link2,
  ListChecks,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { ThreatSeverity, UrlCheckItem } from '../../types/cybershield';
import type {
  ThreatEvidenceIndicator,
  UnifiedThreatReport,
} from '../../utils/threatEngine';
import { RiskIndicator } from '../CyberUI';

export type ResultTabId =
  | 'overview'
  | 'url-evidence'
  | 'website-content'
  | 'content-evidence'
  | 'recommendations';

export type ResultInspectionOutcome =
  | 'accessible'
  | 'completed'
  | 'blocked_403'
  | 'auth_required_401'
  | 'unavailable'
  | 'timeout';

interface ThreatResultPanelProps {
  report: UnifiedThreatReport;
  aiSummary?: string | null;
  aiStatus?: 'ok' | 'unavailable' | 'error' | 'skipped' | 'offline';
  aiModel?: string;
  advisoryScope?: 'url-only' | 'webpage';
  advisoryNotice?: string;
  onInspectWebsite?: (url: string) => void;
  inspectingWebsite?: boolean;
  submittedUrl?: string;
  inspectionOutcome?: ResultInspectionOutcome;
  inspectionHttpStatus?: number;
  inspectionErrorMessage?: string;
  inspectionLimitations?: string[];
}

const TABS: Array<{
  id: ResultTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: ShieldCheck },
  { id: 'url-evidence', label: 'URL Evidence', icon: Link2 },
  { id: 'website-content', label: 'Website Content', icon: Globe },
  { id: 'content-evidence', label: 'Content Evidence', icon: FileCode2 },
  { id: 'recommendations', label: 'Recommendations', icon: ListChecks },
];

function getScoreBarClass(level: ThreatSeverity): string {
  if (level === 'critical') return 'bg-[#8B332E]';
  if (level === 'high') return 'bg-[#9E5233]';
  if (level === 'medium') return 'bg-[#B58A62]';
  return 'bg-[#6F9669]';
}

function getBannerClass(level: ThreatSeverity): string {
  if (level === 'critical') return 'border-[#8B332E]/35 bg-[#8B332E]/[0.06]';
  if (level === 'high') return 'border-[#9E5233]/35 bg-[#9E5233]/[0.06]';
  if (level === 'medium') return 'border-[var(--cs-bronze)]/45 bg-[var(--cs-bronze-soft)]';
  return 'border-[var(--cs-sage)] bg-[var(--cs-sage-soft)]';
}

function getSeverityIcon(severity: ThreatEvidenceIndicator['severity'] | UrlCheckItem['status']) {
  if (severity === 'danger') {
    return <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />;
  }
  if (severity === 'warning') {
    return <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />;
  }
  return <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />;
}

function formatInspectionOutcomeLabel(
  outcome: ResultInspectionOutcome | undefined,
  hasInspection: boolean
): string {
  if (outcome === 'completed' || (!outcome && hasInspection)) return 'Inspection completed';
  if (outcome === 'accessible') return 'Accessible for inspection';
  if (outcome === 'blocked_403') return 'Automated inspection blocked (403)';
  if (outcome === 'auth_required_401') return 'Authentication required (401)';
  if (outcome === 'timeout') return 'Request timed out';
  if (outcome === 'unavailable') return 'Website unavailable';
  return 'Not yet inspected';
}

function formatOutcomeTone(
  outcome: ResultInspectionOutcome | undefined,
  hasInspection: boolean
): string {
  if (outcome === 'completed' || outcome === 'accessible' || (!outcome && hasInspection)) {
    return 'text-[var(--cs-sage-deep)]';
  }
  if (
    outcome === 'blocked_403' ||
    outcome === 'auth_required_401' ||
    outcome === 'timeout' ||
    outcome === 'unavailable'
  ) {
    return 'text-[var(--cs-bronze-deep)]';
  }
  return 'text-[var(--cs-muted)]';
}

function getSeverityBadgeClass(severity: 'info' | 'warning' | 'danger'): string {
  if (severity === 'danger') return 'text-[var(--cs-danger)]';
  if (severity === 'warning') return 'text-[var(--cs-bronze-deep)]';
  return 'text-[var(--cs-sage-deep)]';
}

export function ThreatResultPanel({
  report,
  aiSummary,
  aiStatus = 'skipped',
  aiModel,
  advisoryScope,
  advisoryNotice,
  onInspectWebsite,
  inspectingWebsite = false,
  submittedUrl,
  inspectionOutcome,
  inspectionHttpStatus,
  inspectionErrorMessage,
  inspectionLimitations,
}: ThreatResultPanelProps) {
  const [activeTab, setActiveTab] = useState<ResultTabId>('overview');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    setActiveTab('overview');
  }, [report.score, report.category, report.websiteInspection?.fetchedAt]);

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx((cur) => (cur === idx ? null : cur)), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const urlIndicators = report.indicators.filter((i) => i.source === 'url');
  const contentIndicators = report.indicators.filter(
    (i) => i.source === 'content' || i.source === 'message' || i.source === 'qr' || i.source === 'permission'
  );
  const clampedScore = Math.max(0, Math.min(100, Math.round(report.score)));
  const inspection = report.websiteInspection;
  const anatomyUrl = report.urlAnatomy?.valid
    ? `${report.urlAnatomy.protocol}://${report.urlAnatomy.normalizedHost}${report.urlAnatomy.pathAndQuery || ''}`
    : '';
  const effectiveUrl = submittedUrl || inspection?.requestedUrl || anatomyUrl || '';
  const hasUrlInspectionContext = Boolean(effectiveUrl || inspection || inspectionOutcome);
  const contentRetrieved = Boolean(inspection && inspection.contentType.toLowerCase().includes('html'));
  const displayHttpStatus = inspection?.statusCode ?? inspectionHttpStatus;
  const mergedLimitations = Array.from(
    new Set([
      ...(inspectionLimitations || []),
      ...(inspection?.limitations || []),
    ])
  ).filter(Boolean);
  const totalLinks = inspection
    ? (inspection.totalLinkCount ?? inspection.internalLinkCount + inspection.externalLinkCount)
    : 0;
  const breakdown = report.scoreBreakdown;

  const renderSubmittedUrlCard = () => {
    if (!hasUrlInspectionContext) return null;
    const statusLabel = formatInspectionOutcomeLabel(inspectionOutcome, Boolean(inspection));
    const statusTone = formatOutcomeTone(inspectionOutcome, Boolean(inspection));
    return (
      <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="cs-mono-label text-[var(--cs-muted-subtle)]">
            Submitted URL Inspection
          </h4>
          <span className={`font-mono text-[11px] font-semibold ${statusTone}`}>
            {statusLabel}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="sm:col-span-2 lg:col-span-2 min-w-0">
            <p className="text-[11px] text-[var(--cs-muted)]">Submitted URL (inert text)</p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--cs-ink)] break-all">
              {effectiveUrl || '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--cs-muted)]">HTTP Status Code</p>
            <p className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--cs-ink)]">
              {displayHttpStatus !== undefined ? displayHttpStatus : '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--cs-muted)]">Content Retrieved</p>
            <p
              className={`mt-0.5 font-mono text-xs font-semibold ${
                contentRetrieved ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-bronze-deep)]'
              }`}
            >
              {contentRetrieved ? 'Yes (static HTML)' : 'No'}
            </p>
          </div>
        </div>

        {inspectionErrorMessage && inspectionOutcome !== 'completed' && (
          <p className="rounded border border-[var(--cs-bronze)]/40 bg-[var(--cs-bronze-soft)] px-3 py-2 text-[11px] leading-relaxed text-[var(--cs-ink)]">
            {inspectionErrorMessage}
          </p>
        )}

        {mergedLimitations.length > 0 && (
          <div className="space-y-1 border-t border-[var(--cs-border)] pt-2.5 text-[11px] text-[var(--cs-muted)]">
            <p className="font-semibold text-[var(--cs-ink)]">Inspection Limitations</p>
            <ul className="space-y-0.5 leading-relaxed">
              {mergedLimitations.map((lim, i) => (
                <li key={i}>&bull; {lim}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Score & Verdict Header */}
      <div className={`rounded-lg border p-5 ${getBannerClass(report.riskLevel)}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <p className="cs-mono-label text-[var(--cs-muted)]">
              {report.category}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
                {clampedScore}
                <span className="text-base font-normal text-[var(--cs-muted-subtle)]">/100</span>
              </span>
              <RiskIndicator severity={report.riskLevel} />
            </div>
          </div>
          <div className="text-right space-y-1">
            <p className="font-mono text-xs tabular-nums text-[var(--cs-ink)]">
              {report.indicators.length} indicator{report.indicators.length === 1 ? '' : 's'}
            </p>
            {aiStatus === 'ok' && (
              <p
                className={`inline-flex items-center gap-1 text-[11px] ${
                  advisoryScope === 'url-only'
                    ? 'text-[var(--cs-bronze-deep)]'
                    : 'text-[var(--cs-sage-deep)]'
                }`}
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {advisoryScope === 'url-only'
                  ? 'Limited Advisory – Webpage Content Unavailable'
                  : `AI explanation active${aiModel ? ` · ${aiModel}` : ''}`}
              </p>
            )}
            {(aiStatus === 'unavailable' || aiStatus === 'offline') && (
              <p className="text-[11px] text-[var(--cs-muted)]">Heuristic engine only</p>
            )}
            {aiStatus === 'error' && (
              <p className="text-[11px] text-[var(--cs-bronze-deep)]">AI unavailable — rule evidence shown</p>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--cs-bg)]/80">
            <div
              className={`h-full rounded-full transition-all duration-500 ${getScoreBarClass(report.riskLevel)}`}
              style={{ width: `${Math.max(4, clampedScore)}%` }}
            />
          </div>
          <div className="flex justify-between font-mono text-[10px] text-[var(--cs-muted-subtle)]">
            <span>0 &middot; Low</span>
            <span>25 &middot; Medium</span>
            <span>50 &middot; High</span>
            <span>75+ &middot; Critical</span>
          </div>
        </div>
      </div>

      {/* Financial Emergency Callout */}
      {report.financialEmergencyDetected && (
        <div className="flex items-start gap-2.5 rounded-md border border-[var(--cs-danger)]/40 bg-[var(--cs-danger-soft)] p-3.5 text-xs text-[var(--cs-danger)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold">Potential Financial Fraud Detected</p>
            <p className="text-[var(--cs-ink)]">
              If money was transferred or an OTP/PIN was shared, contact your bank fraud desk immediately, dial{' '}
              <strong className="font-mono">1930</strong> (India National Cyber Crime Helpline), and report at{' '}
              <strong>cybercrime.gov.in</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Result Sub-tabs */}
      <div
        role="tablist"
        aria-label="Threat report details"
        className="flex gap-1 overflow-x-auto border-b border-[var(--cs-border)]"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3 py-2.5 text-xs font-medium transition-colors ${
                active
                  ? 'text-[var(--cs-ink)]'
                  : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[var(--cs-bronze-deep)]' : ''}`}
                aria-hidden="true"
              />
              <span>{tab.label}</span>
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--cs-bronze)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="min-h-[200px] space-y-5">
        {activeTab === 'overview' && (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <h4 className="cs-mono-label text-[var(--cs-muted-subtle)]">Assessment Summary</h4>
              <p className="text-sm leading-relaxed text-[var(--cs-ink)]">{report.summary}</p>
            </div>

            {/* Section A: Submitted URL Inspection */}
            {renderSubmittedUrlCard()}

            {aiSummary && (
              <div
                className={`rounded-md border p-4 space-y-1.5 ${
                  advisoryScope === 'url-only'
                    ? 'border-[var(--cs-bronze)]/45 bg-[var(--cs-bronze-soft)]'
                    : 'border-[var(--cs-border)] bg-[var(--cs-surface)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={`inline-flex items-center gap-1.5 cs-mono-label ${
                      advisoryScope === 'url-only'
                        ? 'text-[var(--cs-bronze-deep)]'
                        : 'text-[var(--cs-sage-deep)]'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {advisoryScope === 'url-only'
                      ? 'Limited Advisory – Webpage Content Unavailable'
                      : 'AI Plain-Language Explanation'}
                  </p>
                  {advisoryScope === 'url-only' && (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--cs-bronze-deep)]">
                      URL string only
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-[var(--cs-ink)]">{aiSummary}</p>
              </div>
            )}

            {/* Section B: Explainable Risk Scoring */}
            <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="cs-mono-label text-[var(--cs-muted-subtle)]">
                  Explainable Risk Scoring
                </h4>
                <span className="text-[10px] text-[var(--cs-muted)]">
                  HTTP status codes never add risk points alone
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                <div className="rounded border border-[var(--cs-border)] bg-[var(--cs-bg)]/70 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--cs-muted-subtle)]">
                    Base Points
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--cs-ink)]">
                    {breakdown.basePoints}
                  </p>
                </div>
                <div className="rounded border border-[var(--cs-border)] bg-[var(--cs-bg)]/70 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--cs-muted-subtle)]">
                    Dedup Adjustment
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--cs-sage-deep)]">
                    {breakdown.deduplicationAdjustment > 0
                      ? `-${breakdown.deduplicationAdjustment}`
                      : '0'}
                  </p>
                </div>
                <div className="rounded border border-[var(--cs-border)] bg-[var(--cs-bg)]/70 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--cs-muted-subtle)]">
                    Context Factor
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--cs-ink)]">
                    &times;{breakdown.contextFactor.toFixed(1)}
                    {breakdown.contextPoints > 0 && (
                      <span className="ml-1 text-[11px] font-normal text-[var(--cs-bronze-deep)]">
                        (+{breakdown.contextPoints})
                      </span>
                    )}
                  </p>
                </div>
                <div className="rounded border border-[var(--cs-border)] bg-[var(--cs-bg)]/70 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--cs-muted-subtle)]">
                    Final Score
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--cs-ink)]">
                    {breakdown.finalScore} / 100
                    {breakdown.capApplied && (
                      <span className="ml-1 text-[10px] font-normal text-[var(--cs-muted)]">
                        (capped from {breakdown.rawAdjustedScore})
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <p className="text-[11px] leading-relaxed text-[var(--cs-muted)]">
                {breakdown.contextReason}
              </p>

              {breakdown.rules.length === 0 ? (
                <div className="flex items-start gap-2.5 rounded border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-3 text-xs text-[var(--cs-muted)]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                  <span>
                    No heuristic warning rules triggered. Remember: zero triggered rules does not prove a submission is safe. Always verify unexpected requests independently.
                  </span>
                </div>
              ) : (
                <div className="max-h-72 overflow-auto rounded border border-[var(--cs-border)] bg-[var(--cs-bg)]/50">
                  <table className="w-full text-left text-[11px]">
                    <thead className="sticky top-0 border-b border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)]">
                      <tr>
                        <th className="px-3 py-2 font-medium">Rule &amp; Explanation</th>
                        <th className="px-2.5 py-2 font-medium whitespace-nowrap">Layer</th>
                        <th className="px-2.5 py-2 font-medium whitespace-nowrap">Severity</th>
                        <th className="px-2.5 py-2 font-medium text-right whitespace-nowrap">Base</th>
                        <th className="px-2.5 py-2 font-medium text-right whitespace-nowrap">Dedup</th>
                        <th className="px-3 py-2 font-medium text-right whitespace-nowrap">Adjusted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--cs-border)] text-[var(--cs-ink)]">
                      {breakdown.rules.map((rule) => (
                        <tr key={rule.id}>
                          <td className="px-3 py-2.5 align-top">
                            <p className="font-semibold text-[var(--cs-ink)]">{rule.label}</p>
                            <p className="mt-0.5 leading-relaxed text-[var(--cs-muted)]">
                              {rule.explanation}
                            </p>
                          </td>
                          <td className="px-2.5 py-2.5 align-top font-mono text-[10px] uppercase text-[var(--cs-muted-subtle)] whitespace-nowrap">
                            {rule.source}
                          </td>
                          <td className="px-2.5 py-2.5 align-top whitespace-nowrap">
                            <span
                              className={`font-mono text-[10px] font-semibold uppercase ${getSeverityBadgeClass(
                                rule.severity
                              )}`}
                            >
                              {rule.severity}
                            </span>
                          </td>
                          <td className="px-2.5 py-2.5 align-top text-right font-mono tabular-nums text-[var(--cs-muted)]">
                            {rule.basePoints}
                          </td>
                          <td className="px-2.5 py-2.5 align-top text-right font-mono tabular-nums text-[var(--cs-sage-deep)]">
                            {rule.dedupRemoved > 0 ? `-${rule.dedupRemoved}` : '0'}
                          </td>
                          <td className="px-3 py-2.5 align-top text-right font-mono font-semibold tabular-nums text-[var(--cs-ink)]">
                            +{rule.adjustedPoints}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {(report.entities.urls.length > 0 ||
              report.entities.phones.length > 0 ||
              report.entities.emails.length > 0) && (
              <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-3">
                <h4 className="cs-mono-label text-[var(--cs-muted-subtle)]">
                  Extracted Identifiers (Inert — Never Auto-Opened)
                </h4>
                <div className="grid gap-4 sm:grid-cols-3 text-xs">
                  <div>
                    <p className="text-[11px] font-medium text-[var(--cs-muted)]">
                      URLs ({report.entities.urls.length})
                    </p>
                    <ul className="mt-1 space-y-1 font-mono text-[11px] text-[var(--cs-ink)] break-all">
                      {report.entities.urls.length > 0 ? (
                        report.entities.urls.map((u) => (
                          <li key={u} className="flex flex-col gap-1">
                            <span>{u}</span>
                            {onInspectWebsite && /^https?:\/\//i.test(u) && (
                              <button
                                type="button"
                                disabled={inspectingWebsite}
                                onClick={() => onInspectWebsite(u)}
                                className="self-start text-[11px] font-sans text-[var(--cs-bronze-deep)] underline hover:text-[var(--cs-ink)] disabled:opacity-50"
                              >
                                Inspect safely
                              </button>
                            )}
                          </li>
                        ))
                      ) : (
                        <li className="text-[var(--cs-muted-subtle)]">None</li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[var(--cs-muted)]">
                      Phone Numbers ({report.entities.phones.length})
                    </p>
                    <ul className="mt-1 space-y-1 font-mono text-[11px] text-[var(--cs-ink)] break-all">
                      {report.entities.phones.length > 0 ? (
                        report.entities.phones.map((p) => <li key={p}>{p}</li>)
                      ) : (
                        <li className="text-[var(--cs-muted-subtle)]">None</li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[var(--cs-muted)]">
                      Emails ({report.entities.emails.length})
                    </p>
                    <ul className="mt-1 space-y-1 font-mono text-[11px] text-[var(--cs-ink)] break-all">
                      {report.entities.emails.length > 0 ? (
                        report.entities.emails.map((em) => <li key={em}>{em}</li>)
                      ) : (
                        <li className="text-[var(--cs-muted-subtle)]">None</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-3.5 text-[11px] leading-relaxed text-[var(--cs-muted)] space-y-1">
              <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                Risk Indicator Notice &amp; Limitations
              </p>
              <p>
                This score highlights <strong className="font-medium text-[var(--cs-ink)]">indicators of risk</strong> — not confirmed malware or proof of guilt. Heuristic rules and AI explanations cannot guarantee any message, link, QR code, or app is completely safe.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'url-evidence' && (
          <div className="space-y-4">
            {!report.urlAnatomy && report.urlChecks.length === 0 ? (
              <p className="text-xs text-[var(--cs-muted)]">
                No URL was submitted or extracted in this check. Switch to the URL Inspector or QR tab to examine a link structure.
              </p>
            ) : (
              <>
                {report.urlAnatomy && (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
                      <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Protocol</p>
                      <p
                        className={`mt-1 font-mono text-xs font-semibold ${
                          report.urlAnatomy.protocol === 'http'
                            ? 'text-[var(--cs-bronze-deep)]'
                            : 'text-[var(--cs-sage-deep)]'
                        }`}
                      >
                        {report.urlAnatomy.protocol}
                      </p>
                    </div>
                    <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
                      <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Extension</p>
                      <p className="mt-1 font-mono text-xs text-[var(--cs-ink)]">
                        {report.urlAnatomy.tld || 'Raw IP / None'}
                      </p>
                    </div>
                    <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3 sm:col-span-2">
                      <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Subdomain</p>
                      <p className="mt-1 font-mono text-xs text-[var(--cs-ink)] break-all">
                        {report.urlAnatomy.subdomain || 'None'}
                      </p>
                    </div>
                    <div className="rounded-md border border-[var(--cs-sage)] bg-[var(--cs-sage-soft)] p-3 sm:col-span-2">
                      <p className="cs-mono-label text-[var(--cs-sage-deep)]">
                        Registered Root Domain
                      </p>
                      <p className="mt-1 font-mono text-sm font-semibold text-[var(--cs-ink)] break-all">
                        {report.urlAnatomy.registeredDomain}
                      </p>
                    </div>
                  </div>
                )}

                {report.urlChecks.length > 0 && (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {report.urlChecks.map((check) => (
                      <div
                        key={check.label}
                        className="flex items-start gap-2 rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-3"
                      >
                        {getSeverityIcon(check.status)}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[var(--cs-ink)]">{check.label}</p>
                          <p className="mt-0.5 text-[11px] leading-snug text-[var(--cs-muted)]">
                            {check.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {urlIndicators.length > 0 && (
                  <ul className="divide-y divide-[var(--cs-border)] border-y border-[var(--cs-border)]">
                    {urlIndicators.map((ind) => (
                      <li key={ind.id} className="flex items-start justify-between gap-3 py-3">
                        <div className="flex items-start gap-2 min-w-0">
                          {getSeverityIcon(ind.severity)}
                          <div>
                            <p className="text-xs font-semibold text-[var(--cs-ink)]">{ind.label}</p>
                            <p className="text-xs text-[var(--cs-muted)]">{ind.explanation}</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs tabular-nums font-medium text-[var(--cs-ink)] shrink-0">
                          +{ind.contribution}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'website-content' && (
          <div className="space-y-4">
            {/* Section A also repeated cleanly here for quick inspection */}
            {renderSubmittedUrlCard()}

            {!inspection ? (
              <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-2 text-xs text-[var(--cs-muted)]">
                <div className="flex items-center gap-2 font-semibold text-[var(--cs-ink)]">
                  <Lock className="h-4 w-4 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                  <span>
                    {inspectionOutcome === 'blocked_403'
                      ? 'Content could not be inspected — automated inspection blocked (403)'
                      : inspectionOutcome === 'auth_required_401'
                      ? 'Content could not be inspected — authentication required (401)'
                      : inspectionOutcome === 'timeout'
                      ? 'Content could not be inspected — request timed out'
                      : inspectionOutcome === 'unavailable'
                      ? 'Content could not be inspected — website unavailable'
                      : 'Layer 2 website inspection has not retrieved webpage HTML'}
                  </span>
                </div>
                <p className="leading-relaxed">
                  No fabricated preview is shown. Layer 1 offline URL heuristics and limited URL-string-only AI advisory remain available independently.
                </p>
              </div>
            ) : (
              <>
                {/* Section C: Website Content Preview KPIs */}
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5 text-xs">
                  <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
                    <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Forms</p>
                    <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--cs-ink)]">
                      {inspection.formCount}
                    </p>
                  </div>
                  <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
                    <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Password Fields</p>
                    <p
                      className={`mt-1 font-mono text-sm font-semibold tabular-nums ${
                        inspection.passwordInputCount > 0
                          ? 'text-[var(--cs-danger)]'
                          : 'text-[var(--cs-ink)]'
                      }`}
                    >
                      {inspection.passwordInputCount}
                    </p>
                  </div>
                  <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
                    <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Total Links</p>
                    <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--cs-ink)]">
                      {totalLinks}
                    </p>
                  </div>
                  <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
                    <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Internal Links</p>
                    <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--cs-sage-deep)]">
                      {inspection.internalLinkCount}
                    </p>
                  </div>
                  <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3">
                    <p className="cs-mono-label text-[var(--cs-muted-subtle)]">External Links</p>
                    <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--cs-bronze-deep)]">
                      {inspection.externalLinkCount}
                    </p>
                  </div>
                </div>

                {/* Title, Meta Description, Final URL & Redirects */}
                <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 space-y-2.5">
                  <div>
                    <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                      Page Title (Sanitized Text)
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[var(--cs-ink)] break-words">
                      {inspection.title || '(No title found)'}
                    </p>
                  </div>
                  <div>
                    <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Meta Description</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--cs-muted)] break-words">
                      {inspection.metaDescription || 'No meta description provided.'}
                    </p>
                  </div>
                  <p className="font-mono text-[11px] text-[var(--cs-bronze-deep)] break-all">
                    Final URL: {inspection.finalUrl}
                  </p>
                  {inspection.redirectChain.length > 1 && (
                    <p className="text-[11px] text-[var(--cs-bronze-deep)]">
                      Redirect chain ({inspection.redirectChain.length} hops):{' '}
                      <span className="font-mono break-all">
                        {inspection.redirectChain.join(' -> ')}
                      </span>
                    </p>
                  )}
                </div>

                {/* Extracted Headings */}
                <div className="space-y-1.5">
                  <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                    Extracted Headings ({inspection.headings?.length || 0})
                  </p>
                  {inspection.headings && inspection.headings.length > 0 ? (
                    <ul className="space-y-1 rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-3 text-xs text-[var(--cs-ink)]">
                      {inspection.headings.map((h, i) => (
                        <li key={i} className="break-words">
                          <span className="mr-2 font-mono text-[10px] text-[var(--cs-muted-subtle)]">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          {h}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[var(--cs-muted)]">No headings extracted from the page HTML.</p>
                  )}
                </div>

                {/* Read-Only Extracted Webpage Text */}
                <div className="space-y-1.5">
                  <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                    Read-Only Extracted Webpage Text
                  </p>
                  <pre className="max-h-52 overflow-auto whitespace-pre-wrap break-words rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)] p-3 font-sans text-xs leading-relaxed text-[var(--cs-ink)]">
                    {inspection.textPreview || '(No readable text extracted from HTML body.)'}
                  </pre>
                </div>

                {/* Extracted Button & Link Labels */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3.5 space-y-2">
                    <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                      Extracted Button Labels ({inspection.buttonLabels?.length || 0})
                    </p>
                    {inspection.buttonLabels && inspection.buttonLabels.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {inspection.buttonLabels.map((lbl, i) => (
                          <span
                            key={i}
                            className="rounded border border-[var(--cs-border)] bg-[var(--cs-bg)] px-2 py-0.5 text-[11px] text-[var(--cs-ink)] break-words"
                          >
                            {lbl}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-[var(--cs-muted)]">No button labels found.</p>
                    )}
                  </div>
                  <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3.5 space-y-2">
                    <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                      Extracted Link Labels ({inspection.linkLabels?.length || 0})
                    </p>
                    {inspection.linkLabels && inspection.linkLabels.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {inspection.linkLabels.map((lbl, i) => (
                          <span
                            key={i}
                            className="rounded border border-[var(--cs-border)] bg-[var(--cs-bg)] px-2 py-0.5 text-[11px] text-[var(--cs-ink)] break-words"
                          >
                            {lbl}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-[var(--cs-muted)]">No link labels found.</p>
                    )}
                  </div>
                </div>

                {/* Section D: Link Inventory Table */}
                <div className="space-y-2">
                  <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                    Link Inventory Table (Inert Plain Text — Non-Clickable)
                  </p>
                  {inspection.links.length === 0 ? (
                    <p className="text-xs text-[var(--cs-muted)]">No links extracted from the static HTML.</p>
                  ) : (
                    <div className="max-h-60 overflow-auto rounded-md border border-[var(--cs-border)]">
                      <table className="w-full text-left text-[11px]">
                        <thead className="sticky top-0 border-b border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)]">
                          <tr>
                            <th className="px-3 py-2 font-medium">Anchor Text</th>
                            <th className="px-3 py-2 font-medium whitespace-nowrap">Classification</th>
                            <th className="px-3 py-2 font-medium">Destination URL</th>
                            <th className="px-3 py-2 font-medium">Suspicious Indicators</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--cs-border)] text-[var(--cs-ink)]">
                          {inspection.links.map((lnk, i) => (
                            <tr key={i}>
                              <td className="px-3 py-2 align-top break-words max-w-[160px]">
                                {lnk.text || '—'}
                              </td>
                              <td className="px-3 py-2 align-top whitespace-nowrap">
                                <span
                                  className={
                                    lnk.isExternal
                                      ? 'font-medium text-[var(--cs-bronze-deep)]'
                                      : 'font-medium text-[var(--cs-sage-deep)]'
                                  }
                                >
                                  {lnk.isExternal ? 'External' : 'Internal'}
                                </span>
                              </td>
                              <td className="px-3 py-2 align-top font-mono break-all">
                                {lnk.destination}
                              </td>
                              <td className="px-3 py-2 align-top text-[var(--cs-danger)]">
                                {lnk.flags.length > 0 ? lnk.flags.join(', ') : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Section E: Form Control Inventory Table */}
                <div className="space-y-2">
                  <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                    Form Control Inventory Table (Never Submitted)
                  </p>
                  {inspection.forms.length === 0 ? (
                    <p className="text-xs text-[var(--cs-muted)]">No HTML forms detected on this page.</p>
                  ) : (
                    <div className="max-h-60 overflow-auto rounded-md border border-[var(--cs-border)]">
                      <table className="w-full text-left text-[11px]">
                        <thead className="sticky top-0 border-b border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)]">
                          <tr>
                            <th className="px-3 py-2 font-medium whitespace-nowrap">Method</th>
                            <th className="px-3 py-2 font-medium">Action Destination</th>
                            <th className="px-3 py-2 font-medium">Input Types</th>
                            <th className="px-3 py-2 font-medium whitespace-nowrap">Password Field</th>
                            <th className="px-3 py-2 font-medium">Suspicious Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--cs-border)] text-[var(--cs-ink)]">
                          {inspection.forms.map((f, i) => (
                            <tr key={i}>
                              <td className="px-3 py-2 align-top font-mono font-semibold whitespace-nowrap">
                                {f.method}
                              </td>
                              <td className="px-3 py-2 align-top font-mono break-all">
                                {f.action}
                              </td>
                              <td className="px-3 py-2 align-top font-mono text-[var(--cs-muted)] break-words">
                                {f.inputTypes && f.inputTypes.length > 0
                                  ? `${f.inputTypes.join(', ')} (${f.inputCount})`
                                  : `${f.inputCount} input${f.inputCount === 1 ? '' : 's'}`}
                              </td>
                              <td className="px-3 py-2 align-top whitespace-nowrap">
                                {f.hasPasswordInput ? (
                                  <span className="font-semibold text-[var(--cs-danger)]">Yes</span>
                                ) : (
                                  <span className="text-[var(--cs-muted)]">No</span>
                                )}
                              </td>
                              <td className="px-3 py-2 align-top text-[var(--cs-danger)]">
                                {f.suspiciousReason || '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Section F: Content Safety Notice */}
            <div className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-3.5 text-[11px] leading-relaxed text-[var(--cs-muted)] space-y-1">
              <div className="flex items-center gap-1.5 cs-mono-label text-[var(--cs-sage-deep)]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Content Safety Guarantees</span>
              </div>
              <p>
                All retrieved HTML and text is treated as untrusted input. Static text is sanitized and rendered as plain text only — JavaScript and event handlers are never executed, forms are never submitted, links are never made clickable or auto-opened, and private/loopback/reserved IP, redirect, timeout, and size protections remain enforced server-side.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'content-evidence' && (
          <div className="space-y-2">
            {contentIndicators.length === 0 ? (
              <p className="text-xs text-[var(--cs-muted)]">
                No message, QR, permission, or webpage text indicators triggered for this analysis.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--cs-border)] border-y border-[var(--cs-border)]">
                {contentIndicators.map((ind) => (
                  <li key={ind.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      {getSeverityIcon(ind.severity)}
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-xs font-semibold text-[var(--cs-ink)]">
                          {ind.label}{' '}
                          <span className="font-mono text-[10px] font-normal uppercase text-[var(--cs-muted-subtle)]">
                            [{ind.source}]
                          </span>
                        </p>
                        <p className="text-xs text-[var(--cs-muted)]">{ind.explanation}</p>
                        {ind.matchedSnippet && (
                          <p className="font-mono text-[11px] text-[var(--cs-bronze-deep)] break-all">
                            Match: &ldquo;{ind.matchedSnippet}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--cs-ink)] shrink-0">
                      +{ind.contribution}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'recommendations' && (
          <div className="space-y-5">
            <div className="rounded-md border border-[var(--cs-sage)] bg-[var(--cs-sage-soft)] p-4 space-y-2.5">
              <h4 className="cs-mono-label text-[var(--cs-sage-deep)]">
                Recommended Safe Next Steps
              </h4>
              <ul className="space-y-1.5 text-xs text-[var(--cs-ink)]">
                {report.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-sage-deep)]"
                      aria-hidden="true"
                    />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {report.safeResponses.length > 0 && (
              <div className="space-y-2">
                <h4 className="cs-mono-label text-[var(--cs-bronze-deep)]">
                  Safe Response Suggestions
                </h4>
                <div className="space-y-2">
                  {report.safeResponses.map((resp, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 px-3.5 py-2.5"
                    >
                      <p className="text-xs leading-relaxed text-[var(--cs-ink)]">{resp}</p>
                      <button
                        type="button"
                        onClick={() => handleCopy(resp, idx)}
                        className="cs-btn-secondary px-2 py-1 text-[11px] whitespace-nowrap shrink-0"
                        aria-label={`Copy safe response ${idx + 1}`}
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5 border-t border-[var(--cs-border)] pt-3">
              <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Analysis Limitations</p>
              <ul className="space-y-1 text-[11px] leading-relaxed text-[var(--cs-muted)]">
                {report.limitations.map((lim, i) => (
                  <li key={i}>&bull; {lim}</li>
                ))}
              </ul>
              {advisoryNotice && (
                <p className="pt-1 text-[11px] leading-relaxed text-[var(--cs-muted)]">{advisoryNotice}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
