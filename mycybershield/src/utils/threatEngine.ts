import type {
  AppCategoryKey,
  AppPermissionKey,
  ThreatSeverity,
  UrlCheckItem,
  UrlSyntaxSignal,
} from '../types/cybershield';
import {
  analyzeAppPermissions,
  buildUrlCheckMatrix,
  detectSensitiveCredentials,
  inspectUrlSyntax,
  parseUrlAnatomy,
  type UrlAnatomy,
} from './security';

export type EvidenceSource = 'message' | 'url' | 'content' | 'qr' | 'permission';

export interface ThreatEvidenceIndicator {
  id: string;
  source: EvidenceSource;
  label: string;
  explanation: string;
  contribution: number;
  severity: 'info' | 'warning' | 'danger';
  matchedSnippet?: string;
}

export interface ExtractedFormInfo {
  action: string;
  method: string;
  hasPasswordInput: boolean;
  inputCount: number;
  inputTypes?: string[];
  isCrossOrigin: boolean;
  isInsecureHttp: boolean;
  suspiciousReason?: string;
}

export interface ExtractedLinkInfo {
  destination: string;
  text: string;
  isExternal: boolean;
  flags: string[];
}

export interface WebsiteInspectionResult {
  requestedUrl: string;
  finalUrl: string;
  redirectChain: string[];
  statusCode: number;
  contentType: string;
  bytesRead: number;
  title: string;
  metaDescription?: string;
  headings?: string[];
  buttonLabels?: string[];
  linkLabels?: string[];
  textPreview: string;
  formCount: number;
  passwordInputCount: number;
  forms: ExtractedFormInfo[];
  totalLinkCount?: number;
  internalLinkCount: number;
  externalLinkCount: number;
  links: ExtractedLinkInfo[];
  fetchedAt: string;
  limitations: string[];
}

export interface ExtractedEntities {
  urls: string[];
  phones: string[];
  emails: string[];
}

export interface RiskRuleContribution {
  id: string;
  source: EvidenceSource;
  label: string;
  explanation: string;
  severity: 'info' | 'warning' | 'danger';
  basePoints: number;
  dedupRemoved: number;
  adjustedPoints: number;
}

export interface RiskScoreBreakdown {
  basePoints: number;
  deduplicationAdjustment: number;
  deduplicatedPoints: number;
  contextFactor: number;
  contextPoints: number;
  contextReason: string;
  rawAdjustedScore: number;
  finalScore: number;
  capApplied: boolean;
  rules: RiskRuleContribution[];
}

export interface UnifiedThreatReport {
  score: number;
  riskLevel: ThreatSeverity;
  category: string;
  summary: string;
  indicators: ThreatEvidenceIndicator[];
  scoreBreakdown: RiskScoreBreakdown;
  entities: ExtractedEntities;
  urlAnatomy: UrlAnatomy | null;
  urlChecks: UrlCheckItem[];
  urlSyntaxSignals: UrlSyntaxSignal[];
  websiteInspection: WebsiteInspectionResult | null;
  recommendations: string[];
  limitations: string[];
  safeResponses: string[];
  sensitiveDataWarning: boolean;
  financialEmergencyDetected: boolean;
}

export const ANALYSIS_LIMITATIONS: string[] = [
  'Heuristic and content-pattern indicators highlight warning signs; a low score never guarantees a message, URL, or app is safe.',
  'Website inspection retrieves public HTML text only — JavaScript is never executed, forms are never submitted, and files are never downloaded.',
  'Risk scoring never assigns points based on HTTP status codes (such as 403, 401, 404, 429, or 5xx) alone.',
  'Attackers frequently host freshly registered or compromised pages that evade automated checks. Always verify independently through official channels.',
];

export function scoreToRiskLevel(score: number): ThreatSeverity {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  if (clamped >= 75) return 'critical';
  if (clamped >= 50) return 'high';
  if (clamped >= 25) return 'medium';
  return 'low';
}

function deduplicateIndicators(
  items: ThreatEvidenceIndicator[]
): { indicators: ThreatEvidenceIndicator[]; score: number; breakdown: RiskScoreBreakdown } {
  const rawBaseTotal = items.reduce((sum, item) => sum + Math.max(0, item.contribution), 0);
  const byId = new Map<string, ThreatEvidenceIndicator>();
  const rawById = new Map<string, number>();

  for (const item of items) {
    const pts = Math.max(0, item.contribution);
    rawById.set(item.id, (rawById.get(item.id) || 0) + pts);
    const existing = byId.get(item.id);
    if (!existing || pts > Math.max(0, existing.contribution)) {
      byId.set(item.id, item);
    }
  }

  const indicators = Array.from(byId.values()).sort(
    (a, b) => b.contribution - a.contribution
  );
  const deduplicatedPoints = indicators.reduce(
    (sum, item) => sum + Math.max(0, item.contribution),
    0
  );
  const deduplicationAdjustment = deduplicatedPoints - rawBaseTotal;

  // Transparent cross-layer context factor (never uses HTTP status codes alone)
  const activeWarnSources = new Set<EvidenceSource>();
  for (const ind of indicators) {
    if (ind.contribution > 0 && ind.severity !== 'info') {
      activeWarnSources.add(ind.source);
    }
  }
  const hasCrossLayerAgreement = activeWarnSources.size >= 2;
  const contextFactor = hasCrossLayerAgreement ? 1.1 : 1.0;
  const contextPoints = hasCrossLayerAgreement
    ? Math.round(deduplicatedPoints * (contextFactor - 1))
    : 0;
  const contextReason = hasCrossLayerAgreement
    ? `Multiple independent layers (${Array.from(activeWarnSources).join(', ')}) reported warning/danger indicators.`
    : 'Single-layer or informational check — no cross-layer context amplification applied.';

  const rawAdjustedScore = deduplicatedPoints + contextPoints;
  const score = Math.max(0, Math.min(100, Math.round(rawAdjustedScore)));

  const rules: RiskRuleContribution[] = indicators.map((ind) => {
    const adjustedPoints = Math.max(0, ind.contribution);
    const basePoints = rawById.get(ind.id) ?? adjustedPoints;
    return {
      id: ind.id,
      source: ind.source,
      label: ind.label,
      explanation: ind.explanation,
      severity: ind.severity,
      basePoints,
      dedupRemoved: adjustedPoints - basePoints,
      adjustedPoints,
    };
  });

  return {
    indicators,
    score,
    breakdown: {
      basePoints: rawBaseTotal,
      deduplicationAdjustment,
      deduplicatedPoints,
      contextFactor,
      contextPoints,
      contextReason,
      rawAdjustedScore,
      finalScore: score,
      capApplied: rawAdjustedScore > 100,
      rules,
    },
  };
}

export function extractMessageEntities(text: string): ExtractedEntities {
  const raw = String(text || '');
  const urlMatches = raw.match(/\bhttps?:\/\/[^\s<>()"']+/gi) || [];
  const bareDomainMatches =
    raw.match(/\b(?:[a-z0-9-]+\.)+(?:xyz|top|click|tk|ml|ga|cf|gq|zip|mov|work|support|icu|buzz|in|com|org|net|info|co)(?:\/[^\s<>()"']*)?/gi) ||
    [];
  const urls = Array.from(
    new Set(
      [...urlMatches, ...bareDomainMatches]
        .map((u) => u.replace(/[.,;:!?)]+$/, ''))
        .filter((u) => u.length <= 300)
    )
  ).slice(0, 10);

  const phoneMatches =
    raw.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)\d{3,4}[\s.-]?\d{3,4}\b/g) || [];
  const phones = Array.from(
    new Set(
      phoneMatches
        .map((p) => p.trim())
        .filter((p) => p.replace(/\D/g, '').length >= 8 && p.replace(/\D/g, '').length <= 15)
    )
  ).slice(0, 10);

  const emailMatches =
    raw.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g) || [];
  const emails = Array.from(new Set(emailMatches.map((e) => e.toLowerCase()))).slice(0, 10);

  return { urls, phones, emails };
}

interface PatternRule {
  id: string;
  label: string;
  regex: RegExp;
  contribution: number;
  severity: 'warning' | 'danger';
  explanation: string;
  categoryHint?: string;
}

const MESSAGE_RULES: PatternRule[] = [
  {
    id: 'msg-otp-request',
    label: 'Requests OTP, PIN, password, or CVV',
    regex: /\b(share|send|enter|tell|confirm|provide|verify|forward)\b.{0,40}\b(otp|one[- ]time[- ]pass|upi\s*pin|pin|cvv|password|passcode|mpin|6[- ]digit\s+code)\b|\b(otp|upi\s*pin|cvv|password|mpin)\b.{0,25}\b(required|needed|share|expire)/i,
    contribution: 34,
    severity: 'danger',
    explanation:
      'Legitimate banks, payment apps, and government agencies never ask you to share an OTP, PIN, CVV, or password by SMS, call, or chat.',
    categoryHint: 'Credential Theft / Phishing',
  },
  {
    id: 'msg-digital-arrest',
    label: 'Digital arrest or legal threat impersonation',
    regex: /\b(digital\s+arrest|arrest\s+warrant|cbi|ed\s+officer|enforcement\s+directorate|cyber\s+police|narcotics|money\s+laundering|fir\s+(registered|filed)|supreme\s+court|customs\s+seiz|trai\s+disconnect|sim\s+block(?:ed)?\s+in\s+\d)/i,
    contribution: 36,
    severity: 'danger',
    explanation:
      'Threatening online arrest or claiming a courier/SIM case with police, CBI, ED, or customs is a hallmark digital arrest scam tactic.',
    categoryHint: 'Digital Arrest Scam',
  },
  {
    id: 'msg-payment-demand',
    label: 'Demands immediate transfer, deposit, or fee',
    regex: /\b(transfer|deposit|pay|send|refund\s+fee|verification\s+(amount|deposit|fee)|security\s+(deposit|bail)|processing\s+fee|customs\s+fee|penalty\s+amount|release\s+parcel|receive\s+money.{0,20}pin)\b/i,
    contribution: 26,
    severity: 'danger',
    explanation:
      'Unexpected payment requests, "security deposits," or instructions to pay a fee to claim a refund or clear a case are common fraud indicators.',
    categoryHint: 'Financial Fraud',
  },
  {
    id: 'msg-remote-access',
    label: 'Requests screen-sharing or APK download',
    regex: /\b(anydesk|teamviewer|rustdesk|quicksupport|screen\s*shar|\.apk\b|install\s+this\s+app|update\s+apk|download\s+from\s+link)\b/i,
    contribution: 32,
    severity: 'danger',
    explanation:
      'Asking you to install a remote-control tool or an `.apk` file outside official app stores gives attackers direct access to your screen and OTPs.',
    categoryHint: 'Malicious Application Lure',
  },
  {
    id: 'msg-urgency',
    label: 'High-pressure urgency or suspension deadline',
    regex: /\b(urgent|immediately|right\s+now|within\s+\d+\s*(min|minute|hour|hr)|last\s+chance|final\s+notice|account\s+(?:will\s+be\s+)?(block|suspend|deactivat|frozen|closed)|today\s+only|expires?\s+soon|act\s+now)\b/i,
    contribution: 18,
    severity: 'warning',
    explanation:
      'Scammers create artificial time pressure so you act quickly before checking with your bank or family.',
  },
  {
    id: 'msg-impersonation',
    label: 'Bank, utility, courier, or government impersonation cue',
    regex: /\b(kyc\s+(update|pending|expired|verify)|pan\s+card\s+update|aadhaar\s+update|electricity\s+bill\s+disconnect|income\s+tax\s+refund|india\s+post|dhl|fedex|dear\s+(customer|user|account\s+holder)|sbi|hdfc|icici|axis\s+bank|rbi\s+notice)\b/i,
    contribution: 16,
    severity: 'warning',
    explanation:
      'Generic greetings combined with KYC, bank, courier, electricity, or tax claims are frequently used to impersonate trusted organizations.',
    categoryHint: 'Impersonation / Phishing',
  },
  {
    id: 'msg-job-lottery',
    label: 'Unsolicited prize, cashback, or work-from-home lure',
    regex: /\b(congratulations.{0,30}(won|winner|prize|lottery|reward)|daily\s+earn|part[- ]time\s+job.{0,25}(whatsapp|telegram|youtube)|guaranteed\s+(return|profit|income)|cashback\s+link|double\s+your\s+money)\b/i,
    contribution: 20,
    severity: 'warning',
    explanation:
      'Unexpected prizes, cashback links, or easy daily-income tasks on chat apps often lead to advance-fee or investment scams.',
    categoryHint: 'Advance-Fee / Task Scam',
  },
  {
    id: 'msg-secrecy',
    label: 'Isolation or secrecy demand',
    regex: /\b(do\s+not\s+(tell|inform|call|share\s+with)\s+(anyone|family|police|bank)|keep\s+this\s+(confidential|secret)|stay\s+on\s+(the\s+)?(call|video|line))\b/i,
    contribution: 22,
    severity: 'danger',
    explanation:
      'Scammers demand secrecy and forbid contacting family or your bank so nobody interrupts their manipulation.',
    categoryHint: 'Social Engineering / Digital Arrest',
  },
];

const CONTENT_RULES: PatternRule[] = [
  {
    id: 'content-login-claim',
    label: 'Page requests sign-in or credential entry',
    regex: /\b(sign\s*in|log\s*in|verify\s+your\s+account|enter\s+your\s+(password|pin|mpin|otp)|unlock\s+account|confirm\s+identity)\b/i,
    contribution: 14,
    severity: 'warning',
    explanation:
      'The extracted webpage asks visitors to sign in or verify credentials. Only enter passwords after confirming the exact official root domain.',
  },
  {
    id: 'content-financial-request',
    label: 'Page contains payment, card, or banking prompts',
    regex: /\b(card\s+number|cvv|expiry\s+date|upi\s+pin|net\s*banking\s+password|kyc\s+update|wire\s+transfer|security\s+deposit|pay\s+now\s+to\s+(avoid|unlock|release))\b/i,
    contribution: 26,
    severity: 'danger',
    explanation:
      'Requests for card details, CVV, UPI PIN, or urgent deposits inside an unverified page strongly indicate potential financial phishing.',
  },
  {
    id: 'content-urgency',
    label: 'Page displays countdown or suspension threats',
    regex: /\b(suspended|deactivated\s+within|final\s+warning|expires?\s+in\s+\d+|immediate\s+action\s+required|legal\s+action\s+will\s+be\s+taken)\b/i,
    contribution: 16,
    severity: 'warning',
    explanation:
      'Urgent warnings and threats of account loss or legal action on a webpage are commonly used to rush visitors into submitting data.',
  },
  {
    id: 'content-impersonation',
    label: 'Page claims to represent a bank or authority',
    regex: /\b(reserve\s+bank|income\s+tax\s+department|cyber\s+cell|supreme\s+court|enforcement\s+directorate|central\s+bureau|state\s+bank\s+of\s+india|official\s+government\s+portal)\b/i,
    contribution: 14,
    severity: 'warning',
    explanation:
      'If a page claims to be a bank or government portal, verify the root domain ends with the official institution domain (e.g., .gov.in / .nic.in).',
  },
];

const SUSPICIOUS_QUERY_KEYS = [
  'otp',
  'pin',
  'password',
  'pwd',
  'token',
  'verify',
  'redirect',
  'next',
  'url',
  'goto',
  'return',
  'login',
  'session',
  'kyc',
  'card',
  'cvv',
];

export function normalizeUrlCandidate(rawUrl: string): {
  normalized: string;
  valid: boolean;
  blockedScheme: boolean;
} {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return { normalized: '', valid: false, blockedScheme: false };
  if (/^(javascript|data|vbscript|file|blob):/i.test(trimmed)) {
    return { normalized: trimmed, valid: false, blockedScheme: true };
  }
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { normalized: trimmed, valid: false, blockedScheme: true };
    }
    return { normalized: parsed.toString(), valid: true, blockedScheme: false };
  } catch {
    return { normalized: trimmed, valid: false, blockedScheme: false };
  }
}

export function buildUrlIndicators(rawUrl: string): {
  indicators: ThreatEvidenceIndicator[];
  anatomy: UrlAnatomy | null;
  urlChecks: UrlCheckItem[];
  syntaxSignals: UrlSyntaxSignal[];
} {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    return { indicators: [], anatomy: null, urlChecks: [], syntaxSignals: [] };
  }

  const syntax = inspectUrlSyntax(trimmed);
  const anatomy = parseUrlAnatomy(trimmed);
  const urlChecks = buildUrlCheckMatrix(trimmed);
  const indicators: ThreatEvidenceIndicator[] = [];

  for (const sig of syntax.signals) {
    if (sig.severity === 'info') continue;
    const lower = sig.label.toLowerCase();
    let id = `url-${lower.replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`;
    let contribution = 18;

    if (lower.includes('dangerous non-web scheme')) {
      id = 'url-dangerous-scheme';
      contribution = 85;
    } else if (lower.includes('raw ip')) {
      id = 'url-raw-ip';
      contribution = 34;
    } else if (lower.includes('deceptive @')) {
      id = 'url-userinfo-at';
      contribution = 34;
    } else if (lower.includes('punycode')) {
      id = 'url-punycode';
      contribution = 32;
    } else if (lower.includes('typosquat')) {
      id = 'url-typosquat';
      contribution = 28;
    } else if (lower.includes('high-abuse')) {
      id = 'url-suspicious-tld';
      contribution = 22;
    } else if (lower.includes('shortened')) {
      id = 'url-shortener';
      contribution = 22;
    } else if (lower.includes('unencrypted http')) {
      id = 'url-http-scheme';
      contribution = 18;
    } else if (lower.includes('urgency or authority')) {
      id = 'url-lure-keyword';
      contribution = 18;
    } else if (lower.includes('excessive subdomains')) {
      id = 'url-excessive-subdomains';
      contribution = 16;
    } else if (lower.includes('suspicious characters')) {
      id = 'url-suspicious-chars';
      contribution = 15;
    } else if (lower.includes('malformed')) {
      id = 'url-malformed';
      contribution = 24;
    }

    indicators.push({
      id,
      source: 'url',
      label: sig.label,
      explanation: sig.detail,
      contribution,
      severity: sig.severity === 'danger' ? 'danger' : 'warning',
    });
  }

  // Extra Layer 1 path & query parameter inspection
  if (anatomy.valid) {
    const pathLower = anatomy.pathAndQuery.toLowerCase();
    if (/\.(apk|exe|scr|bat|msi|dmg|zip)(\?|$|#)/i.test(pathLower)) {
      indicators.push({
        id: 'url-executable-download',
        source: 'url',
        label: 'Direct installer or archive download in URL',
        explanation:
          'Links pointing directly to `.apk`, `.exe`, or archive files can deliver malware outside trusted app stores.',
        contribution: 34,
        severity: 'danger',
      });
    }

    const matchedKeys = SUSPICIOUS_QUERY_KEYS.filter((k) =>
      new RegExp(`[?&]${k}=`, 'i').test(anatomy.pathAndQuery)
    );
    if (matchedKeys.length > 0) {
      indicators.push({
        id: 'url-suspicious-query',
        source: 'url',
        label: 'Sensitive or redirect query parameters',
        explanation: `Query parameters include sensitive or redirect terms (${matchedKeys.slice(0, 4).join(', ')}), often used in phishing kits or open-redirect chains.`,
        contribution: Math.min(20, 8 + matchedKeys.length * 4),
        severity: 'warning',
      });
    }

    if (
      /\/(login|signin|verify|kyc|update-bank|secure-auth|reset-pin|claim-reward|wallet-connect)/i.test(
        pathLower
      )
    ) {
      indicators.push({
        id: 'url-sensitive-path',
        source: 'url',
        label: 'Credential or verification path segment',
        explanation:
          'The URL path targets a login, KYC, reward, or verification route. Confirm the root domain belongs strictly to the real organization.',
        contribution: 10,
        severity: 'warning',
      });
    }

    if (rawUrl.trim().length > 140) {
      indicators.push({
        id: 'url-excessive-length',
        source: 'url',
        label: 'Unusually long URL string',
        explanation:
          'Very long links are sometimes used to hide the true destination or embed tracking/phishing tokens beyond mobile screen widths.',
        contribution: 8,
        severity: 'warning',
      });
    }
  }

  return {
    indicators,
    anatomy: anatomy.valid ? anatomy : null,
    urlChecks,
    syntaxSignals: syntax.signals,
  };
}

export function analyzeMessageInput(rawMessage: string): {
  indicators: ThreatEvidenceIndicator[];
  entities: ExtractedEntities;
  categoryHint: string;
  financialEmergency: boolean;
  sensitiveDataWarning: boolean;
} {
  const message = String(rawMessage || '').trim();
  const entities = extractMessageEntities(message);
  const indicators: ThreatEvidenceIndicator[] = [];
  let categoryHint = 'General Suspicion';

  for (const rule of MESSAGE_RULES) {
    const match = rule.regex.exec(message);
    if (match) {
      indicators.push({
        id: rule.id,
        source: 'message',
        label: rule.label,
        explanation: rule.explanation,
        contribution: rule.contribution,
        severity: rule.severity,
        matchedSnippet: match[0].slice(0, 80),
      });
      if (rule.categoryHint && categoryHint === 'General Suspicion') {
        categoryHint = rule.categoryHint;
      }
    }
  }

  if (entities.urls.length > 0 && /https?:\/\//i.test(message)) {
    indicators.push({
      id: 'msg-contains-link',
      source: 'message',
      label: `Contains embedded link (${entities.urls.length})`,
      explanation:
        'Unexpected messages asking you to tap a link should be inspected safely without opening the destination.',
      contribution: 6,
      severity: 'warning',
      matchedSnippet: entities.urls[0].slice(0, 80),
    });
  }

  if (entities.emails.length > 0) {
    const freeEmail = entities.emails.find((e) =>
      /@(gmail|yahoo|outlook|hotmail|proton|rediffmail)\./i.test(e)
    );
    if (
      freeEmail &&
      /(bank|police|cbi|customs|court|hr\s+team|refund|kyc|tax|official)/i.test(message)
    ) {
      indicators.push({
        id: 'msg-free-email-authority',
        source: 'message',
        label: 'Personal/free email claiming official authority',
        explanation: `The sender uses a free webmail domain (${freeEmail.split('@')[1]}) alongside banking or official language.`,
        contribution: 20,
        severity: 'danger',
        matchedSnippet: freeEmail,
      });
    }
  }

  const credCheck = detectSensitiveCredentials(message);
  if (credCheck.found) {
    indicators.push({
      id: 'msg-sensitive-credential-present',
      source: 'message',
      label: `Sensitive pattern detected (${credCheck.labels.join(', ')})`,
      explanation:
        'Your pasted text contains values resembling an OTP, PIN, password, or card number. Never share these publicly; CyberShield masks them automatically.',
      contribution: 0,
      severity: 'warning',
    });
  }

  const financialEmergency =
    /\b(debited|deducted|money\s+lost|transferred\s+to|unauthorized\s+transaction|fraud|scammed|upi\s+fraud|charged|bank\s+account\s+hacked|shared\s+(my\s+)?otp|lost\s+(?:rs|inr|₹|\d))\b/i.test(
      message
    );

  return {
    indicators,
    entities,
    categoryHint,
    financialEmergency,
    sensitiveDataWarning: credCheck.found,
  };
}

export function analyzeWebsiteContent(
  inspection: WebsiteInspectionResult
): ThreatEvidenceIndicator[] {
  const indicators: ThreatEvidenceIndicator[] = [];
  const combinedText = `${inspection.title}\n${inspection.textPreview}`;

  for (const rule of CONTENT_RULES) {
    const match = rule.regex.exec(combinedText);
    if (match) {
      indicators.push({
        id: rule.id,
        source: 'content',
        label: rule.label,
        explanation: rule.explanation,
        contribution: rule.contribution,
        severity: rule.severity,
        matchedSnippet: match[0].slice(0, 80),
      });
    }
  }

  if (inspection.passwordInputCount > 0) {
    const isHttp = inspection.finalUrl.startsWith('http://');
    indicators.push({
      id: 'content-password-form',
      source: 'content',
      label: `Contains ${inspection.passwordInputCount} password input field${inspection.passwordInputCount > 1 ? 's' : ''}`,
      explanation: isHttp
        ? 'A password field served over unencrypted HTTP exposes credentials in plain text.'
        : 'Verify the exact registered domain before entering any password into this page.',
      contribution: isHttp ? 32 : 12,
      severity: isHttp ? 'danger' : 'warning',
    });
  }

  const crossOriginForm = inspection.forms.find((f) => f.isCrossOrigin);
  if (crossOriginForm) {
    indicators.push({
      id: 'content-cross-origin-form',
      source: 'content',
      label: 'Form submits data to a different external domain',
      explanation: `A form sends user input to "${crossOriginForm.action}", which does not match the page's own host.`,
      contribution: 26,
      severity: 'danger',
      matchedSnippet: crossOriginForm.action.slice(0, 80),
    });
  }

  const httpForm = inspection.forms.find((f) => f.isInsecureHttp);
  if (httpForm) {
    indicators.push({
      id: 'content-insecure-form',
      source: 'content',
      label: 'Form transmits data over unencrypted HTTP',
      explanation: 'Form submissions sent over plain HTTP can be intercepted or altered.',
      contribution: 20,
      severity: 'danger',
      matchedSnippet: httpForm.action.slice(0, 80),
    });
  }

  if (inspection.redirectChain.length > 1) {
    indicators.push({
      id: 'content-redirect-chain',
      source: 'content',
      label: `Redirected across ${inspection.redirectChain.length} hops`,
      explanation:
        'Multiple redirects can obscure the original landing page destination.',
      contribution: 8,
      severity: 'warning',
    });
  }

  if (inspection.links.some((l) => l.flags.length > 0)) {
    const flagged = inspection.links.find((l) => l.flags.length > 0)!;
    indicators.push({
      id: 'content-suspicious-links',
      source: 'content',
      label: 'Extracted links include suspicious destinations',
      explanation: `At least one outgoing link triggered a static warning (${flagged.flags.join(', ')}).`,
      contribution: 12,
      severity: 'warning',
      matchedSnippet: flagged.destination.slice(0, 80),
    });
  }

  return indicators;
}

export function classifyQrPayload(rawPayload: string): {
  type: 'url' | 'upi' | 'phone' | 'sms' | 'email' | 'wifi' | 'text';
  label: string;
  warning: string;
  extractedUrl: string;
  indicators: ThreatEvidenceIndicator[];
} {
  const value = String(rawPayload || '').trim();
  const indicators: ThreatEvidenceIndicator[] = [];

  if (/^upi:\/\/pay/i.test(value)) {
    indicators.push({
      id: 'qr-upi-payment',
      source: 'qr',
      label: 'UPI payment request encoded in QR code',
      explanation:
        'Scanning a UPI QR code initiates sending money — you NEVER scan a QR code or enter your UPI PIN to receive money or a refund.',
      contribution: 38,
      severity: 'danger',
      matchedSnippet: value.slice(0, 80),
    });
    return {
      type: 'upi',
      label: 'UPI Payment URI',
      warning:
        'Caution: This QR code asks to PAY money via UPI. Never enter your UPI PIN if someone claimed you will receive funds.',
      extractedUrl: '',
      indicators,
    };
  }

  if (/^(javascript|data|vbscript|file):/i.test(value)) {
    indicators.push({
      id: 'qr-dangerous-scheme',
      source: 'qr',
      label: 'Dangerous non-web URI scheme inside QR code',
      explanation: 'QR code contains an unsafe scheme that must not be opened.',
      contribution: 85,
      severity: 'danger',
    });
    return {
      type: 'text',
      label: 'Blocked Unsafe Scheme',
      warning: 'Do not open this QR destination. It uses an unsafe scheme.',
      extractedUrl: '',
      indicators,
    };
  }

  if (/^https?:\/\//i.test(value) || /^(?:www\.)?[a-z0-9-]+\.[a-z]{2,}(?:\/|\?|$)/i.test(value)) {
    const normalized = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    return {
      type: 'url',
      label: 'Website URL',
      warning:
        'Review the decoded destination carefully before opening it on your device. Never type OTPs or passwords after scanning an unexpected QR code.',
      extractedUrl: normalized,
      indicators,
    };
  }

  if (/^tel:/i.test(value)) {
    return {
      type: 'phone',
      label: 'Phone Dial Link',
      warning: 'This QR code tries to dial a phone number. Verify the number belongs to an official organization.',
      extractedUrl: '',
      indicators: [
        {
          id: 'qr-tel-link',
          source: 'qr',
          label: 'QR initiates a phone call',
          explanation: 'Scammers place fake customer-care phone numbers inside QR codes.',
          contribution: 12,
          severity: 'warning',
          matchedSnippet: value.slice(0, 60),
        },
      ],
    };
  }

  if (/^(smsto|sms):/i.test(value)) {
    return {
      type: 'sms',
      label: 'Pre-filled SMS Action',
      warning: 'This QR code prepares an outgoing SMS message. Do not send verification codes or unknown commands.',
      extractedUrl: '',
      indicators: [
        {
          id: 'qr-sms-action',
          source: 'qr',
          label: 'QR prepares an outgoing SMS',
          explanation: 'Pre-filled SMS commands can be abused for unauthorized registrations or spam.',
          contribution: 20,
          severity: 'warning',
          matchedSnippet: value.slice(0, 60),
        },
      ],
    };
  }

  if (/^mailto:/i.test(value)) {
    return {
      type: 'email',
      label: 'Email Address Link',
      warning: 'Verify the recipient email domain before sending any message or document.',
      extractedUrl: '',
      indicators: [],
    };
  }

  if (/^wifi:/i.test(value)) {
    return {
      type: 'wifi',
      label: 'Wi-Fi Network Configuration',
      warning: 'Joining an unknown Wi-Fi network from a public QR code can expose unencrypted traffic.',
      extractedUrl: '',
      indicators: [
        {
          id: 'qr-wifi-join',
          source: 'qr',
          label: 'Auto-join Wi-Fi QR configuration',
          explanation: 'Only join Wi-Fi networks provided directly by a trusted venue or administrator.',
          contribution: 16,
          severity: 'warning',
        },
      ],
    };
  }

  return {
    type: 'text',
    label: 'Plain Text Payload',
    warning: 'No web link detected. Still treat unexpected QR text cautiously if it asks you to call a number or transfer money.',
    extractedUrl: '',
    indicators,
  };
}

export function buildUnifiedThreatReport(params: {
  message?: string;
  url?: string;
  qrPayload?: string;
  websiteInspection?: WebsiteInspectionResult | null;
  permissionInput?: { category: AppCategoryKey; permissions: AppPermissionKey[] };
}): UnifiedThreatReport {
  const allIndicators: ThreatEvidenceIndicator[] = [];
  let entities: ExtractedEntities = { urls: [], phones: [], emails: [] };
  let urlAnatomy: UrlAnatomy | null = null;
  let urlChecks: UrlCheckItem[] = [];
  let urlSyntaxSignals: UrlSyntaxSignal[] = [];
  let category = 'General Suspicion';
  let financialEmergencyDetected = false;
  let sensitiveDataWarning = false;

  if (params.message?.trim()) {
    const msgAnalysis = analyzeMessageInput(params.message);
    allIndicators.push(...msgAnalysis.indicators);
    entities = msgAnalysis.entities;
    category = msgAnalysis.categoryHint;
    financialEmergencyDetected = msgAnalysis.financialEmergency;
    sensitiveDataWarning = msgAnalysis.sensitiveDataWarning;
  }

  const effectiveUrl = (params.url || entities.urls[0] || '').trim();
  if (effectiveUrl) {
    const urlRes = buildUrlIndicators(effectiveUrl);
    allIndicators.push(...urlRes.indicators);
    urlAnatomy = urlRes.anatomy;
    urlChecks = urlRes.urlChecks;
    urlSyntaxSignals = urlRes.syntaxSignals;
    if (category === 'General Suspicion') {
      category = 'URL Inspection';
    }
  }

  if (params.qrPayload?.trim()) {
    const qr = classifyQrPayload(params.qrPayload);
    allIndicators.push(...qr.indicators);
    if (qr.type === 'upi' && category === 'General Suspicion') {
      category = 'QR Payment / Quishing';
      financialEmergencyDetected = true;
    } else if (category === 'General Suspicion') {
      category = 'QR / Quishing Analysis';
    }
  }

  if (params.websiteInspection) {
    const contentIndicators = analyzeWebsiteContent(params.websiteInspection);
    allIndicators.push(...contentIndicators);
  }

  if (params.permissionInput) {
    const permAnalysis = analyzeAppPermissions(
      params.permissionInput.category,
      params.permissionInput.permissions
    );
    for (const ev of permAnalysis.evaluations) {
      if (ev.scoreImpact <= 0) continue;
      allIndicators.push({
        id: `perm-${ev.key}`,
        source: 'permission',
        label: `${ev.label} (${ev.verdict})`,
        explanation: ev.reason,
        contribution: ev.scoreImpact,
        severity: ev.verdict === 'critical' ? 'danger' : 'warning',
      });
    }
    category = 'App Permission Analysis';
  }

  const { indicators, score, breakdown } = deduplicateIndicators(allIndicators);
  const riskLevel = scoreToRiskLevel(score);

  const summary =
    indicators.length === 0
      ? 'No obvious heuristic indicators were triggered by the rules checked. Because attackers use new domains and disguised wording, a low score never confirms something is safe — always verify independently.'
      : riskLevel === 'critical'
      ? `Multiple high-weight threat indicators (${indicators.length}) produced a Critical risk score (${score}/100). Avoid clicking links, installing files, sharing credentials, or transferring money.`
      : riskLevel === 'high'
      ? `Strong warning signs (${indicators.length} indicators, ${score}/100) suggest elevated risk. Do not reply, enter personal data, or proceed without independent verification through official channels.`
      : riskLevel === 'medium'
      ? `Moderate caution signals (${indicators.length} indicators, ${score}/100) were identified. Double-check the sender, root domain, and requested action before continuing.`
      : `Only minor indicators (${indicators.length}, ${score}/100) were observed. Stay cautious and verify unexpected requests using official contact details.`;

  const recommendations: string[] = [];
  if (financialEmergencyDetected || riskLevel === 'critical') {
    recommendations.push(
      'If money was lost or an OTP/PIN was shared, contact your bank fraud desk immediately and dial 1930 (India National Cyber Crime Helpline).'
    );
  }
  recommendations.push(
    'Do not click links, scan unexpected payment QR codes, download `.apk` files, or share OTPs, PINs, or passwords.'
  );
  if (urlAnatomy?.registeredDomain) {
    recommendations.push(
      `Confirm the registered root domain ("${urlAnatomy.registeredDomain}${urlAnatomy.tld}") matches the official website typed manually into your browser.`
    );
  }
  if (category.includes('Digital Arrest')) {
    recommendations.push(
      'Hang up calmly — police, CBI, ED, and courts never conduct "digital arrests" or demand bail/verification deposits over video call.'
    );
  }
  recommendations.push(
    'Preserve screenshots, sender numbers, and plain-text URLs if you plan to report at https://cybercrime.gov.in/.'
  );

  const safeResponses = [
    'Do not reply to unsolicited suspicious messages — replying confirms your number is active.',
    'If the sender claims to be your bank or a courier, close the message and contact the official number printed on your card or official app.',
    'For urgent legal threats, disconnect and consult a trusted family member or your nearest local police station directly.',
  ];

  const limitations = [...ANALYSIS_LIMITATIONS];
  if (params.permissionInput) {
    limitations.push(
      'Permission analysis compares declared permissions against app category only — it is NOT a complete malware, trojan, or runtime behavior scan.'
    );
  }

  return {
    score,
    riskLevel,
    category,
    summary,
    indicators,
    scoreBreakdown: breakdown,
    entities,
    urlAnatomy,
    urlChecks,
    urlSyntaxSignals,
    websiteInspection: params.websiteInspection || null,
    recommendations,
    limitations,
    safeResponses,
    sensitiveDataWarning,
    financialEmergencyDetected,
  };
}

/**
 * Safely maps raw Android permission names from an AndroidManifest.xml text snippet
 * or printable strings extracted from an APK buffer (never installs or executes files).
 */
export function extractPermissionsFromManifestText(text: string): {
  matchedAppKeys: AppPermissionKey[];
  rawPermissions: string[];
} {
  const rawMatches = String(text || '').match(/android\.permission\.[A-Z0-9_]+/g) || [];
  const rawPermissions = Array.from(new Set(rawMatches)).sort().slice(0, 60);

  const keySet = new Set<AppPermissionKey>();
  for (const perm of rawPermissions) {
    if (/CAMERA/.test(perm)) keySet.add('camera');
    if (/RECORD_AUDIO|MICROPHONE/.test(perm)) keySet.add('microphone');
    if (/ACCESS_FINE_LOCATION|ACCESS_COARSE_LOCATION|ACCESS_BACKGROUND_LOCATION/.test(perm)) {
      keySet.add('location');
    }
    if (/READ_CONTACTS|WRITE_CONTACTS|GET_ACCOUNTS/.test(perm)) keySet.add('contacts');
    if (/READ_SMS|RECEIVE_SMS|SEND_SMS|RECEIVE_MMS/.test(perm)) keySet.add('sms');
    if (/BIND_ACCESSIBILITY_SERVICE|ACCESSIBILITY/.test(perm)) keySet.add('accessibility');
    if (/BIND_NOTIFICATION_LISTENER_SERVICE|POST_NOTIFICATIONS/.test(perm)) {
      keySet.add('notifications');
    }
    if (/READ_EXTERNAL_STORAGE|WRITE_EXTERNAL_STORAGE|MANAGE_EXTERNAL_STORAGE|READ_MEDIA_/.test(perm)) {
      keySet.add('storage');
    }
    if (/READ_PHONE_STATE|CALL_PHONE|READ_CALL_LOG|PROCESS_OUTGOING_CALLS|ANSWER_PHONE_CALLS/.test(perm)) {
      keySet.add('phone');
    }
    if (/SYSTEM_ALERT_WINDOW/.test(perm)) {
      keySet.add('overlay');
    }
  }

  return {
    matchedAppKeys: Array.from(keySet),
    rawPermissions,
  };
}
