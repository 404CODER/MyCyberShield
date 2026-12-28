import { extractMessageEntities, normalizeUrlCandidate } from './threatEngine';
import { minimizePersonalDataForAi } from './security';

export type ArtifactSource = 'message' | 'url' | 'qr' | 'permissions';

export interface ThreatArtifact {
  id: string;
  source: ArtifactSource;
  label: string;
  summary: string;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  domains: string[];
  urls: string[];
  phones: string[];
  emails: string[];
  upiIds: string[];
  hasApkCue: boolean;
  createdAt: number;
}

export interface CorrelatedCluster {
  key: string;
  kind: 'domain' | 'url' | 'phone' | 'email' | 'upi' | 'apk';
  value: string;
  artifactIds: string[];
  sources: ArtifactSource[];
  combinedRiskScore: number;
  explanation: string;
}

function extractDomain(rawUrl: string): string | null {
  const result = normalizeUrlCandidate(rawUrl);
  if (!result.valid || !result.normalized) return null;
  try {
    return new URL(result.normalized).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
}

function extractUpiIds(text: string): string[] {
  const matches = new Set<string>();
  const upiParamRegex = /[?&]pa=([^&\s]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = upiParamRegex.exec(text)) !== null) {
    try {
      const val = decodeURIComponent(m[1]).trim().toLowerCase();
      if (val && val.includes('@')) matches.add(val);
    } catch {
      // Ignore malformed encoding
    }
  }
  const handleRegex = /\b[a-z0-9._-]{3,40}@(okaxis|okhdfcbank|okicici|oksbi|ybl|ibl|axl|paytm|upi|apl)\b/gi;
  while ((m = handleRegex.exec(text)) !== null) {
    matches.add(m[0].toLowerCase());
  }
  return Array.from(matches).slice(0, 8);
}

export function buildThreatArtifact(params: {
  id?: string;
  source: ArtifactSource;
  label: string;
  text?: string;
  url?: string;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  hasApkCue?: boolean;
  createdAt?: number;
}): ThreatArtifact {
  const rawText = [params.text || '', params.url || ''].filter(Boolean).join('\n');
  const entities = extractMessageEntities(rawText);
  const urlSet = new Set<string>();
  const domainSet = new Set<string>();

  for (const candidate of [...entities.urls, ...(params.url ? [params.url] : [])]) {
    const cleaned = candidate.trim();
    if (!cleaned) continue;
    const result = normalizeUrlCandidate(cleaned);
    if (result.valid && result.normalized) {
      urlSet.add(result.normalized.toLowerCase());
      const domain = extractDomain(result.normalized);
      if (domain) domainSet.add(domain);
    }
  }

  const phones = entities.phones.map((p) => p.replace(/\D/g, '')).filter((p) => p.length >= 8);
  const emails = entities.emails.map((e) => e.toLowerCase());
  const upiIds = extractUpiIds(rawText);
  const apkDetected = Boolean(params.hasApkCue || /\.apk\b/i.test(rawText));

  const minimized = minimizePersonalDataForAi(params.label || params.url || params.text || '', 120);

  return {
    id: params.id || `art-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    source: params.source,
    label: minimized.sanitized || params.label,
    summary: `${params.source.toUpperCase()} check · ${Math.round(params.riskScore)}/100`,
    riskScore: Math.max(0, Math.min(100, Math.round(params.riskScore))),
    riskLevel: params.riskLevel,
    domains: Array.from(domainSet),
    urls: Array.from(urlSet),
    phones: Array.from(new Set(phones)),
    emails: Array.from(new Set(emails)),
    upiIds,
    hasApkCue: apkDetected,
    createdAt: params.createdAt ?? Date.now(),
  };
}

export function correlateThreatArtifacts(artifacts: ThreatArtifact[]): CorrelatedCluster[] {
  if (artifacts.length < 2) return [];

  const buckets = new Map<string, { kind: CorrelatedCluster['kind']; value: string; items: ThreatArtifact[] }>();

  const register = (kind: CorrelatedCluster['kind'], value: string, item: ThreatArtifact) => {
    const key = `${kind}:${value}`;
    const existing = buckets.get(key);
    if (existing) {
      if (!existing.items.some((a) => a.id === item.id)) {
        existing.items.push(item);
      }
    } else {
      buckets.set(key, { kind, value, items: [item] });
    }
  };

  for (const item of artifacts) {
    for (const domain of item.domains) register('domain', domain, item);
    for (const url of item.urls) register('url', url, item);
    for (const phone of item.phones) register('phone', phone, item);
    for (const email of item.emails) register('email', email, item);
    for (const upi of item.upiIds) register('upi', upi, item);
    if (item.hasApkCue) register('apk', 'sideloaded-apk', item);
  }

  const explanationFor = (kind: CorrelatedCluster['kind'], value: string, sources: ArtifactSource[]): string => {
    const sourceText = sources.join(' + ').toUpperCase();
    switch (kind) {
      case 'domain':
        return `Domain "${value}" appeared across multiple submissions (${sourceText}), linking those separate checks into one potential campaign.`;
      case 'url':
        return `Exact link "${value}" matched across ${sourceText}. Treat the message and destination together as a linked indicator.`;
      case 'phone':
        return `Phone number ending in ${value.slice(-4)} appeared across ${sourceText}, suggesting a repeated sender or contact cue.`;
      case 'email':
        return `Email address "${value}" was seen across ${sourceText}. Verify identity through an independent official directory.`;
      case 'upi':
        return `UPI ID "${value}" appeared across ${sourceText}. Never approve a payment request based on unsolicited links or QR codes.`;
      case 'apk':
        return `APK sideloading indicators appeared across ${sourceText}, combining deceptive delivery with potential device permission risk.`;
    }
  };

  const clusters: CorrelatedCluster[] = [];
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.items.length < 2) continue;
    const sources = Array.from(new Set(bucket.items.map((a) => a.source)));
    // Slight deterministic bonus for cross-source correlation (e.g., SMS + URL or QR + URL)
    const maxScore = Math.max(...bucket.items.map((a) => a.riskScore));
    const crossSourceBonus = sources.length > 1 ? 10 : 5;
    const combinedRiskScore = Math.min(100, Math.round(maxScore + crossSourceBonus));

    clusters.push({
      key,
      kind: bucket.kind,
      value: bucket.value,
      artifactIds: bucket.items.map((a) => a.id),
      sources,
      combinedRiskScore,
      explanation: explanationFor(bucket.kind, bucket.value, sources),
    });
  }

  return clusters.sort((a, b) => b.combinedRiskScore - a.combinedRiskScore || b.sources.length - a.sources.length);
}
