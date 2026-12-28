import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  Globe,
  HardDrive,
  Link2,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  MessageSquare,
  QrCode,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AI_SAMPLE_CASES } from '../data/cybershieldData';
import type {
  AnalysisInputMode,
  ThreatAnalysisResponse,
  ThreatHistoryRecord,
} from '../types/cybershield';
import {
  LIMITS,
  detectSensitiveCredentials,
  minimizePersonalDataForAi,
} from '../utils/security';
import {
  buildUnifiedThreatReport,
  type UnifiedThreatReport,
  type WebsiteInspectionResult,
} from '../utils/threatEngine';
import {
  AdvisoryBanner,
  GlassCard,
  RiskIndicator,
  SectionHeader,
} from '../components/CyberUI';
import { ThreatResultPanel } from '../components/threat/ThreatResultPanel';
import { QrAnalyserTab } from '../components/threat/QrAnalyserTab';
import { AppPermissionTab } from '../components/threat/AppPermissionTab';
import { CorrelationPanel } from '../components/threat/CorrelationPanel';
import {
  buildThreatArtifact,
  correlateThreatArtifacts,
  type ThreatArtifact,
} from '../utils/threatCorrelation';

export type ThreatCentreTab = 'message' | 'url' | 'qr' | 'permissions';

type InspectionStageId =
  | 'url_validation'
  | 'dns_check'
  | 'html_retrieval'
  | 'content_analysis'
  | 'results';

type InspectionOutcomeId =
  | 'accessible'
  | 'completed'
  | 'blocked_403'
  | 'auth_required_401'
  | 'unavailable'
  | 'timeout';

interface InspectionStatusState {
  outcome: InspectionOutcomeId;
  title: string;
  message: string;
  limitationNote?: string;
  httpStatus?: number;
  stage?: InspectionStageId;
  code?: string;
  retryable: boolean;
  targetUrl: string;
}

function getOutcomeBadgeStyle(outcome: InspectionOutcomeId): {
  container: string;
  title: string;
  badge: string;
  iconColor: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
} {
  if (outcome === 'completed') {
    return {
      container: 'border-[var(--cs-sage)] bg-[var(--cs-sage-soft)]',
      title: 'text-[var(--cs-sage-deep)]',
      badge: 'border-[var(--cs-sage)] bg-[var(--cs-paper)] text-[var(--cs-sage-deep)]',
      iconColor: 'text-[var(--cs-sage-deep)]',
      label: 'Inspection completed',
      Icon: ShieldCheck,
    };
  }
  if (outcome === 'accessible') {
    return {
      container: 'border-[var(--cs-sage)]/80 bg-[var(--cs-sage-soft)]/70',
      title: 'text-[var(--cs-sage-deep)]',
      badge: 'border-[var(--cs-sage)]/70 bg-[var(--cs-paper)] text-[var(--cs-sage-deep)]',
      iconColor: 'text-[var(--cs-sage-deep)]',
      label: 'Accessible',
      Icon: Globe,
    };
  }
  if (outcome === 'blocked_403') {
    return {
      container: 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]',
      title: 'text-[var(--cs-bronze-deep)]',
      badge: 'border-[var(--cs-bronze)]/55 bg-[var(--cs-paper)] text-[var(--cs-bronze-deep)]',
      iconColor: 'text-[var(--cs-bronze-deep)]',
      label: 'Blocked (403)',
      Icon: ShieldOff,
    };
  }
  if (outcome === 'auth_required_401') {
    return {
      container: 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]',
      title: 'text-[var(--cs-bronze-deep)]',
      badge: 'border-[var(--cs-bronze)]/55 bg-[var(--cs-paper)] text-[var(--cs-bronze-deep)]',
      iconColor: 'text-[var(--cs-bronze-deep)]',
      label: 'Auth required (401)',
      Icon: Lock,
    };
  }
  if (outcome === 'timeout') {
    return {
      container: 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]',
      title: 'text-[var(--cs-bronze-deep)]',
      badge: 'border-[var(--cs-bronze)]/55 bg-[var(--cs-paper)] text-[var(--cs-bronze-deep)]',
      iconColor: 'text-[var(--cs-bronze-deep)]',
      label: 'Timed out',
      Icon: Clock,
    };
  }
  return {
    container: 'border-[var(--cs-danger)]/40 bg-[var(--cs-danger-soft)]',
    title: 'text-[var(--cs-danger)]',
    badge: 'border-[var(--cs-danger)]/35 bg-[var(--cs-paper)] text-[var(--cs-danger)]',
    iconColor: 'text-[var(--cs-danger)]',
    label: 'Unavailable',
    Icon: ShieldAlert,
  };
}

const INSPECTION_STAGES: Array<{ id: InspectionStageId; label: string }> = [
  { id: 'url_validation', label: 'URL validation' },
  { id: 'dns_check', label: 'DNS checks' },
  { id: 'html_retrieval', label: 'HTML retrieval' },
  { id: 'content_analysis', label: 'Content analysis' },
  { id: 'results', label: 'Results' },
];

const INSPECTION_STAGE_INDEX = new Map<InspectionStageId, number>(
  INSPECTION_STAGES.map((s, idx) => [s.id, idx])
);

const CLIENT_INSPECT_TIMEOUT_MS = 15_000;

interface AiDetectorPageProps {
  initialMessage?: string;
  initialUrl?: string;
  initialTab?: ThreatCentreTab;
  isSignedIn?: boolean;
  history: ThreatHistoryRecord[];
  onSaveAnalysis: (
    inputType: 'message' | 'url' | 'combined',
    analysis: ThreatAnalysisResponse
  ) => void;
}

const CENTRE_TABS: Array<{
  id: ThreatCentreTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'message', label: 'Message / SMS / Email', icon: MessageSquare },
  { id: 'url', label: 'URL Inspector', icon: Link2 },
  { id: 'qr', label: 'QR / Quishing', icon: QrCode },
  { id: 'permissions', label: 'App Permissions', icon: Smartphone },
];

const MESSAGE_CHANNELS: Array<{
  id: Exclude<AnalysisInputMode, 'url'>;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  placeholder: string;
}> = [
  {
    id: 'sms',
    label: 'SMS',
    icon: MessageSquare,
    placeholder: 'Paste a suspicious SMS claiming urgent KYC expiry, bank block, or courier fee...',
  },
  {
    id: 'email',
    label: 'Email',
    icon: Mail,
    placeholder: 'Paste the From line, Subject, and email text to check for spoofing and pressure cues...',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    icon: MessageCircle,
    placeholder: 'Paste a forwarded chat, unexpected APK invite, or urgent job/payment request...',
  },
];

function toHistoryResponse(
  report: UnifiedThreatReport,
  inputMode: AnalysisInputMode,
  rawPreview: string,
  modelUsed: string,
  aiSummary?: string | null
): ThreatAnalysisResponse {
  const safe = minimizePersonalDataForAi(rawPreview, LIMITS.PREVIEW_MAX);
  return {
    advisoryNotice:
      'Preliminary threat assessment only: heuristic and AI checks cannot guarantee safety or prove malicious intent.',
    inputMode,
    verdictHeadline:
      report.riskLevel === 'critical' || report.riskLevel === 'high'
        ? 'THREAT DETECTED'
        : report.riskLevel === 'medium'
        ? 'CAUTION ADVISED'
        : 'LOW-RISK SIGNALS',
    riskLevel: report.riskLevel,
    riskScore: report.score,
    threatCategory: report.category,
    summary: aiSummary || report.summary,
    redFlags: report.indicators.map((i) => i.label).slice(0, 8),
    tacticsDetected: report.indicators.map((i) => i.source).filter((v, idx, arr) => arr.indexOf(v) === idx),
    recommendedActions: report.recommendations.slice(0, 8),
    safeResponses: report.safeResponses.slice(0, 4),
    urlSyntaxSignals: report.urlSyntaxSignals,
    urlChecks: report.urlChecks,
    sensitiveDataWarning: report.sensitiveDataWarning,
    redactedPersonalInfo: safe.redacted,
    redactedPreview: safe.sanitized || report.category,
    modelUsed,
  };
}

export function AiDetectorPage({
  initialMessage = '',
  initialUrl = '',
  initialTab,
  isSignedIn = false,
  history,
  onSaveAnalysis,
}: AiDetectorPageProps) {
  const [activeTab, setActiveTab] = useState<ThreatCentreTab>(
    initialTab || (initialUrl && !initialMessage ? 'url' : 'message')
  );
  const [channel, setChannel] = useState<Exclude<AnalysisInputMode, 'url'>>('sms');
  const [message, setMessage] = useState(initialMessage);
  const [url, setUrl] = useState(initialUrl);

  const [report, setReport] = useState<UnifiedThreatReport | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<'ok' | 'unavailable' | 'error' | 'skipped' | 'offline'>('skipped');
  const [aiModel, setAiModel] = useState<string | undefined>(undefined);
  const [advisoryScope, setAdvisoryScope] = useState<'url-only' | 'webpage' | undefined>(undefined);
  const [advisoryNotice, setAdvisoryNotice] = useState<string | undefined>(undefined);

  const [loadingAi, setLoadingAi] = useState(false);
  const [loadingFallbackAi, setLoadingFallbackAi] = useState(false);
  const [inspectingWebsite, setInspectingWebsite] = useState(false);
  const [inspectStage, setInspectStage] = useState<InspectionStageId | null>(null);
  const [inspectStageMessage, setInspectStageMessage] = useState('');
  const [inspectionStatus, setInspectionStatus] = useState<InspectionStatusState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sessionArtifacts, setSessionArtifacts] = useState<ThreatArtifact[]>([]);

  const inFlightInspectRef = useRef<AbortController | null>(null);
  const inFlightAiRef = useRef<AbortController | null>(null);
  const inspectReqIdRef = useRef(0);
  const fallbackTriggeredForReqRef = useRef<number | null>(null);
  const savedHistoryForReqRef = useRef<Set<number>>(new Set());

  const cancelInFlightInspection = () => {
    inspectReqIdRef.current += 1;
    fallbackTriggeredForReqRef.current = null;
    if (inFlightInspectRef.current) {
      inFlightInspectRef.current.abort();
      inFlightInspectRef.current = null;
    }
    if (inFlightAiRef.current) {
      inFlightAiRef.current.abort();
      inFlightAiRef.current = null;
    }
    setInspectingWebsite(false);
    setLoadingAi(false);
    setLoadingFallbackAi(false);
    setInspectStage(null);
    setInspectStageMessage('');
  };

  useEffect(() => {
    return () => {
      inspectReqIdRef.current += 1;
      inFlightInspectRef.current?.abort();
      inFlightAiRef.current?.abort();
    };
  }, []);

  const correlatedClusters = useMemo(
    () => correlateThreatArtifacts(sessionArtifacts),
    [sessionArtifacts]
  );

  const pushArtifact = (artifact: ThreatArtifact) => {
    setSessionArtifacts((prev) => [artifact, ...prev].slice(0, 12));
  };

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialMessage) {
      setMessage(initialMessage);
      if (!initialTab) setActiveTab('message');
    }
    if (initialUrl) {
      setUrl(initialUrl);
      if (!initialMessage && !initialTab) setActiveTab('url');
    }
  }, [initialMessage, initialUrl, initialTab]);

  const activeChannelMeta =
    MESSAGE_CHANNELS.find((c) => c.id === channel) || MESSAGE_CHANNELS[0];

  const combinedInput = activeTab === 'url' ? url : `${message}\n${url}`;
  const credCheck = useMemo(() => detectSensitiveCredentials(combinedInput), [combinedInput]);
  const minimizationPreview = useMemo(
    () => minimizePersonalDataForAi(combinedInput, LIMITS.THREAT_TEXT_MAX),
    [combinedInput]
  );

  const liveUrlReport = useMemo(() => {
    if (activeTab !== 'url' || !url.trim()) return null;
    return buildUnifiedThreatReport({ url });
  }, [activeTab, url]);

  const clearOutputs = () => {
    cancelInFlightInspection();
    setError(null);
    setInspectionStatus(null);
    setReport(null);
    setAiSummary(null);
    setAiStatus('skipped');
    setAiModel(undefined);
    setAdvisoryScope(undefined);
    setAdvisoryNotice(undefined);
  };

  const handleTabSwitch = (next: ThreatCentreTab) => {
    if (next !== activeTab) {
      cancelInFlightInspection();
      setReport(null);
      setAiSummary(null);
      setAiStatus('skipped');
      setAiModel(undefined);
      setAdvisoryNotice(undefined);
    }
    setActiveTab(next);
    setError(null);
    setInspectionStatus(null);
    setAdvisoryScope(undefined);
  };

  const handleLoadSample = (sample: (typeof AI_SAMPLE_CASES)[number]) => {
    clearOutputs();
    if (sample.mode === 'url') {
      setActiveTab('url');
      setUrl(sample.url);
      setMessage('');
    } else {
      setActiveTab('message');
      setChannel(sample.mode);
      setMessage(sample.message);
      setUrl(sample.url);
    }
  };

  const runUrlOnlyAiAdvisory = async (
    targetUrl: string,
    options: { isAutoFallback?: boolean; reqId?: number } = {}
  ) => {
    const cleaned = targetUrl.trim().slice(0, LIMITS.THREAT_URL_MAX);
    if (!cleaned) return;

    // Prevent duplicate auto-fallback AI requests and duplicate saves for the same inspection
    if (options.isAutoFallback && options.reqId !== undefined) {
      if (inspectReqIdRef.current !== options.reqId) return;
      if (fallbackTriggeredForReqRef.current === options.reqId) return;
      fallbackTriggeredForReqRef.current = options.reqId;
    }

    // Prevent manual double-triggers while an AI advisory is already in flight
    if (!options.isAutoFallback && (loadingAi || loadingFallbackAi)) return;

    // Abort any superseded AI call before starting a fresh one
    if (inFlightAiRef.current) {
      inFlightAiRef.current.abort();
      inFlightAiRef.current = null;
    }

    const baseReport = buildUnifiedThreatReport({ url: cleaned });
    setReport(baseReport);
    setAiSummary(null);
    setAiModel(undefined);
    setAdvisoryScope('url-only');
    setAdvisoryNotice(
      'Limited Advisory – Webpage Content Unavailable. Analysis is based strictly on the submitted URL string and offline Layer 1 checks.'
    );
    setAiStatus('offline');

    const activeReqId = options.reqId ?? inspectReqIdRef.current;

    if (options.isAutoFallback) {
      setLoadingFallbackAi(true);
    } else {
      setLoadingAi(true);
    }

    const controller = new AbortController();
    inFlightAiRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 14000);

    try {
      const response = await fetch('/api/analyze-threat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          inputMode: 'url',
          message: '',
          url: cleaned,
        }),
      });
      const saveOnce = (analysis: ThreatAnalysisResponse) => {
        if (options.isAutoFallback && options.reqId !== undefined) {
          if (savedHistoryForReqRef.current.has(options.reqId)) return;
          savedHistoryForReqRef.current.add(options.reqId);
          if (savedHistoryForReqRef.current.size > 40) {
            const first = savedHistoryForReqRef.current.values().next().value;
            if (typeof first === 'number') savedHistoryForReqRef.current.delete(first);
          }
        }
        onSaveAnalysis('url', analysis);
      };

      if (inspectReqIdRef.current !== activeReqId) return;

      const data = await response.json().catch(() => ({}));
      if (inspectReqIdRef.current !== activeReqId) return;

      if (!response.ok) {
        setAiStatus(response.status === 503 ? 'unavailable' : 'error');
        if (!options.isAutoFallback) {
          setError(
            data?.error || 'AI explanation unavailable — showing transparent rule-based evidence.'
          );
        }
        saveOnce(toHistoryResponse(baseReport, 'url', cleaned, 'heuristic-engine'));
        return;
      }

      const aiRes = data as ThreatAnalysisResponse;
      setAiSummary(aiRes.summary);
      setAiStatus('ok');
      setAiModel(aiRes.modelUsed);
      setAdvisoryScope('url-only');
      setAdvisoryNotice(
        'Limited Advisory – Webpage Content Unavailable. Analysis is based strictly on the submitted URL string and syntax patterns; webpage content was not inspected.'
      );

      // On auto-fallback after 401/403/timeout, never alter the Layer 1 score based on HTTP status or timeout
      const nextReport: UnifiedThreatReport = options.isAutoFallback
        ? {
            ...baseReport,
            recommendations: Array.from(
              new Set([...(aiRes.recommendedActions || []), ...baseReport.recommendations])
            ).slice(0, 8),
          }
        : {
            ...baseReport,
            score: Math.max(
              baseReport.score,
              Math.round(aiRes.riskScore * 0.7 + baseReport.score * 0.3)
            ),
            category: aiRes.threatCategory || baseReport.category,
            safeResponses: aiRes.safeResponses?.length
              ? aiRes.safeResponses
              : baseReport.safeResponses,
            recommendations: Array.from(
              new Set([...(aiRes.recommendedActions || []), ...baseReport.recommendations])
            ).slice(0, 8),
          };
      if (!options.isAutoFallback) {
        nextReport.riskLevel =
          nextReport.score >= 75
            ? 'critical'
            : nextReport.score >= 50
            ? 'high'
            : nextReport.score >= 25
            ? 'medium'
            : 'low';
      }

      setReport(nextReport);
      saveOnce(
        toHistoryResponse(nextReport, 'url', cleaned, aiRes.modelUsed, aiRes.summary)
      );
    } catch (err: unknown) {
      if (inspectReqIdRef.current !== activeReqId) return;
      const timedOut = err instanceof Error && err.name === 'AbortError';
      setAiStatus(timedOut ? 'unavailable' : 'error');
      if (!options.isAutoFallback) {
        setError(
          timedOut
            ? 'AI explanation timed out — showing transparent offline rule evidence.'
            : 'Network error contacting the AI service — showing transparent offline rule evidence.'
        );
      }
      if (!options.isAutoFallback || options.reqId === undefined || !savedHistoryForReqRef.current.has(options.reqId)) {
        if (options.isAutoFallback && options.reqId !== undefined) {
          savedHistoryForReqRef.current.add(options.reqId);
        }
        onSaveAnalysis('url', toHistoryResponse(baseReport, 'url', cleaned, 'heuristic-engine'));
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (inFlightAiRef.current === controller) {
        inFlightAiRef.current = null;
      }
      if (options.isAutoFallback) {
        if (inspectReqIdRef.current === activeReqId) {
          setLoadingFallbackAi(false);
        }
      } else {
        setLoadingAi(false);
      }
    }
  };

  const handleAnalyzeMessageOrUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAiSummary(null);
    setAiModel(undefined);

    const isUrlMode = activeTab === 'url';
    const payloadMessage = isUrlMode ? '' : message.trim().slice(0, LIMITS.THREAT_TEXT_MAX);
    const payloadUrl = url.trim().slice(0, LIMITS.THREAT_URL_MAX);

    if (isUrlMode) {
      if (!payloadUrl) {
        setError('Enter a URL string before running analysis.');
        return;
      }
      pushArtifact(
        buildThreatArtifact({
          source: 'url',
          label: payloadUrl,
          text: '',
          url: payloadUrl,
          riskScore: buildUnifiedThreatReport({ url: payloadUrl }).score,
          riskLevel: buildUnifiedThreatReport({ url: payloadUrl }).riskLevel,
        })
      );
      await runUrlOnlyAiAdvisory(payloadUrl, { isAutoFallback: false });
      return;
    }

    if (!payloadMessage && !payloadUrl) {
      setError('Enter a suspicious message or URL before running analysis.');
      return;
    }

    const baseReport = buildUnifiedThreatReport({
      message: payloadMessage || undefined,
      url: payloadUrl || undefined,
    });
    setReport(baseReport);
    setAdvisoryScope(undefined);
    setAiStatus('offline');
    pushArtifact(
      buildThreatArtifact({
        source: 'message',
        label: payloadUrl || payloadMessage.slice(0, 60) || baseReport.category,
        text: payloadMessage,
        url: payloadUrl,
        riskScore: baseReport.score,
        riskLevel: baseReport.riskLevel,
      })
    );

    const reqId = inspectReqIdRef.current;
    setLoadingAi(true);
    const controller = new AbortController();
    inFlightAiRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 14000);
    try {
      const response = await fetch('/api/analyze-threat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          inputMode: channel,
          message: payloadMessage,
          url: payloadUrl,
        }),
      });
      if (inspectReqIdRef.current !== reqId) return;
      const data = await response.json().catch(() => ({}));
      if (inspectReqIdRef.current !== reqId) return;
      if (!response.ok) {
        setAiStatus(response.status === 503 ? 'unavailable' : 'error');
        setError(data?.error || 'AI explanation unavailable — showing transparent rule-based evidence.');
        onSaveAnalysis(
          payloadMessage && payloadUrl ? 'combined' : 'message',
          toHistoryResponse(baseReport, channel, payloadMessage || payloadUrl, 'heuristic-engine')
        );
        return;
      }

      const aiRes = data as ThreatAnalysisResponse;
      setAiSummary(aiRes.summary);
      setAiStatus('ok');
      setAiModel(aiRes.modelUsed);
      setAdvisoryNotice(aiRes.advisoryNotice);

      const mergedReport: UnifiedThreatReport = {
        ...baseReport,
        score: Math.max(baseReport.score, Math.round(aiRes.riskScore * 0.7 + baseReport.score * 0.3)),
        category: aiRes.threatCategory || baseReport.category,
        safeResponses: aiRes.safeResponses?.length ? aiRes.safeResponses : baseReport.safeResponses,
        recommendations: Array.from(
          new Set([...(aiRes.recommendedActions || []), ...baseReport.recommendations])
        ).slice(0, 8),
      };
      mergedReport.riskLevel =
        mergedReport.score >= 75
          ? 'critical'
          : mergedReport.score >= 50
          ? 'high'
          : mergedReport.score >= 25
          ? 'medium'
          : 'low';

      setReport(mergedReport);
      onSaveAnalysis(
        payloadMessage && payloadUrl ? 'combined' : 'message',
        toHistoryResponse(
          mergedReport,
          channel,
          payloadMessage || payloadUrl,
          aiRes.modelUsed,
          aiRes.summary
        )
      );
    } catch (err: unknown) {
      if (inspectReqIdRef.current !== reqId) return;
      const timedOut = err instanceof Error && err.name === 'AbortError';
      setAiStatus(timedOut ? 'unavailable' : 'error');
      setError(
        timedOut
          ? 'AI explanation timed out — showing transparent offline rule evidence.'
          : 'Network error contacting the AI service — showing transparent offline rule evidence.'
      );
      onSaveAnalysis(
        payloadMessage && payloadUrl ? 'combined' : 'message',
        toHistoryResponse(baseReport, channel, payloadMessage || payloadUrl, 'heuristic-engine')
      );
    } finally {
      window.clearTimeout(timeoutId);
      if (inFlightAiRef.current === controller) {
        inFlightAiRef.current = null;
      }
      if (inspectReqIdRef.current === reqId) {
        setLoadingAi(false);
      }
    }
  };

  const buildStatusFromPayload = (
    payload: Record<string, unknown>,
    fallbackStage: InspectionStageId,
    targetUrl: string
  ): InspectionStatusState => {
    const httpStatus = typeof payload.httpStatus === 'number' ? payload.httpStatus : undefined;
    const rawOutcome = typeof payload.outcome === 'string' ? payload.outcome : undefined;
    const outcome: InspectionOutcomeId =
      rawOutcome === 'blocked_403' ||
      rawOutcome === 'auth_required_401' ||
      rawOutcome === 'timeout' ||
      rawOutcome === 'unavailable' ||
      rawOutcome === 'accessible' ||
      rawOutcome === 'completed'
        ? rawOutcome
        : httpStatus === 403
        ? 'blocked_403'
        : httpStatus === 401
        ? 'auth_required_401'
        : payload.code === 'TIMEOUT' || payload.code === 'DNS_TIMEOUT'
        ? 'timeout'
        : 'unavailable';

    const defaultTitle =
      outcome === 'blocked_403'
        ? 'Automated Inspection Blocked (HTTP 403)'
        : outcome === 'auth_required_401'
        ? 'Authentication Required (HTTP 401)'
        : outcome === 'timeout'
        ? 'Request Timed Out'
        : httpStatus
        ? `Website Unavailable (HTTP ${httpStatus})`
        : 'Website Unavailable';

    const defaultMessage =
      outcome === 'blocked_403'
        ? 'This website blocked automated inspection. Its content could not be verified. This does not automatically mean the website is malicious or safe.'
        : outcome === 'auth_required_401'
        ? 'This website requires authentication before its content can be viewed (HTTP 401). CyberShield does not bypass logins, and this does not mean the website is malicious or safe.'
        : outcome === 'timeout'
        ? 'The remote server did not respond within the 15-second inspection limit. Its content could not be verified. This does not mean the website is malicious or safe.'
        : 'Website unavailable. Status codes alone do not confirm whether a website is safe or malicious.';

    const defaultLimitation =
      outcome === 'blocked_403'
        ? 'Many legitimate websites use bot protection or firewalls that refuse automated readers. CyberShield never bypasses these restrictions.'
        : outcome === 'auth_required_401'
        ? 'CyberShield never submits logins or bypasses authentication barriers.'
        : outcome === 'timeout'
        ? 'The remote server did not finish responding within the 15-second inspection limit. Limited Advisory – Webpage Content Unavailable applies.'
        : 'HTTP status codes and unreachable responses do not prove whether a website is safe or malicious.';

    return {
      outcome,
      title: typeof payload.title === 'string' ? payload.title : defaultTitle,
      message: typeof payload.error === 'string' ? payload.error : defaultMessage,
      limitationNote:
        typeof payload.limitationNote === 'string' ? payload.limitationNote : defaultLimitation,
      httpStatus,
      stage:
        typeof payload.stage === 'string' ? (payload.stage as InspectionStageId) : fallbackStage,
      code: typeof payload.code === 'string' ? payload.code : undefined,
      retryable: payload.retryable !== false,
      targetUrl,
    };
  };

  const applyInspectionPayload = (
    cleaned: string,
    data: {
      outcome?: InspectionOutcomeId;
      httpStatus?: number;
      inspection: WebsiteInspectionResult;
      unifiedReport?: UnifiedThreatReport;
      aiExplanation?: string | null;
      aiExplanationStatus?: 'ok' | 'unavailable' | 'error' | 'skipped';
      modelUsed?: string;
      advisoryNotice?: string;
    }
  ) => {
    const inspection = data.inspection;
    const unified =
      data.unifiedReport ||
      buildUnifiedThreatReport({ url: inspection.finalUrl, websiteInspection: inspection });

    setUrl(cleaned);
    setReport(unified);
    setError(null);
    setInspectionStatus({
      outcome: 'completed',
      title: 'Inspection Completed Successfully',
      message: `Static public HTML retrieved safely (HTTP ${data.httpStatus ?? inspection.statusCode}). JavaScript was not executed and forms were not submitted.`,
      limitationNote:
        'A low score from static HTML checks never guarantees a website is completely safe.',
      httpStatus: data.httpStatus ?? inspection.statusCode,
      stage: 'results',
      retryable: true,
      targetUrl: cleaned,
    });
    pushArtifact(
      buildThreatArtifact({
        source: 'url',
        label: inspection.title || inspection.finalUrl,
        text: inspection.textPreview.slice(0, 1000),
        url: inspection.finalUrl,
        riskScore: unified.score,
        riskLevel: unified.riskLevel,
      })
    );
    setAiSummary(data.aiExplanation || null);
    setAiStatus(data.aiExplanationStatus || 'unavailable');
    setAiModel(
      data.aiExplanationStatus === 'ok' ? data.modelUsed || 'gemini-3.5-flash-lite' : undefined
    );
    setAdvisoryScope('webpage');
    setAdvisoryNotice(data.advisoryNotice);

    onSaveAnalysis(
      'url',
      toHistoryResponse(
        unified,
        'url',
        inspection.finalUrl,
        data.aiExplanationStatus === 'ok' ? 'inspector+gemini' : 'inspector-heuristic',
        data.aiExplanation
      )
    );
  };

  const handleInspectionFailure = (
    status: InspectionStatusState,
    reqId: number
  ) => {
    setInspectionStatus(status);
    // Keep neutral bronze/amber outcomes out of the red error alert slot
    setError(null);
    setAdvisoryScope('url-only');
    setAdvisoryNotice(
      'Limited Advisory – Webpage Content Unavailable. Analysis is based strictly on the submitted URL string and offline Layer 1 checks.'
    );
    setReport(buildUnifiedThreatReport({ url: status.targetUrl }));

    // Automatically run deduplicated limited URL-string-only AI advisory on 401, 403, or timeout
    if (
      status.outcome === 'blocked_403' ||
      status.outcome === 'auth_required_401' ||
      status.outcome === 'timeout'
    ) {
      void runUrlOnlyAiAdvisory(status.targetUrl, { isAutoFallback: true, reqId });
    }
  };

  const handleInspectWebsite = async (targetUrl: string) => {
    const cleaned = targetUrl.trim();
    if (!cleaned) {
      const msg = 'Enter a valid public HTTP/HTTPS URL before inspecting website content.';
      setError(msg);
      setInspectionStatus({
        outcome: 'unavailable',
        title: 'Invalid URL',
        message: msg,
        limitationNote: 'Provide a full public web address such as https://example.com.',
        stage: 'url_validation',
        code: 'INVALID_URL',
        retryable: false,
        targetUrl: cleaned,
      });
      return;
    }

    // Cancel any previous in-flight inspection and start a fresh tracked request
    cancelInFlightInspection();
    const reqId = inspectReqIdRef.current;
    const controller = new AbortController();
    inFlightInspectRef.current = controller;

    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, CLIENT_INSPECT_TIMEOUT_MS);

    setUrl(cleaned);
    setError(null);
    setInspectionStatus(null);
    // Clear any previous Layer 2 report so a failed lookup never displays another site's score
    setReport(null);
    setAiSummary(null);
    setAiStatus('skipped');
    setAiModel(undefined);
    setAdvisoryScope(undefined);
    setAdvisoryNotice(undefined);
    setInspectingWebsite(true);
    setInspectStage('url_validation');
    setInspectStageMessage('Validating URL syntax, protocol, and destination rules...');

    let currentStage: InspectionStageId = 'url_validation';

    try {
      const response = await fetch('/api/inspect-website', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/x-ndjson, application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({ url: cleaned, includeAiExplanation: true }),
      });

      if (inspectReqIdRef.current !== reqId) return;

      const contentType = (response.headers.get('content-type') || '').toLowerCase();

      // NDJSON real-time stage streaming response
      if (contentType.includes('application/x-ndjson') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let terminalReceived = false;

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (inspectReqIdRef.current !== reqId) {
              await reader.cancel().catch(() => {});
              return;
            }
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for (const rawLine of lines) {
              const line = rawLine.trim();
              if (!line) continue;
              let event: Record<string, unknown>;
              try {
                event = JSON.parse(line) as Record<string, unknown>;
              } catch {
                continue;
              }
              if (event.type === 'stage' && typeof event.stage === 'string') {
                currentStage = event.stage as InspectionStageId;
                setInspectStage(currentStage);
                if (typeof event.message === 'string') {
                  setInspectStageMessage(event.message);
                }
                if (event.outcome === 'accessible') {
                  const statusCode =
                    typeof event.httpStatus === 'number' ? event.httpStatus : undefined;
                  setInspectionStatus({
                    outcome: 'accessible',
                    title: 'Website Appears Accessible for Inspection',
                    message: statusCode
                      ? `Remote server accepted the read-only request (HTTP ${statusCode}). Retrieving static HTML...`
                      : 'Remote server accepted the read-only request. Retrieving static HTML...',
                    httpStatus: statusCode,
                    stage: currentStage,
                    retryable: false,
                    targetUrl: cleaned,
                  });
                }
              } else if (event.type === 'result' && event.data && typeof event.data === 'object') {
                terminalReceived = true;
                setInspectStage('results');
                applyInspectionPayload(
                  cleaned,
                  event.data as Parameters<typeof applyInspectionPayload>[1]
                );
              } else if (event.type === 'error') {
                terminalReceived = true;
                handleInspectionFailure(
                  buildStatusFromPayload(event, currentStage, cleaned),
                  reqId
                );
              }
            }
          }
        } finally {
          reader.releaseLock();
        }

        // Flush any remaining trailing JSON line
        const trailing = buffer.trim();
        if (!terminalReceived && trailing && inspectReqIdRef.current === reqId) {
          try {
            const event = JSON.parse(trailing) as Record<string, unknown>;
            if (event.type === 'result' && event.data && typeof event.data === 'object') {
              terminalReceived = true;
              setInspectStage('results');
              applyInspectionPayload(
                cleaned,
                event.data as Parameters<typeof applyInspectionPayload>[1]
              );
            } else if (event.type === 'error') {
              terminalReceived = true;
              handleInspectionFailure(
                buildStatusFromPayload(event, currentStage, cleaned),
                reqId
              );
            }
          } catch {
            // handled below
          }
        }

        if (!terminalReceived && inspectReqIdRef.current === reqId) {
          handleInspectionFailure(
            {
              outcome: 'unavailable',
              title: 'Website Unavailable',
              message:
                'Inspection stream ended unexpectedly before completing. Status alone does not confirm whether the site is safe or malicious.',
              limitationNote: 'Layer 1 offline URL syntax checks remain available independently.',
              stage: currentStage,
              code: 'CONNECTION_ERROR',
              retryable: true,
              targetUrl: cleaned,
            },
            reqId
          );
        }
        return;
      }

      // Standard JSON fallback
      let data: Record<string, unknown> = {};
      try {
        data = (await response.json()) as Record<string, unknown>;
      } catch {
        data = {};
      }
      if (inspectReqIdRef.current !== reqId) return;

      if (!response.ok || !data.inspection) {
        const status = buildStatusFromPayload(
          response.status === 504 ? { ...data, code: 'TIMEOUT', outcome: 'timeout' } : data,
          currentStage,
          cleaned
        );
        handleInspectionFailure(status, reqId);
        return;
      }

      setInspectStage('results');
      applyInspectionPayload(cleaned, data as Parameters<typeof applyInspectionPayload>[1]);
    } catch (err: unknown) {
      if (inspectReqIdRef.current !== reqId) return;
      if (err instanceof Error && err.name === 'AbortError') {
        if (timedOut) {
          handleInspectionFailure(
            {
              outcome: 'timeout',
              title: 'Request Timed Out',
              message:
                'The remote server did not respond within the 15-second inspection limit. Its content could not be verified. This does not mean the website is malicious or safe.',
              limitationNote:
                'Slow or unresponsive servers are stopped at 15 seconds to keep the tool responsive. Limited Advisory – Webpage Content Unavailable applies.',
              stage: currentStage,
              code: 'TIMEOUT',
              retryable: true,
              targetUrl: cleaned,
            },
            reqId
          );
        }
        return;
      }
      handleInspectionFailure(
        {
          outcome: 'unavailable',
          title: 'Website Unavailable',
          message:
            'Network error reaching the website inspection service. Check your connection and try again.',
          limitationNote: 'Layer 1 offline URL syntax checks remain available independently.',
          stage: currentStage,
          code: 'CONNECTION_ERROR',
          retryable: true,
          targetUrl: cleaned,
        },
        reqId
      );
    } finally {
      window.clearTimeout(timeoutId);
      if (inspectReqIdRef.current === reqId) {
        inFlightInspectRef.current = null;
        setInspectingWebsite(false);
        setInspectStage(null);
        setInspectStageMessage('');
      }
    }
  };

  const displayReport = report || (activeTab === 'url' ? liveUrlReport : null);

  return (
    <div className="space-y-8 pb-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          kicker="Unified Threat Intelligence"
          title="Threat Analysis Centre"
          description="Inspect suspicious messages, URLs, public webpage content, QR codes, and mobile app permissions inside one evidence-backed workspace."
        />
        <span className="inline-flex items-center gap-1.5 cs-mono-label text-[var(--cs-muted-subtle)] shrink-0">
          {isSignedIn ? (
            <>
              <Database className="h-3.5 w-3.5 text-[var(--cs-sage-deep)]" aria-hidden="true" />
              <span>Account history synced</span>
            </>
          ) : (
            <>
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Local browser session</span>
            </>
          )}
        </span>
      </div>

      <AdvisoryBanner text="All scores combine transparent rule-based indicators with optional AI explanation. JavaScript on inspected webpages is never executed, private network addresses are blocked, QR images stay in your browser, and personal identifiers are masked before AI checks." />

      {/* 4 Unified Analysis Tabs */}
      <div
        role="tablist"
        aria-label="Threat analysis centre modules"
        className="flex gap-1 overflow-x-auto border-b border-[var(--cs-border)]"
      >
        {CENTRE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleTabSwitch(tab.id)}
              className={`relative inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? 'text-[var(--cs-ink)]'
                  : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${active ? 'text-[var(--cs-bronze-deep)]' : ''}`}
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

      {/* Main Split Workspace */}
      <div className="grid gap-6 xl:grid-cols-12">
        <GlassCard className="p-5 sm:p-6 xl:col-span-5">
          {activeTab === 'message' && (
            <form onSubmit={handleAnalyzeMessageOrUrl} className="space-y-4">
              {/* Channel selector */}
              <div className="flex items-center gap-1 rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-1">
                {MESSAGE_CHANNELS.map((ch) => {
                  const Icon = ch.icon;
                  const active = channel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setChannel(ch.id)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[var(--cs-paper)] text-[var(--cs-ink)] border border-[var(--cs-border)]'
                          : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)] border border-transparent'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {ch.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="threat-message" className="text-sm font-medium text-[var(--cs-ink)]">
                    Suspicious {activeChannelMeta.label} Content
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--cs-muted-subtle)]">
                    {message.length}/{LIMITS.THREAT_TEXT_MAX}
                  </span>
                </div>
                <textarea
                  id="threat-message"
                  rows={5}
                  maxLength={LIMITS.THREAT_TEXT_MAX}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={activeChannelMeta.placeholder}
                  className="cs-input w-full px-4 py-3 text-sm leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="threat-url-embedded" className="text-xs font-medium text-[var(--cs-muted)]">
                  Embedded URL (optional — never auto-opened)
                </label>
                <input
                  id="threat-url-embedded"
                  type="text"
                  maxLength={LIMITS.THREAT_URL_MAX}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="http://example-verify.xyz/login"
                  className="cs-input w-full px-3.5 py-2 font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Fictional examples</p>
                <div className="flex flex-wrap gap-1.5">
                  {AI_SAMPLE_CASES.filter((s) => s.mode !== 'url').map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleLoadSample(sample)}
                      className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-[11px] text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-bronze)] whitespace-nowrap shrink-0"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              {(credCheck.found || minimizationPreview.redacted) && (
                <div className="flex items-start gap-2 rounded-md border border-[var(--cs-bronze)]/45 bg-[var(--cs-bronze-soft)] p-3 text-xs text-[var(--cs-bronze-deep)]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {credCheck.found
                      ? `Sensitive values detected (${credCheck.labels.join(', ')}). Automatically masked before AI analysis and storage.`
                      : 'Personal identifiers detected and masked before AI analysis.'}
                  </span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[var(--cs-danger)]/40 bg-[var(--cs-danger-soft)] p-3 text-xs text-[var(--cs-danger)]"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={loadingAi}
                  className="cs-btn-primary px-4 py-2.5 text-sm disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {loadingAi ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  )}
                  {loadingAi ? 'Analyzing...' : 'Analyze Message'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMessage('');
                    setUrl('');
                    clearOutputs();
                  }}
                  className="cs-btn-secondary px-3.5 py-2.5 text-sm whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Clear
                </button>
              </div>
            </form>
          )}

          {activeTab === 'url' && (
            <form onSubmit={handleAnalyzeMessageOrUrl} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="threat-url-only" className="text-sm font-medium text-[var(--cs-ink)]">
                    URL to Inspect
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--cs-muted-subtle)]">
                    {url.length}/{LIMITS.THREAT_URL_MAX}
                  </span>
                </div>
                <textarea
                  id="threat-url-only"
                  rows={3}
                  maxLength={LIMITS.THREAT_URL_MAX}
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setError(null);
                    setInspectionStatus(null);
                    setAdvisoryScope(undefined);
                  }}
                  placeholder="https://verify.example-bank-demo.click/login?token=demo"
                  className="cs-input w-full resize-none px-4 py-3 font-mono text-xs leading-relaxed break-all"
                />
                <p className="flex items-center gap-1.5 text-[11px] text-[var(--cs-muted)]">
                  <Lock className="h-3 w-3 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                  <span>Layer 1 checks run offline automatically. Layer 2 only fetches when you click Inspect Website.</span>
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Quick fictional examples</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      clearOutputs();
                      setUrl('http://login.sbi-kyc-alert.click/verify?token=demo');
                    }}
                    className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-[11px] text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-bronze)] whitespace-nowrap shrink-0"
                  >
                    Suspicious Lookalike URL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearOutputs();
                      setUrl('https://example.com');
                    }}
                    className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-[11px] text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-bronze)] whitespace-nowrap shrink-0"
                  >
                    example.com (Safe Demo)
                  </button>
                </div>
              </div>

              {inspectionStatus && (() => {
                const style = getOutcomeBadgeStyle(inspectionStatus.outcome);
                const OutcomeIcon = style.Icon;
                return (
                  <div
                    role="status"
                    className={`rounded-md border p-3 space-y-2 text-xs ${style.container}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 font-semibold ${style.title}`}>
                        <OutcomeIcon className={`h-3.5 w-3.5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
                        {inspectionStatus.title}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap ${style.badge}`}
                      >
                        {style.label}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[var(--cs-ink)]">
                      {inspectionStatus.message}
                    </p>
                    {inspectionStatus.retryable && inspectionStatus.outcome !== 'completed' && (
                      <button
                        type="button"
                        disabled={inspectingWebsite}
                        onClick={() => handleInspectWebsite(inspectionStatus.targetUrl || url)}
                        className="inline-flex items-center gap-1.5 rounded border border-[var(--cs-border-strong)] bg-[var(--cs-paper)] px-2.5 py-1 text-[11px] font-medium text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-bronze)] disabled:opacity-50"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Retry inspection
                      </button>
                    )}
                  </div>
                );
              })()}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[var(--cs-danger)]/40 bg-[var(--cs-danger-soft)] p-3 text-xs text-[var(--cs-danger)]"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={loadingAi || loadingFallbackAi || inspectingWebsite}
                  className="cs-btn-secondary px-4 py-2.5 text-sm disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {loadingAi || loadingFallbackAi ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  )}
                  Analyze URL + AI
                </button>
                <button
                  type="button"
                  disabled={inspectingWebsite || loadingAi || loadingFallbackAi || !url.trim()}
                  onClick={() => handleInspectWebsite(url)}
                  className="cs-btn-primary px-4 py-2.5 text-sm disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {inspectingWebsite ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Globe className="h-4 w-4" aria-hidden="true" />
                  )}
                  {inspectingWebsite ? 'Inspecting...' : 'Inspect Website'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUrl('');
                    clearOutputs();
                  }}
                  className="cs-btn-secondary px-3 py-2.5 text-sm whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Clear
                </button>
              </div>
            </form>
          )}

          {activeTab === 'qr' && (
            <QrAnalyserTab
              inspectingWebsite={inspectingWebsite}
              onReportReady={(qrReport, rawPayload) => {
                setReport(qrReport);
                setAiSummary(null);
                setAiStatus('offline');
                pushArtifact(
                  buildThreatArtifact({
                    source: 'qr',
                    label: rawPayload.slice(0, 60),
                    text: rawPayload,
                    url: qrReport.entities.urls[0],
                    riskScore: qrReport.score,
                    riskLevel: qrReport.riskLevel,
                  })
                );
                onSaveAnalysis(
                  'url',
                  toHistoryResponse(qrReport, 'url', rawPayload, 'qr-local-engine')
                );
              }}
              onInspectUrlInInspector={(extractedUrl) => {
                clearOutputs();
                setUrl(extractedUrl);
                setActiveTab('url');
                setReport(buildUnifiedThreatReport({ url: extractedUrl }));
              }}
              onInspectWebsiteNow={(extractedUrl) => {
                setActiveTab('url');
                handleInspectWebsite(extractedUrl);
              }}
              onClear={clearOutputs}
            />
          )}

          {activeTab === 'permissions' && (
            <AppPermissionTab
              onClear={clearOutputs}
              onReportReady={(permReport) => {
                setReport(permReport);
                setAiSummary(null);
                setAiStatus('offline');
                pushArtifact(
                  buildThreatArtifact({
                    source: 'permissions',
                    label: permReport.category,
                    text: permReport.summary,
                    hasApkCue: true,
                    riskScore: permReport.score,
                    riskLevel: permReport.riskLevel,
                  })
                );
              }}
            />
          )}
        </GlassCard>

        {/* Unified Evidence Result Panel */}
        <GlassCard className="p-5 sm:p-6 xl:col-span-7">
          {loadingAi || inspectingWebsite ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-6 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-[var(--cs-bronze-deep)]" aria-hidden="true" />
              <div className="cs-scan-track mt-4 w-56" aria-hidden="true">
                <div className="cs-scan-bar" />
              </div>
              <p className="mt-3 font-display text-sm font-semibold text-[var(--cs-ink)]">
                {inspectingWebsite
                  ? 'Safely inspecting public webpage HTML...'
                  : 'Evaluating threat evidence...'}
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--cs-muted)]">
                {inspectingWebsite
                  ? inspectStageMessage ||
                    'Validating public DNS records, blocking private networks, and reading static text without running JavaScript.'
                  : 'Deduplicating heuristic indicators and requesting plain-language explanation.'}
              </p>

              {inspectingWebsite && (
                <ol
                  aria-label="Website inspection progress"
                  className="mt-5 w-full max-w-md space-y-2 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] p-3.5 text-left"
                >
                  {INSPECTION_STAGES.map((stage, idx) => {
                    const activeIdx = inspectStage
                      ? (INSPECTION_STAGE_INDEX.get(inspectStage) ?? 0)
                      : 0;
                    const isDone = idx < activeIdx;
                    const isCurrent = idx === activeIdx;
                    return (
                      <li
                        key={stage.id}
                        className={`flex items-center justify-between gap-2 text-xs ${
                          isCurrent
                            ? 'font-semibold text-[var(--cs-ink)]'
                            : isDone
                            ? 'text-[var(--cs-sage-deep)]'
                            : 'text-[var(--cs-muted-subtle)]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          {isDone ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                          ) : isCurrent ? (
                            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                          ) : (
                            <span
                              className="h-2 w-2 rounded-full border border-[var(--cs-border-strong)] ml-0.5 mr-1 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>{stage.label}</span>
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-wider">
                          {isDone ? 'Done' : isCurrent ? 'Active' : 'Pending'}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {inspectionStatus && (() => {
                const style = getOutcomeBadgeStyle(inspectionStatus.outcome);
                const OutcomeIcon = style.Icon;
                return (
                  <div
                    role="status"
                    className={`rounded-md border p-4 space-y-2.5 ${style.container}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <OutcomeIcon
                          className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 space-y-1">
                          <p className={`text-xs font-semibold ${style.title}`}>
                            {inspectionStatus.title}
                          </p>
                          <p className="text-xs leading-relaxed text-[var(--cs-ink)]">
                            {inspectionStatus.message}
                          </p>
                          {inspectionStatus.limitationNote && (
                            <p className="text-[11px] leading-relaxed text-[var(--cs-muted)]">
                              {inspectionStatus.limitationNote}
                            </p>
                          )}
                          {loadingFallbackAi && (
                            <p className="inline-flex items-center gap-1.5 pt-0.5 text-[11px] font-medium text-[var(--cs-bronze-deep)]">
                              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                              Running Limited Advisory – Webpage Content Unavailable (URL string only)...
                            </p>
                          )}
                          {!loadingFallbackAi &&
                            (inspectionStatus.outcome === 'blocked_403' ||
                              inspectionStatus.outcome === 'auth_required_401' ||
                              inspectionStatus.outcome === 'timeout') && (
                              <p className="pt-0.5 font-mono text-[11px] font-semibold text-[var(--cs-bronze-deep)]">
                                Limited Advisory – Webpage Content Unavailable
                              </p>
                            )}
                        </div>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap shrink-0 ${style.badge}`}
                      >
                        {style.label}
                      </span>
                    </div>

                    {inspectionStatus.outcome !== 'completed' && (
                      <div className="flex flex-wrap items-center gap-2 pl-6">
                        {inspectionStatus.retryable && (
                          <button
                            type="button"
                            onClick={() => handleInspectWebsite(inspectionStatus.targetUrl || url)}
                            className="cs-btn-secondary px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            Retry Inspection
                          </button>
                        )}
                        {!loadingFallbackAi && !loadingAi && (
                          <button
                            type="button"
                            onClick={() => runUrlOnlyAiAdvisory(inspectionStatus.targetUrl || url, { isAutoFallback: false })}
                            className="cs-btn-secondary px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
                          >
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            Analyze URL + AI
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {displayReport ? (
                <ThreatResultPanel
                  report={displayReport}
                  aiSummary={aiSummary}
                  aiStatus={aiStatus}
                  aiModel={aiModel}
                  advisoryScope={advisoryScope}
                  advisoryNotice={advisoryNotice}
                  inspectingWebsite={inspectingWebsite}
                  onInspectWebsite={(u) => handleInspectWebsite(u)}
                  submittedUrl={
                    inspectionStatus?.targetUrl ||
                    (activeTab === 'url' ? url.trim() : undefined)
                  }
                  inspectionOutcome={inspectionStatus?.outcome}
                  inspectionHttpStatus={inspectionStatus?.httpStatus}
                  inspectionErrorMessage={
                    inspectionStatus?.outcome !== 'completed'
                      ? inspectionStatus?.message
                      : undefined
                  }
                  inspectionLimitations={
                    inspectionStatus?.limitationNote
                      ? [inspectionStatus.limitationNote]
                      : undefined
                  }
                />
              ) : (
                !inspectionStatus && (
                  <div className="flex min-h-[340px] flex-col items-center justify-center gap-2.5 px-6 text-center">
                    <ShieldAlert className="h-8 w-8 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
                    <h3 className="font-display text-base font-semibold text-[var(--cs-ink)]">
                      Ready for threat analysis
                    </h3>
                    <p className="max-w-md text-xs leading-relaxed text-[var(--cs-muted)]">
                      Submit a suspicious SMS, email, or WhatsApp text, paste a URL, upload a QR code image, or evaluate mobile app permissions to generate a transparent 0–100 risk score with itemized evidence.
                    </p>
                  </div>
                )
              )}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Cross-Submission Indicator Correlation */}
      <CorrelationPanel
        artifacts={sessionArtifacts}
        clusters={correlatedClusters}
        onClear={() => setSessionArtifacts([])}
      />

      {/* Recent Redacted History */}
      {history.length > 0 && (
        <section className="space-y-3 border-t border-[var(--cs-border)] pt-8">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[var(--cs-ink)]">
              Recent Redacted Checks
            </h3>
            <span className="cs-mono-label text-[var(--cs-muted-subtle)]">
              {isSignedIn ? 'Synced to account' : 'Local browser session'}
            </span>
          </div>
          <div className="divide-y divide-[var(--cs-border)] border-y border-[var(--cs-border)]">
            {history.slice(0, 6).map((item, idx) => (
              <div
                key={item.id || idx}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-sm font-medium text-[var(--cs-ink)]">
                    {item.threatCategory}
                  </p>
                  <p className="truncate font-mono text-xs text-[var(--cs-muted)]">
                    {item.redactedPreview}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono text-xs font-medium tabular-nums text-[var(--cs-ink)]">
                    {item.riskScore}/100
                  </span>
                  <RiskIndicator severity={item.riskLevel} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
