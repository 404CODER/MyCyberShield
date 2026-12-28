import type {
  AppCategoryKey,
  AppPermissionKey,
  PermissionEvaluation,
  QuizCategory,
  QuizQuestion,
  QuizResultRecord,
  QuizTrack,
  SelfAssessmentDomainScore,
  SelfAssessmentEvaluation,
  SelfAssessmentLevel,
  SelfAssessmentQuestion,
  UrlCheckItem,
  UrlSyntaxSignal,
  UserProfileData,
} from '../types/cybershield';

// Blueprint-synced limits
export const LIMITS = {
  DISPLAY_NAME_MAX: 80,
  REPORT_TITLE_MIN: 5,
  REPORT_TITLE_MAX: 120,
  REPORT_DESC_MIN: 15,
  REPORT_DESC_MAX: 1500,
  ADMIN_NOTE_MAX: 500,
  THREAT_TEXT_MAX: 2500,
  THREAT_URL_MAX: 500,
  PREVIEW_MAX: 200,
  SUMMARY_MAX: 600,
} as const;

const SUSPICIOUS_TLDS = [
  '.xyz',
  '.top',
  '.click',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.zip',
  '.mov',
  '.work',
  '.rest',
  '.support',
  '.icu',
  '.buzz',
];

const SHORTENER_HOSTS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'is.gd',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'ow.ly',
  'bit.do',
  'lnkd.in',
  'buff.ly',
];

const SENSITIVE_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'OTP / verification code', regex: /\b(otp|one[- ]time[- ]pass(?:word|code)?|pin|cvv)(?:\s+(?:is|was|code)\b)?\s*[:=-]?\s*\d{3,8}\b/i },
  { label: 'Password credential', regex: /\b(password|passcode|pwd)\s*[:=]\s*\S{4,}/i },
  { label: 'Card-like number', regex: /\b(?:\d[ -]*?){13,16}\b/ },
];

export function detectSensitiveCredentials(text: string): { found: boolean; labels: string[] } {
  const labels: string[] = [];
  for (const rule of SENSITIVE_PATTERNS) {
    if (rule.regex.test(text)) {
      labels.push(rule.label);
    }
  }
  return { found: labels.length > 0, labels };
}

export function redactSensitiveText(input: string, maxLen: number = LIMITS.PREVIEW_MAX): string {
  const cleaned = input
    .replace(/\b(?:\d[ -]*?){13,16}\b/g, '[CARD-REDACTED]')
    .replace(/\b(otp|one[- ]time[- ]pass(?:word|code)?|pin|cvv)((?:\s+(?:is|was|code)\b)?\s*[:=-]?\s*)\d{3,8}\b/gi, '$1$2[REDACTED]')
    .replace(/\b(password|passcode|pwd)(\s*[:=]\s*)\S{4,}/gi, '$1$2[REDACTED]')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'Submission summary';
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 3).trim()}...`;
}

export interface UrlAnatomy {
  valid: boolean;
  protocol: string;
  userinfo: string;
  subdomain: string;
  registeredDomain: string;
  tld: string;
  pathAndQuery: string;
  normalizedHost: string;
}

/**
 * Pure static URL part breakdown. NEVER opens or fetches the URL.
 */
export function parseUrlAnatomy(rawUrl: string): UrlAnatomy {
  const empty: UrlAnatomy = {
    valid: false,
    protocol: '',
    userinfo: '',
    subdomain: '',
    registeredDomain: '',
    tld: '',
    pathAndQuery: '',
    normalizedHost: '',
  };
  const trimmed = rawUrl.trim();
  if (!trimmed || /^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return empty;
  }
  const hasScheme = /^https?:\/\//i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return empty;
  }

  const host = parsed.hostname.toLowerCase();
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  const labels = host.split('.').filter(Boolean);

  let subdomain = '';
  let registeredDomain = host;
  let tld = '';

  if (!isIp && labels.length >= 2) {
    // Handle common two-part public suffixes like .co.uk, .gov.in, .co.in
    const lastTwo = `${labels[labels.length - 2]}.${labels[labels.length - 1]}`;
    const isMultiPartTld = /^(co|gov|org|nic|ac|net)\.[a-z]{2}$/.test(lastTwo) && labels.length >= 3;
    if (isMultiPartTld) {
      tld = `.${lastTwo}`;
      registeredDomain = labels[labels.length - 3];
      subdomain = labels.slice(0, -3).join('.');
    } else {
      tld = `.${labels[labels.length - 1]}`;
      registeredDomain = labels[labels.length - 2];
      subdomain = labels.slice(0, -2).join('.');
    }
  }

  const userinfo = parsed.username
    ? parsed.password
      ? `${parsed.username}:${parsed.password}`
      : parsed.username
    : '';

  return {
    valid: true,
    protocol: hasScheme ? parsed.protocol.replace(':', '').toLowerCase() : 'assumed https',
    userinfo,
    subdomain,
    registeredDomain,
    tld,
    pathAndQuery: `${parsed.pathname}${parsed.search}${parsed.hash}`,
    normalizedHost: host,
  };
}

/**
 * Pure static URL syntax analyzer. NEVER performs network requests or executes URLs.
 */
export function inspectUrlSyntax(rawUrl: string): {
  validSyntax: boolean;
  normalizedHost: string;
  signals: UrlSyntaxSignal[];
  heuristicScore: number;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { validSyntax: false, normalizedHost: '', signals: [], heuristicScore: 0 };
  }

  const signals: UrlSyntaxSignal[] = [];
  let heuristicScore = 0;

  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return {
      validSyntax: false,
      normalizedHost: 'blocked-scheme',
      heuristicScore: 95,
      signals: [
        {
          label: 'Dangerous non-web scheme',
          severity: 'danger',
          detail: 'Links starting with javascript:, data:, or file: can attempt unsafe local or script actions. Never open them.',
        },
      ],
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      validSyntax: false,
      normalizedHost: '',
      heuristicScore: 30,
      signals: [
        {
          label: 'Malformed URL format',
          severity: 'warning',
          detail: 'The submitted text is not a standard web address structure.',
        },
      ],
    };
  }

  const host = parsed.hostname.toLowerCase();

  if (/^http:\/\//i.test(trimmed)) {
    heuristicScore += 20;
    signals.push({
      label: 'Unencrypted HTTP link',
      severity: 'warning',
      detail: 'Uses plain HTTP instead of HTTPS. Legitimate banking and government portals enforce HTTPS.',
    });
  }

  if (parsed.username || parsed.password || trimmed.includes('@')) {
    heuristicScore += 35;
    signals.push({
      label: 'Deceptive @ character in URL',
      severity: 'danger',
      detail: 'Text before "@" can disguise the true destination domain that follows it.',
    });
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    heuristicScore += 35;
    signals.push({
      label: 'Raw IP address host',
      severity: 'danger',
      detail: 'Uses a numeric IP address instead of a verified brand or agency domain name.',
    });
  }

  if (host.includes('xn--') || /[^\x20-\x7E]/.test(trimmed)) {
    heuristicScore += 35;
    signals.push({
      label: 'Punycode / lookalike characters',
      severity: 'danger',
      detail: 'Contains encoded or non-ASCII characters often used to spoof well-known domain names.',
    });
  }

  if (/(%[0-9a-f]{2}|--|_)/i.test(trimmed) || (host.match(/-/g) || []).length >= 3) {
    heuristicScore += 18;
    signals.push({
      label: 'Suspicious characters or excessive hyphens',
      severity: 'warning',
      detail: 'Phishing links frequently hide text with `%` encoding or chain multiple hyphens to mimic official brand names.',
    });
  }

  if (SHORTENER_HOSTS.includes(host)) {
    heuristicScore += 22;
    signals.push({
      label: 'Shortened redirect link',
      severity: 'warning',
      detail: 'Short links hide the true destination website until clicked. Avoid entering credentials after redirects.',
    });
  }

  const matchedTld = SUSPICIOUS_TLDS.find((tld) => host.endsWith(tld));
  if (matchedTld) {
    heuristicScore += 24;
    signals.push({
      label: `High-abuse top-level domain (${matchedTld})`,
      severity: 'warning',
      detail: `Domains ending in ${matchedTld} are frequently registered for temporary phishing campaigns.`,
    });
  }

  const labels = host.split('.');
  if (labels.length >= 4) {
    heuristicScore += 18;
    signals.push({
      label: 'Excessive subdomains',
      severity: 'warning',
      detail: `Uses ${labels.length} domain levels (${host}). Attackers insert trusted brand names into subdomains to mislead readers.`,
    });
  }

  if (/(kyc|verify|urgent|refund|update|login|secure|bank|gov|court|police|customs|parcel)/i.test(host) && !/\.(gov|gov\.in|nic\.in|edu)$/i.test(host)) {
    heuristicScore += 22;
    signals.push({
      label: 'Urgency or authority keywords in domain',
      severity: 'warning',
      detail: 'Contains sensitive lure words inside the host name rather than an official verified domain.',
    });
  }

  if (
    (/\d/.test(host.replace(/\./g, '')) && /(p0st|pay|bank|sbi|hdfc|icici|gov|amaz|appl|goog|micro|netf1|paypa1|g00g|post)/i.test(host)) ||
    /(arnazon|rnicrosoft|paypai|faceb00k|swiftp0st)/i.test(host)
  ) {
    heuristicScore += 26;
    signals.push({
      label: 'Possible brand typosquatting',
      severity: 'danger',
      detail: 'Swaps letters with digits or visually similar letter pairs (e.g., `0` for `o`, `rn` for `m`) to mimic a trusted name.',
    });
  }

  if (signals.length === 0) {
    signals.push({
      label: 'No obvious URL syntax traps found',
      severity: 'info',
      detail: 'Syntax alone cannot guarantee safety. Still verify the sender independently before clicking or sharing data.',
    });
  }

  return {
    validSyntax: true,
    normalizedHost: host,
    signals,
    heuristicScore: Math.min(100, heuristicScore),
  };
}

/**
 * Pure grader for the multi-select "Identify the Phishing" indicator exercise.
 */
export function evaluatePhishingIndicators(
  selected: string[],
  expected: string[]
): {
  hits: string[];
  missed: string[];
  falsePositives: string[];
  exactMatch: boolean;
  scorePercent: number;
  xpEarned: number;
} {
  const selSet = new Set(selected);
  const expSet = new Set(expected);

  const hits = expected.filter((id) => selSet.has(id));
  const missed = expected.filter((id) => !selSet.has(id));
  const falsePositives = selected.filter((id) => !expSet.has(id));
  const exactMatch = missed.length === 0 && falsePositives.length === 0;

  if (expected.length === 0) {
    const scorePercent = falsePositives.length === 0 ? 100 : Math.max(0, 100 - falsePositives.length * 25);
    return { hits, missed, falsePositives, exactMatch, scorePercent, xpEarned: exactMatch ? 60 : 25 };
  }

  const rawRatio = Math.max(0, (hits.length - falsePositives.length * 0.5) / expected.length);
  const scorePercent = Math.round(rawRatio * 100);
  const xpEarned = exactMatch ? 75 : scorePercent >= 60 ? 45 : 20;

  return { hits, missed, falsePositives, exactMatch, scorePercent, xpEarned };
}

export function computeQuizScore(
  correctCount: number,
  totalCount: number,
  difficultyBonus: number = 0
): {
  percent: number;
  xpEarned: number;
  grade: 'Cyber Guardian' | 'Strong Defense' | 'Solid Progress' | 'Needs Review';
} {
  const safeTotal = Math.max(1, totalCount);
  const clampedCorrect = Math.max(0, Math.min(correctCount, safeTotal));
  const percent = Math.round((clampedCorrect / safeTotal) * 100);
  const xpEarned = Math.round(clampedCorrect * 25 + (percent >= 80 ? 40 : 0) + difficultyBonus);
  const grade =
    percent >= 90
      ? 'Cyber Guardian'
      : percent >= 80
      ? 'Strong Defense'
      : percent >= 50
      ? 'Solid Progress'
      : 'Needs Review';
  return { percent, xpEarned, grade };
}

export function buildQuizSession(
  track: QuizTrack,
  allQuestions: QuizQuestion[],
  count: number = 10
): QuizQuestion[] {
  if (track !== 'all') {
    return allQuestions.filter((q) => q.category === track).slice(0, count);
  }
  const byCategory = new Map<QuizCategory, QuizQuestion[]>();
  for (const q of allQuestions) {
    const bucket = byCategory.get(q.category) || [];
    bucket.push(q);
    byCategory.set(q.category, bucket);
  }
  const selected: QuizQuestion[] = [];
  const buckets = Array.from(byCategory.values());
  let round = 0;
  while (selected.length < count && buckets.some((b) => round < b.length)) {
    for (const bucket of buckets) {
      if (selected.length >= count) break;
      if (round < bucket.length) {
        selected.push(bucket[round]);
      }
    }
    round += 1;
  }
  return selected;
}

export function getPersonalizedQuizRecommendations(
  missedByCategory: Partial<Record<QuizCategory, number>>,
  percent: number,
  track: QuizTrack
): Array<{ category: QuizCategory; title: string; tip: string; priority: 'high' | 'medium' | 'low' }> {
  const guidance: Record<QuizCategory, { title: string; tip: string }> = {
    phishing: {
      title: 'Phishing Awareness',
      tip: 'Practice inspecting sender domains after `@`, hover/long-press links before opening, and treat countdown deadlines as red flags.',
    },
    digital_arrest: {
      title: 'Digital Arrest Scams',
      tip: 'Rehearse calmly disconnecting from fake police or customs video calls — no authority conducts arrests or demands deposits online.',
    },
    malicious_apps: {
      title: 'Malicious Applications',
      tip: 'Review app permissions against core purpose, avoid `.apk` files in chat, and keep Accessibility Services strictly restricted.',
    },
    password_security: {
      title: 'Password & Account Security',
      tip: 'Switch to unique long passphrases in a password manager and enable authenticator-app MFA or passkeys on email and banking.',
    },
    payment_safety: {
      title: 'Online Payment Safety',
      tip: 'Never scan a QR code or enter a UPI PIN to receive money, enable instant debit alerts, and lower default card limits.',
    },
    general_awareness: {
      title: 'General Cybersecurity Awareness',
      tip: 'Enable automatic OS/browser updates, maintain offline 3-2-1 backups, and lock unattended devices immediately.',
    },
  };

  const entries = (Object.entries(missedByCategory) as Array<[QuizCategory, number]>)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    const focusCategory: QuizCategory = track === 'all' ? 'general_awareness' : track;
    return [
      {
        category: focusCategory,
        title: `Strong mastery in ${guidance[focusCategory].title}`,
        tip: 'Try Timed Exam Mode or another category track next to keep your cyber defense streak sharp.',
        priority: 'low',
      },
    ];
  }

  return entries.slice(0, 3).map(([category, missedCount]) => ({
    category,
    title: `Review ${guidance[category].title} (${missedCount} missed)`,
    tip: guidance[category].tip,
    priority: missedCount >= 2 || percent < 60 ? 'high' : 'medium',
  }));
}

export function computeLevelFromXp(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const step = 250;
  const level = Math.floor(safeXp / step) + 1;
  const currentLevelXp = safeXp % step;
  const progressPercent = Math.round((currentLevelXp / step) * 100);

  let title = 'Aware Citizen';
  if (level >= 8) title = 'CyberShield Guardian';
  else if (level >= 5) title = 'Threat Analyst';
  else if (level >= 3) title = 'Digital Defender';
  else if (level >= 2) title = 'Scam Spotter';

  return { level, title, currentLevelXp, nextLevelXp: step, progressPercent };
}

export function computeOverallAwarenessScore(metrics: {
  phishingPercent: number;
  digitalArrestPercent: number;
  maliciousAppsPercent: number;
  generalCyberPercent: number;
  averageQuizPercent: number;
}): number {
  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  const weighted =
    clamp(metrics.phishingPercent) * 0.2 +
    clamp(metrics.digitalArrestPercent) * 0.2 +
    clamp(metrics.maliciousAppsPercent) * 0.2 +
    clamp(metrics.generalCyberPercent) * 0.2 +
    clamp(metrics.averageQuizPercent) * 0.2;
  return Math.round(weighted);
}

export function buildWeeklyActivitySeries(
  events: Array<{ createdAt?: string | number; kind: 'quiz' | 'threat' | 'report' }>,
  nowMs: number = Date.now()
): Array<{
  day: string;
  dateKey: string;
  quizzes: number;
  scans: number;
  drafts: number;
  total: number;
}> {
  const DAY_MS = 86400000;
  const weekdayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
  const toKey = (ts: number) => {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const buckets = new Map<
    string,
    { day: string; dateKey: string; quizzes: number; scans: number; drafts: number; total: number }
  >();

  for (let i = 6; i >= 0; i--) {
    const ts = nowMs - i * DAY_MS;
    const key = toKey(ts);
    buckets.set(key, {
      day: weekdayFmt.format(new Date(ts)),
      dateKey: key,
      quizzes: 0,
      scans: 0,
      drafts: 0,
      total: 0,
    });
  }

  for (const ev of events) {
    if (ev.createdAt === undefined || ev.createdAt === null) continue;
    const ts = typeof ev.createdAt === 'number' ? ev.createdAt : Date.parse(ev.createdAt);
    if (Number.isNaN(ts)) continue;
    const bucket = buckets.get(toKey(ts));
    if (!bucket) continue;
    if (ev.kind === 'quiz') bucket.quizzes += 1;
    else if (ev.kind === 'threat') bucket.scans += 1;
    else bucket.drafts += 1;
    bucket.total += 1;
  }

  return Array.from(buckets.values());
}

export function computeUnlockedBadgeIds(
  profile: Pick<
    UserProfileData,
    | 'completedPhishingIds'
    | 'completedSimulationIds'
    | 'completedAppAuditIds'
    | 'completedArticleIds'
    | 'quizzesTaken'
    | 'bestQuizPercent'
    | 'xp'
  >,
  quizHistory: Pick<QuizResultRecord, 'category' | 'percent'>[] = []
): string[] {
  const badges = new Set<string>();
  const scoredHighIn = (cat: QuizCategory) =>
    quizHistory.some((r) => r.category === cat && r.percent >= 70);

  // Requested Cyber Safety Quiz badges
  if (profile.quizzesTaken >= 1) badges.add('cyber_beginner');
  if (profile.completedPhishingIds.length >= 1 || scoredHighIn('phishing')) {
    badges.add('phishing_spotter');
  }
  if (profile.completedSimulationIds.length >= 1 || scoredHighIn('digital_arrest')) {
    badges.add('scam_detective');
  }
  if (profile.completedAppAuditIds.length >= 2 || scoredHighIn('malicious_apps')) {
    badges.add('app_safety_expert');
  }
  if (profile.xp >= 500 || (profile.quizzesTaken >= 3 && profile.bestQuizPercent >= 80)) {
    badges.add('cyber_guardian');
  }

  // Backward-compatible legacy milestone badges
  if (profile.completedPhishingIds.length >= 1) badges.add('phish_spotter');
  if (profile.completedPhishingIds.length >= 3) badges.add('inbox_sentinel');
  if (profile.completedSimulationIds.length >= 1) badges.add('calm_verifier');
  if (profile.completedAppAuditIds.length >= 2) badges.add('permission_auditor');
  if (profile.completedArticleIds.length >= 3) badges.add('knowledge_seeker');
  if (profile.quizzesTaken >= 1) badges.add('quiz_challenger');
  if (profile.bestQuizPercent >= 80) badges.add('cyber_ace');
  if (profile.xp >= 500) badges.add('shield_veteran');

  return Array.from(badges);
}

export function generateReportRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  const year = new Date().getFullYear();
  return `CS-${year}-${suffix}`;
}

export function validateReportInput(input: {
  title: string;
  description: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < LIMITS.REPORT_TITLE_MIN) {
    errors.push(`Title must be at least ${LIMITS.REPORT_TITLE_MIN} characters.`);
  }
  if (title.length > LIMITS.REPORT_TITLE_MAX) {
    errors.push(`Title cannot exceed ${LIMITS.REPORT_TITLE_MAX} characters.`);
  }
  if (description.length < LIMITS.REPORT_DESC_MIN) {
    errors.push(`Description must be at least ${LIMITS.REPORT_DESC_MIN} characters.`);
  }
  if (description.length > LIMITS.REPORT_DESC_MAX) {
    errors.push(`Description cannot exceed ${LIMITS.REPORT_DESC_MAX} characters.`);
  }

  const credCheck = detectSensitiveCredentials(`${title} ${description}`);
  if (credCheck.found) {
    errors.push(
      `Do not include sensitive credentials (${credCheck.labels.join(', ')}). Remove them before submitting.`
    );
  }

  return { valid: errors.length === 0, errors };
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const PERMISSION_LABELS: Record<AppPermissionKey, string> = {
  camera: 'Camera',
  microphone: 'Microphone',
  location: 'Location',
  contacts: 'Contacts',
  sms: 'SMS',
  accessibility: 'Accessibility Services',
  notifications: 'Notification Access',
  storage: 'Storage / Files',
  phone: 'Phone',
  overlay: 'Display Over Other Apps',
};

const CATEGORY_EXPECTED_PERMISSIONS: Record<
  AppCategoryKey,
  Partial<Record<AppPermissionKey, { verdict: 'expected' | 'optional'; reason: string }>>
> = {
  calculator: {
    storage: {
      verdict: 'optional',
      reason: 'Only reasonable if you explicitly export calculation logs to a saved file.',
    },
  },
  flashlight: {
    camera: {
      verdict: 'expected',
      reason: 'Some phones require camera-hardware permission solely to switch on the rear LED flash.',
    },
  },
  navigation: {
    location: {
      verdict: 'expected',
      reason: 'Navigation apps need location access while in use to calculate routes and turn-by-turn directions.',
    },
    microphone: {
      verdict: 'optional',
      reason: 'Optional for hands-free voice destination search; you can deny it and type addresses.',
    },
  },
  messaging: {
    contacts: {
      verdict: 'expected',
      reason: 'Helps display saved names so you know who is messaging you.',
    },
    camera: {
      verdict: 'optional',
      reason: 'Needed only when you take photos or make video calls inside the app.',
    },
    microphone: {
      verdict: 'optional',
      reason: 'Needed only for voice notes and calls; deny if you only send text.',
    },
    storage: {
      verdict: 'optional',
      reason: 'Used when saving or attaching chosen photos and documents.',
    },
    location: {
      verdict: 'optional',
      reason: 'Optional for one-tap location sharing with trusted contacts.',
    },
    phone: {
      verdict: 'optional',
      reason: 'Optional if the app places voice calls or checks call state during chats.',
    },
  },
  photo_editor: {
    storage: {
      verdict: 'expected',
      reason: 'Used to open photos you pick and save edited images back to your device.',
    },
    camera: {
      verdict: 'optional',
      reason: 'Optional only if the app includes a built-in camera capture mode.',
    },
  },
  banking: {
    camera: {
      verdict: 'optional',
      reason: 'Optional for scanning payment QR codes or depositing checks.',
    },
    location: {
      verdict: 'optional',
      reason: 'Sometimes used to locate nearby ATMs or branches while the app is open.',
    },
  },
};

const DEFAULT_RISK_REASONS: Record<
  AppPermissionKey,
  { verdict: 'unnecessary' | 'critical'; scoreImpact: number; reason: string }
> = {
  accessibility: {
    verdict: 'critical',
    scoreImpact: 38,
    reason: 'Accessibility access can read screen text, capture typed passwords, and tap buttons inside other apps. Unrelated apps must never request this.',
  },
  sms: {
    verdict: 'critical',
    scoreImpact: 32,
    reason: 'Reading SMS messages exposes banking one-time codes (OTPs), private alerts, and account recovery texts.',
  },
  notifications: {
    verdict: 'unnecessary',
    scoreImpact: 20,
    reason: 'Broad notification-reading access can reveal incoming OTP previews, private chats, and payment alerts from unrelated apps.',
  },
  contacts: {
    verdict: 'unnecessary',
    scoreImpact: 16,
    reason: 'Contact access reveals your social network and can be abused for spam, phishing campaigns, or harassment.',
  },
  location: {
    verdict: 'unnecessary',
    scoreImpact: 15,
    reason: 'Location tracking exposes home, work, and daily travel patterns without supporting this app’s stated purpose.',
  },
  microphone: {
    verdict: 'unnecessary',
    scoreImpact: 18,
    reason: 'Unexplained microphone access creates a risk of unauthorized background audio recording.',
  },
  camera: {
    verdict: 'unnecessary',
    scoreImpact: 16,
    reason: 'Camera access has no clear link to this app category and may allow unwanted image or video capture.',
  },
  storage: {
    verdict: 'unnecessary',
    scoreImpact: 14,
    reason: 'Broad file and photo access can expose personal IDs, receipts, and saved screenshots.',
  },
  phone: {
    verdict: 'unnecessary',
    scoreImpact: 18,
    reason: 'Phone access can read call logs, device identifiers, or initiate calls without a clear link to this app’s purpose.',
  },
  overlay: {
    verdict: 'critical',
    scoreImpact: 30,
    reason: 'Drawing over other apps can display fake sign-in screens or hide malicious taps above trusted apps.',
  },
};

export function analyzeAppPermissions(
  category: AppCategoryKey,
  selectedPermissions: AppPermissionKey[]
): {
  riskScore: number;
  overallLevel: 'reasonable' | 'review' | 'excessive';
  summary: string;
  evaluations: PermissionEvaluation[];
} {
  const uniquePerms = Array.from(new Set(selectedPermissions));
  const rules = CATEGORY_EXPECTED_PERMISSIONS[category];

  let score = 0;
  const evaluations: PermissionEvaluation[] = uniquePerms.map((key) => {
    const match = rules[key];
    if (match) {
      const impact = match.verdict === 'expected' ? 0 : 4;
      score += impact;
      return {
        key,
        label: PERMISSION_LABELS[key],
        verdict: match.verdict,
        scoreImpact: impact,
        reason: match.reason,
      };
    }

    const fallback = DEFAULT_RISK_REASONS[key];
    // Extra contextual messaging for exact common misuse examples
    let contextualReason = fallback.reason;
    if (category === 'calculator' && key === 'contacts') {
      contextualReason = 'A calculator only performs math. Asking for your contacts has no functional purpose and risks harvesting phone numbers.';
    } else if (category === 'flashlight' && key === 'sms') {
      contextualReason = 'A flashlight only switches on the LED light. Requesting SMS access is a classic spyware sign aimed at stealing banking OTP codes.';
    } else if (category === 'banking' && key === 'accessibility') {
      contextualReason = 'Even legitimate banking apps never ask you to enable Accessibility Services — that permission lets malware hijack your screen.';
    } else if (category === 'banking' && key === 'sms') {
      contextualReason = 'Modern banking apps use secure verification prompts rather than asking for permanent unrestricted SMS reading access.';
    } else if (category === 'banking' && key === 'overlay') {
      contextualReason = 'A banking app has no reason to draw pop-ups over other apps — overlay access is commonly abused to show fake login screens.';
    } else if ((category === 'calculator' || category === 'flashlight') && key === 'overlay') {
      contextualReason = 'Simple utility apps do not need to draw over other apps. Unexplained overlay access can disguise fake prompts or capture taps.';
    } else if ((category === 'calculator' || category === 'flashlight') && key === 'phone') {
      contextualReason = 'A basic utility has no need to view call activity, device identifiers, or place phone calls.';
    }

    score += fallback.scoreImpact;
    return {
      key,
      label: PERMISSION_LABELS[key],
      verdict: fallback.verdict,
      scoreImpact: fallback.scoreImpact,
      reason: contextualReason,
    };
  });

  const riskScore = Math.min(100, score);
  const overallLevel =
    riskScore >= 30 ? 'excessive' : riskScore >= 12 ? 'review' : 'reasonable';

  const summary =
    uniquePerms.length === 0
      ? 'Select one or more permissions above to evaluate how well they match this application category.'
      : overallLevel === 'excessive'
      ? 'Excessive permission risk detected. One or more requested permissions go far beyond this app’s purpose and could expose private data or OTPs.'
      : overallLevel === 'review'
      ? 'Review closely before allowing. Some requested permissions are not essential for this category and should be denied or switched to one-time access.'
      : 'These permissions generally match the selected app’s core purpose. Keep access limited to “while using the app” whenever possible.';

  return { riskScore, overallLevel, summary, evaluations };
}

/**
 * Strips unnecessary personal identifiers (credentials, phone numbers, email local parts,
 * and sensitive query tokens) before sending text to an external AI model while preserving
 * domains and scam phrasing needed for accurate awareness analysis.
 */
export function minimizePersonalDataForAi(raw: string, maxLen: number = LIMITS.THREAT_TEXT_MAX): {
  sanitized: string;
  redacted: boolean;
} {
  let text = String(raw || '');
  let redacted = false;

  const secretCheck = detectSensitiveCredentials(text);
  if (secretCheck.found) {
    text = redactSensitiveText(text, maxLen);
    redacted = true;
  }

  // Mask phone numbers (keep formatting non-identifying)
  const phonePattern = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/g;
  if (phonePattern.test(text)) {
    text = text.replace(phonePattern, '[PHONE_REDACTED]');
    redacted = true;
  }

  // Mask personal part of email addresses while keeping domain for spoofing inspection
  const emailPattern = /\b([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;
  if (emailPattern.test(text)) {
    text = text.replace(emailPattern, '[USER]@$2');
    redacted = true;
  }

  // Mask sensitive URL query parameters (otp, token, code, key, password, email)
  const queryTokenPattern = /([?&](?:otp|token|code|key|pin|password|pass|email|phone)=)[^&#\s]+/gi;
  if (queryTokenPattern.test(text)) {
    text = text.replace(queryTokenPattern, '$1[REDACTED]');
    redacted = true;
  }

  const trimmed = text.trim();
  return {
    sanitized: trimmed.length > maxLen ? `${trimmed.slice(0, maxLen)}…` : trimmed,
    redacted,
  };
}

/**
 * Produces a 6-point static, non-network URL check matrix covering domain structure,
 * misspelled brands, subdomains, shorteners, unusual characters, and impersonation cues.
 */
export function buildUrlCheckMatrix(rawUrl: string): UrlCheckItem[] {
  const clean = rawUrl.trim();
  if (!clean) return [];

  const inspection = inspectUrlSyntax(clean);
  const anatomy = parseUrlAnatomy(clean);
  const labels = inspection.signals.map((s) => s.label.toLowerCase());

  const has = (needle: string) => labels.some((l) => l.includes(needle));
  const blocked = inspection.normalizedHost === 'blocked-scheme';

  return [
    {
      label: 'Domain Structure & Protocol',
      status:
        blocked || has('raw ip') || has('high-abuse') || has('http')
          ? 'danger'
          : !anatomy.valid
          ? 'warning'
          : 'clear',
      detail: blocked
        ? 'Blocked unsafe URI scheme detected.'
        : !anatomy.valid
        ? 'URL could not be parsed cleanly as a standard web address.'
        : `${anatomy.protocol.toUpperCase()} · Root domain: ${anatomy.registeredDomain}${anatomy.tld}`,
    },
    {
      label: 'Misspelled Brand Names',
      status: has('typosquat') || has('lookalike') || has('punycode') ? 'danger' : 'clear',
      detail:
        has('typosquat') || has('lookalike')
          ? 'Contains character substitutions resembling a known brand or service.'
          : has('punycode')
          ? 'Contains encoded international characters often used for lookalike domains.'
          : 'No obvious digit-for-letter brand substitutions detected locally.',
    },
    {
      label: 'Suspicious Subdomains',
      status: has('subdomain') ? 'warning' : 'clear',
      detail: has('subdomain')
        ? `Multiple layered subdomains (${anatomy.subdomain || 'detected'}) can obscure the true destination.`
        : anatomy.subdomain
        ? `Single subdomain (${anatomy.subdomain}) — verify it belongs to the official organization.`
        : 'No layered subdomains present.',
    },
    {
      label: 'URL Shorteners',
      status: has('shortened') || has('shortener') ? 'warning' : 'clear',
      detail:
        has('shortened') || has('shortener')
          ? 'Shortened link hides the real destination domain before you tap.'
          : 'Does not match common link-shortening services.',
    },
    {
      label: 'Unusual Characters',
      status:
        has('@') || has('hyphen') || has('lookalike') || has('non-ascii')
          ? 'danger'
          : clean.includes('%') || clean.includes('_')
          ? 'warning'
          : 'clear',
      detail: has('@')
        ? 'Contains an @ symbol that disguises the real destination host.'
        : has('hyphen')
        ? 'Contains suspicious characters or excessive hyphens commonly used in throwaway phishing domains.'
        : has('lookalike') || has('non-ascii')
        ? 'Contains non-standard characters that may mimic ordinary letters.'
        : 'No deceptive @ or excessive hyphen tricks spotted.',
    },
    {
      label: 'Impersonation Keywords',
      status: has('urgency') || has('authority') || has('impersonation') ? 'warning' : 'clear',
      detail:
        has('urgency') || has('authority') || has('impersonation')
          ? 'Uses high-pressure verification, banking, or government wording inside the web address.'
          : 'Always confirm the root domain matches the official organization independently.',
    },
  ];
}

export const ADMIN_LIMITS = {
  ARTICLE_TITLE_MIN: 5,
  ARTICLE_TITLE_MAX: 140,
  ARTICLE_CATEGORY_MIN: 2,
  ARTICLE_CATEGORY_MAX: 80,
  ARTICLE_READ_MIN: 1,
  ARTICLE_READ_MAX: 60,
  ARTICLE_SUMMARY_MIN: 10,
  ARTICLE_SUMMARY_MAX: 360,
  ARTICLE_BODY_MIN: 20,
  ARTICLE_BODY_MAX: 5000,
  QUIZ_QUESTION_MIN: 10,
  QUIZ_QUESTION_MAX: 300,
  QUIZ_OPTION_MIN: 1,
  QUIZ_OPTION_MAX: 200,
  QUIZ_EXPLANATION_MIN: 10,
  QUIZ_EXPLANATION_MAX: 600,
  CATEGORY_NAME_MIN: 3,
  CATEGORY_NAME_MAX: 80,
  CATEGORY_DESC_MIN: 5,
  CATEGORY_DESC_MAX: 240,
  ANNOUNCEMENT_TITLE_MIN: 4,
  ANNOUNCEMENT_TITLE_MAX: 120,
  ANNOUNCEMENT_MESSAGE_MIN: 10,
  ANNOUNCEMENT_MESSAGE_MAX: 600,
} as const;

const VALID_QUIZ_CATEGORIES: readonly QuizCategory[] = [
  'phishing',
  'digital_arrest',
  'malicious_apps',
  'password_security',
  'payment_safety',
  'general_awareness',
];

export function validateCmsArticleInput(input: {
  title: string;
  category: string;
  level: string;
  readMinutes: number;
  summary: string;
  body: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const title = input.title.trim();
  const category = input.category.trim();
  const summary = input.summary.trim();
  const body = input.body.trim();
  const mins = Number(input.readMinutes);

  if (title.length < ADMIN_LIMITS.ARTICLE_TITLE_MIN || title.length > ADMIN_LIMITS.ARTICLE_TITLE_MAX) {
    errors.push(`Title must be between ${ADMIN_LIMITS.ARTICLE_TITLE_MIN} and ${ADMIN_LIMITS.ARTICLE_TITLE_MAX} characters.`);
  }
  if (category.length < ADMIN_LIMITS.ARTICLE_CATEGORY_MIN || category.length > ADMIN_LIMITS.ARTICLE_CATEGORY_MAX) {
    errors.push(`Category must be between ${ADMIN_LIMITS.ARTICLE_CATEGORY_MIN} and ${ADMIN_LIMITS.ARTICLE_CATEGORY_MAX} characters.`);
  }
  if (!['Beginner', 'Intermediate', 'Advanced'].includes(input.level)) {
    errors.push('Level must be Beginner, Intermediate, or Advanced.');
  }
  if (!Number.isInteger(mins) || mins < ADMIN_LIMITS.ARTICLE_READ_MIN || mins > ADMIN_LIMITS.ARTICLE_READ_MAX) {
    errors.push(`Read time must be a whole number from ${ADMIN_LIMITS.ARTICLE_READ_MIN} to ${ADMIN_LIMITS.ARTICLE_READ_MAX} minutes.`);
  }
  if (summary.length < ADMIN_LIMITS.ARTICLE_SUMMARY_MIN || summary.length > ADMIN_LIMITS.ARTICLE_SUMMARY_MAX) {
    errors.push(`Summary must be between ${ADMIN_LIMITS.ARTICLE_SUMMARY_MIN} and ${ADMIN_LIMITS.ARTICLE_SUMMARY_MAX} characters.`);
  }
  if (body.length < ADMIN_LIMITS.ARTICLE_BODY_MIN || body.length > ADMIN_LIMITS.ARTICLE_BODY_MAX) {
    errors.push(`Article body must be between ${ADMIN_LIMITS.ARTICLE_BODY_MIN} and ${ADMIN_LIMITS.ARTICLE_BODY_MAX} characters.`);
  }
  return { valid: errors.length === 0, errors };
}

export function validateCmsQuizInput(input: {
  category: string;
  difficulty: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const question = input.question.trim();
  const explanation = input.explanation.trim();

  if (!VALID_QUIZ_CATEGORIES.includes(input.category as QuizCategory)) {
    errors.push('Select a valid quiz category.');
  }
  if (!['Beginner', 'Intermediate', 'Advanced'].includes(input.difficulty)) {
    errors.push('Select a valid difficulty level.');
  }
  if (question.length < ADMIN_LIMITS.QUIZ_QUESTION_MIN || question.length > ADMIN_LIMITS.QUIZ_QUESTION_MAX) {
    errors.push(`Question must be between ${ADMIN_LIMITS.QUIZ_QUESTION_MIN} and ${ADMIN_LIMITS.QUIZ_QUESTION_MAX} characters.`);
  }
  if (!Array.isArray(input.options) || input.options.length !== 4) {
    errors.push('Provide exactly 4 answer options.');
  } else {
    input.options.forEach((opt, idx) => {
      const clean = String(opt || '').trim();
      if (clean.length < ADMIN_LIMITS.QUIZ_OPTION_MIN || clean.length > ADMIN_LIMITS.QUIZ_OPTION_MAX) {
        errors.push(`Option ${idx + 1} must be between ${ADMIN_LIMITS.QUIZ_OPTION_MIN} and ${ADMIN_LIMITS.QUIZ_OPTION_MAX} characters.`);
      }
    });
  }
  if (!Number.isInteger(input.correctIndex) || input.correctIndex < 0 || input.correctIndex > 3) {
    errors.push('Select which option (1–4) is the correct answer.');
  }
  if (explanation.length < ADMIN_LIMITS.QUIZ_EXPLANATION_MIN || explanation.length > ADMIN_LIMITS.QUIZ_EXPLANATION_MAX) {
    errors.push(`Explanation must be between ${ADMIN_LIMITS.QUIZ_EXPLANATION_MIN} and ${ADMIN_LIMITS.QUIZ_EXPLANATION_MAX} characters.`);
  }
  return { valid: errors.length === 0, errors };
}

export function validateCmsCategoryInput(input: {
  name: string;
  description: string;
  status: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const name = input.name.trim();
  const description = input.description.trim();

  if (name.length < ADMIN_LIMITS.CATEGORY_NAME_MIN || name.length > ADMIN_LIMITS.CATEGORY_NAME_MAX) {
    errors.push(`Category name must be between ${ADMIN_LIMITS.CATEGORY_NAME_MIN} and ${ADMIN_LIMITS.CATEGORY_NAME_MAX} characters.`);
  }
  if (description.length < ADMIN_LIMITS.CATEGORY_DESC_MIN || description.length > ADMIN_LIMITS.CATEGORY_DESC_MAX) {
    errors.push(`Description must be between ${ADMIN_LIMITS.CATEGORY_DESC_MIN} and ${ADMIN_LIMITS.CATEGORY_DESC_MAX} characters.`);
  }
  if (input.status !== 'active' && input.status !== 'archived') {
    errors.push('Status must be active or archived.');
  }
  return { valid: errors.length === 0, errors };
}

export function validateAnnouncementInput(input: {
  title: string;
  message: string;
  severity: string;
  active: boolean;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const title = input.title.trim();
  const message = input.message.trim();

  if (title.length < ADMIN_LIMITS.ANNOUNCEMENT_TITLE_MIN || title.length > ADMIN_LIMITS.ANNOUNCEMENT_TITLE_MAX) {
    errors.push(`Title must be between ${ADMIN_LIMITS.ANNOUNCEMENT_TITLE_MIN} and ${ADMIN_LIMITS.ANNOUNCEMENT_TITLE_MAX} characters.`);
  }
  if (message.length < ADMIN_LIMITS.ANNOUNCEMENT_MESSAGE_MIN || message.length > ADMIN_LIMITS.ANNOUNCEMENT_MESSAGE_MAX) {
    errors.push(`Message must be between ${ADMIN_LIMITS.ANNOUNCEMENT_MESSAGE_MIN} and ${ADMIN_LIMITS.ANNOUNCEMENT_MESSAGE_MAX} characters.`);
  }
  if (!['info', 'warning', 'urgent'].includes(input.severity)) {
    errors.push('Severity must be info, warning, or urgent.');
  }
  return { valid: errors.length === 0, errors };
}

export interface AdminAnalyticsSummary {
  totalUsers: number;
  engagedUsers: number;
  suspendedUsers: number;
  adminUsersCount: number;
  totalQuizAttempts: number;
  averageQuizPercent: number;
  mostCompletedModule: { key: string; label: string; count: number } | null;
  quizPerformanceByCategory: Array<{ category: string; label: string; attempts: number; avgPercent: number }>;
  moduleCompletionRates: Array<{ key: string; label: string; completed: number; ratePercent: number }>;
  progressDistribution: Array<{ tier: string; count: number }>;
  participationTrend: Array<{ day: string; attempts: number; avgPercent: number }>;
}

const QUIZ_SHORT_LABELS: Record<QuizCategory, string> = {
  phishing: 'Phishing',
  digital_arrest: 'Digital Arrest',
  malicious_apps: 'Malicious Apps',
  password_security: 'Passwords',
  payment_safety: 'Payments',
  general_awareness: 'General',
};

const MODULE_LABELS: Array<{ key: string; label: string }> = [
  { key: 'phishing', label: 'Phishing Lab' },
  { key: 'digital-arrest', label: 'Digital Arrest' },
  { key: 'malicious-apps', label: 'Malicious Apps' },
  { key: 'quiz', label: 'Safety Quiz' },
  { key: 'learning-hub', label: 'Learning Hub' },
];

export function computeAdminAnalytics(
  profiles: UserProfileData[],
  quizResults: QuizResultRecord[],
  nowMs: number = Date.now()
): AdminAnalyticsSummary {
  const totalUsers = profiles.length;
  const suspendedUsers = profiles.filter((p) => p.accountStatus === 'suspended').length;
  const adminUsersCount = profiles.filter((p) => p.role === 'admin').length;
  const engagedUsers = profiles.filter(
    (p) =>
      p.accountStatus !== 'suspended' &&
      ((p.xp || 0) > 0 ||
        (p.quizzesTaken || 0) > 0 ||
        (p.completedArticleIds?.length || 0) > 0 ||
        (p.completedPhishingIds?.length || 0) > 0 ||
        (p.completedSimulationIds?.length || 0) > 0 ||
        (p.completedAppAuditIds?.length || 0) > 0)
  ).length;

  const profileQuizSum = profiles.reduce((sum, p) => sum + (p.quizzesTaken || 0), 0);
  const totalQuizAttempts = quizResults.length > 0 ? quizResults.length : profileQuizSum;

  let averageQuizPercent = 0;
  if (quizResults.length > 0) {
    averageQuizPercent = Math.round(
      quizResults.reduce((sum, r) => sum + (r.percent || 0), 0) / quizResults.length
    );
  } else {
    const activeQuizzers = profiles.filter((p) => (p.quizzesTaken || 0) > 0);
    if (activeQuizzers.length > 0) {
      averageQuizPercent = Math.round(
        activeQuizzers.reduce((sum, p) => sum + (p.bestQuizPercent || 0), 0) / activeQuizzers.length
      );
    }
  }

  const moduleCompletionRates = MODULE_LABELS.map((mod) => {
    const completed = profiles.filter((p) => {
      if (p.completedModules?.includes(mod.key)) return true;
      if (mod.key === 'phishing') return (p.completedPhishingIds?.length || 0) >= 2;
      if (mod.key === 'digital-arrest') return (p.completedSimulationIds?.length || 0) >= 1;
      if (mod.key === 'malicious-apps') return (p.completedAppAuditIds?.length || 0) >= 2;
      if (mod.key === 'quiz') return (p.quizzesTaken || 0) >= 1;
      if (mod.key === 'learning-hub') return (p.completedArticleIds?.length || 0) >= 2;
      return false;
    }).length;
    const ratePercent = totalUsers > 0 ? Math.round((completed / totalUsers) * 100) : 0;
    return { key: mod.key, label: mod.label, completed, ratePercent };
  });

  const topModule = [...moduleCompletionRates]
    .filter((m) => m.completed > 0)
    .sort((a, b) => b.completed - a.completed)[0];

  const quizPerformanceByCategory = VALID_QUIZ_CATEGORIES.map((cat) => {
    const entries = quizResults.filter((r) => r.category === cat);
    const avgPercent =
      entries.length > 0
        ? Math.round(entries.reduce((sum, r) => sum + (r.percent || 0), 0) / entries.length)
        : 0;
    return {
      category: cat,
      label: QUIZ_SHORT_LABELS[cat],
      attempts: entries.length,
      avgPercent,
    };
  });

  const progressDistribution = [
    { tier: 'New (0 XP)', count: profiles.filter((p) => (p.xp || 0) === 0).length },
    {
      tier: 'Starter (1–249)',
      count: profiles.filter((p) => (p.xp || 0) >= 1 && (p.xp || 0) < 250).length,
    },
    {
      tier: 'Defender (250–499)',
      count: profiles.filter((p) => (p.xp || 0) >= 250 && (p.xp || 0) < 500).length,
    },
    {
      tier: 'Guardian (500+)',
      count: profiles.filter((p) => (p.xp || 0) >= 500).length,
    },
  ];

  const DAY_MS = 86400000;
  const weekdayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
  const toKey = (ts: number) => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const trendMap = new Map<string, { day: string; attempts: number; sumPercent: number }>();
  for (let i = 6; i >= 0; i--) {
    const ts = nowMs - i * DAY_MS;
    trendMap.set(toKey(ts), { day: weekdayFmt.format(new Date(ts)), attempts: 0, sumPercent: 0 });
  }
  for (const r of quizResults) {
    if (r.createdAt === undefined || r.createdAt === null) continue;
    const ts = typeof r.createdAt === 'number' ? r.createdAt : Date.parse(r.createdAt);
    if (Number.isNaN(ts)) continue;
    const bucket = trendMap.get(toKey(ts));
    if (!bucket) continue;
    bucket.attempts += 1;
    bucket.sumPercent += r.percent || 0;
  }
  const participationTrend = Array.from(trendMap.values()).map((b) => ({
    day: b.day,
    attempts: b.attempts,
    avgPercent: b.attempts > 0 ? Math.round(b.sumPercent / b.attempts) : 0,
  }));

  return {
    totalUsers,
    engagedUsers,
    suspendedUsers,
    adminUsersCount,
    totalQuizAttempts,
    averageQuizPercent,
    mostCompletedModule: topModule
      ? { key: topModule.key, label: topModule.label, count: topModule.completed }
      : null,
    quizPerformanceByCategory,
    moduleCompletionRates,
    progressDistribution,
    participationTrend,
  };
}

export const CYBERBOT_LIMITS = {
  MESSAGE_MAX: 1500,
  HISTORY_MAX_TURNS: 12,
} as const;

const FINANCIAL_EMERGENCY_PATTERN =
  /\b(lost money|money (?:was )?(?:deducted|stolen|gone|taken|debited)|unauthorized (?:debit|transaction|transfer|payment|charge)|scammed|sent money|transferred money|paid (?:the )?(?:scammer|fraudster)|shared (?:my )?(?:otp|pin|password|cvv|upi)|account (?:was )?(?:hacked|drained|emptied)|fraud(?:ulent)? transaction|financial fraud|upi fraud|debited from my account)\b/i;

export function detectFinancialEmergency(text: string): boolean {
  return FINANCIAL_EMERGENCY_PATTERN.test(String(text || ''));
}

export function validateCyberBotInput(raw: string): {
  valid: boolean;
  error?: string;
  cleaned: string;
} {
  const cleaned = String(raw || '').trim();
  if (!cleaned) {
    return { valid: false, error: 'Please type a question before sending.', cleaned: '' };
  }
  if (cleaned.length > CYBERBOT_LIMITS.MESSAGE_MAX) {
    return {
      valid: false,
      error: `Please keep your message under ${CYBERBOT_LIMITS.MESSAGE_MAX} characters.`,
      cleaned: cleaned.slice(0, CYBERBOT_LIMITS.MESSAGE_MAX),
    };
  }
  return { valid: true, cleaned };
}

export function validateEmailAddress(email: string): boolean {
  const clean = String(email || '').trim();
  if (clean.length < 5 || clean.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  score: number;
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
  };
} {
  const pw = String(password || '');
  const checks = {
    minLength: pw.length >= 8,
    hasUpper: /[A-Z]/.test(pw),
    hasLower: /[a-z]/.test(pw),
    hasNumber: /\d/.test(pw),
  };
  const score =
    (checks.minLength ? 1 : 0) +
    (checks.hasUpper ? 1 : 0) +
    (checks.hasLower ? 1 : 0) +
    (checks.hasNumber ? 1 : 0);
  const label: 'Weak' | 'Fair' | 'Good' | 'Strong' =
    score >= 4 ? 'Strong' : score === 3 ? 'Good' : score === 2 ? 'Fair' : 'Weak';
  return { valid: score === 4, score, label, checks };
}

export function validateRegistrationInput(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const fullName = String(input.fullName || '').trim();
  if (fullName.length < 2 || fullName.length > LIMITS.DISPLAY_NAME_MAX) {
    errors.push(`Full name must be between 2 and ${LIMITS.DISPLAY_NAME_MAX} characters.`);
  }
  if (!validateEmailAddress(input.email)) {
    errors.push('Please enter a valid email address.');
  }
  const strength = validatePasswordStrength(input.password);
  if (!strength.valid) {
    errors.push(
      'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
    );
  }
  if (input.password !== input.confirmPassword) {
    errors.push('Password and confirm password do not match.');
  }
  return { valid: errors.length === 0, errors };
}

export function classifySelfAssessmentLevel(percent: number): SelfAssessmentLevel {
  if (percent >= 80) return 'Strong Cyber Awareness';
  if (percent >= 50) return 'Moderate Protection';
  return 'Needs Improvement';
}

export function computeSelfAssessmentResult(
  answers: Record<string, boolean>,
  questions: SelfAssessmentQuestion[]
): SelfAssessmentEvaluation {
  const total = Math.max(1, questions.length);
  const strongHabits: SelfAssessmentQuestion[] = [];
  const weakHabits: SelfAssessmentQuestion[] = [];
  const domainMap = new Map<string, { yesCount: number; totalCount: number }>();

  for (const q of questions) {
    const bucket = domainMap.get(q.domain) || { yesCount: 0, totalCount: 0 };
    bucket.totalCount += 1;
    if (answers[q.id] === true) {
      strongHabits.push(q);
      bucket.yesCount += 1;
    } else {
      weakHabits.push(q);
    }
    domainMap.set(q.domain, bucket);
  }

  // Sort weak habits with high-priority security gaps first
  weakHabits.sort((a, b) => (a.priority === b.priority ? 0 : a.priority === 'high' ? -1 : 1));

  const score = strongHabits.length;
  const percent = Math.round((score / total) * 100);
  const level = classifySelfAssessmentLevel(percent);

  const domainBreakdown: SelfAssessmentDomainScore[] = Array.from(domainMap.entries()).map(
    ([domain, stats]) => ({
      domain,
      yesCount: stats.yesCount,
      totalCount: stats.totalCount,
      percent: Math.round((stats.yesCount / Math.max(1, stats.totalCount)) * 100),
    })
  );

  return {
    score,
    total: questions.length,
    percent,
    level,
    weakHabits,
    strongHabits,
    domainBreakdown,
  };
}

export function formatSelfAssessmentReportText(
  evaluation: SelfAssessmentEvaluation,
  generatedAt: Date = new Date()
): string {
  const dateLabel = generatedAt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const lines: string[] = [
    'CYBERSHIELD — PERSONAL CYBER SAFETY SELF-ASSESSMENT REPORT',
    '===========================================================',
    `Date: ${dateLabel}`,
    `Overall Score: ${evaluation.score} / ${evaluation.total} (${evaluation.percent}%)`,
    `Performance Level: ${evaluation.level}`,
    '',
    'HABIT AREA BREAKDOWN',
    '--------------------',
    ...evaluation.domainBreakdown.map(
      (d) => `- ${d.domain}: ${d.yesCount}/${d.totalCount} (${d.percent}%)`
    ),
    '',
  ];

  if (evaluation.weakHabits.length > 0) {
    lines.push('WEAK SECURITY PRACTICES & PERSONALIZED RECOMMENDATIONS');
    lines.push('------------------------------------------------------');
    evaluation.weakHabits.forEach((item, idx) => {
      lines.push(
        `${idx + 1}. [${item.priority.toUpperCase()} PRIORITY] ${item.question}`,
        `   Area: ${item.domain}`,
        `   Risk: ${item.whyItMatters}`,
        `   Action: ${item.recommendation}`,
        ''
      );
    });
  } else {
    lines.push('PERSONALIZED RECOMMENDATIONS');
    lines.push('----------------------------');
    lines.push(
      'You answered Yes to every habit in this self-assessment. Continue reviewing app permissions monthly, updating devices automatically, and staying cautious about urgent unknown calls and links.',
      ''
    );
  }

  if (evaluation.strongHabits.length > 0) {
    lines.push('STRONG HABITS TO MAINTAIN');
    lines.push('-------------------------');
    evaluation.strongHabits.forEach((item) => {
      lines.push(`- [YES] ${item.question}`);
    });
    lines.push('');
  }

  lines.push(
    'EMERGENCY ASSISTANCE (INDIA)',
    '----------------------------',
    'If you experience online financial fraud, call 1930 immediately and report through https://cybercrime.gov.in/.',
    'Never share OTPs, ATM PINs, CVVs, or passwords with anyone.',
    '',
    'Note: This educational report was generated locally in your browser from your self-reported answers.'
  );

  return lines.join('\n');
}
