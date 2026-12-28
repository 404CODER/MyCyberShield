import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  Link2,
  MailWarning,
  MessageSquare,
  PhoneCall,
  QrCode,
  Quote,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  ASSETS,
  FICTIONAL_TESTIMONIALS,
  LEARNING_ARTICLES,
} from '../data/cybershieldData';
import type {
  QuizResultRecord,
  RouteId,
  ScamReportRecord,
  ThreatHistoryRecord,
  UserProfileData,
} from '../types/cybershield';
import { computeLevelFromXp, inspectUrlSyntax, isSafeHttpUrl } from '../utils/security';
import type { ThreatCentreTab } from './AiDetectorPage';
import {
  ProgressBar,
  RiskIndicator,
} from '../components/CyberUI';
import {
  EmergencyContactsAccordion,
  OfficialResourcesSection,
} from '../components/EmergencySupportSections';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { ReadAloudButton, useAccessibility } from '../context/AccessibilityContext';

interface HomePageProps {
  onNavigate: (route: RouteId) => void;
  profile: UserProfileData;
  quizHistory?: QuizResultRecord[];
  threatHistory?: ThreatHistoryRecord[];
  reports?: ScamReportRecord[];
  onPrefillDetector: (message: string, url: string) => void;
  onOpenAnalyserTab?: (tab: ThreatCentreTab) => void;
}

const QUICK_TOOLS: Array<{
  tab: ThreatCentreTab;
  title: string;
  desc: string;
  code: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    tab: 'message',
    title: 'Message / SMS / Email',
    desc: 'Detect urgency, impersonation, OTP demands, and hidden contact details.',
    code: '01',
    icon: MessageSquare,
  },
  {
    tab: 'url',
    title: 'URL Inspector',
    desc: 'Static link anatomy checks plus safe read-only public webpage HTML preview.',
    code: '02',
    icon: Link2,
  },
  {
    tab: 'qr',
    title: 'QR / Quishing Analyser',
    desc: 'Decode QR code images locally in your browser to catch UPI or link traps.',
    code: '03',
    icon: QrCode,
  },
  {
    tab: 'permissions',
    title: 'App Permission Analyser',
    desc: 'Compare requested Android permissions against the stated app purpose.',
    code: '04',
    icon: Smartphone,
  },
];

const CORE_MODULES: Array<{
  route: RouteId;
  code: string;
  title: string;
  subtitle: string;
  desc: string;
  image: string;
  imageAlt: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    route: 'phishing',
    code: 'LAB 01',
    title: 'Phishing & Spoofing Lab',
    subtitle: 'Email, SMS & URL anatomy',
    desc: 'Dissect deceptive sender headers, urgent KYC deadlines, and lookalike domains using side-by-side comparisons and interactive drills.',
    image: ASSETS.phishing,
    imageAlt: 'Cybercrime forensic investigator inspecting suspicious email headers and links on a laptop',
    icon: MailWarning,
  },
  {
    route: 'digital-arrest',
    code: 'LAB 02',
    title: 'Digital Arrest Simulator',
    subtitle: 'High-pressure call scenarios',
    desc: 'Rehearse calm, verified exits from fictional CBI, police, and customs impersonation calls before real fraudsters strike.',
    image: ASSETS.digitalArrest,
    imageAlt: 'Cybercrime helpline and awareness desk with officer and blocked unknown video call warning',
    icon: ShieldAlert,
  },
  {
    route: 'malicious-apps',
    code: 'LAB 03',
    title: 'Malicious App Security',
    subtitle: 'Permissions & sideloading audits',
    desc: 'Recognise fake utility APKs and audit dangerous Accessibility, SMS, and overlay permissions across realistic mobile cases.',
    image: ASSETS.maliciousApp,
    imageAlt: 'Mobile digital forensics lab examining Android smartphones for malicious apps and permissions',
    icon: Smartphone,
  },
];

export function HomePage({
  onNavigate,
  profile,
  quizHistory = [],
  threatHistory = [],
  reports = [],
  onPrefillDetector,
  onOpenAnalyserTab,
}: HomePageProps) {
  const { t } = useAccessibility();
  const [heroInput, setHeroInput] = useState('');
  const [quickUrl, setQuickUrl] = useState('http://meridian-kyc-verify-now.xyz/auth');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const quickCheck = inspectUrlSyntax(quickUrl);
  const levelInfo = computeLevelFromXp(profile.xp);

  const avgQuizScore = useMemo(() => {
    if (quizHistory.length === 0) return null;
    const sum = quizHistory.reduce((acc, q) => acc + (q.percent || 0), 0);
    return Math.round(sum / quizHistory.length);
  }, [quizHistory]);

  const completedModulesCount =
    profile.completedPhishingIds.length +
    profile.completedSimulationIds.length +
    profile.completedAppAuditIds.length +
    profile.completedArticleIds.length;

  const categoryChartData = useMemo(() => {
    if (threatHistory.length > 0) {
      const counts = new Map<string, number>();
      for (const item of threatHistory) {
        const key = (item.threatCategory || 'General').split('/')[0].trim().slice(0, 18);
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      return Array.from(counts.entries())
        .map(([name, count]) => ({ name, count }))
        .slice(0, 6);
    }
    return [
      { name: 'Phishing Lab', count: profile.completedPhishingIds.length },
      { name: 'Digital Arrest', count: profile.completedSimulationIds.length },
      { name: 'App Audits', count: profile.completedAppAuditIds.length },
      { name: 'Articles Read', count: profile.completedArticleIds.length },
      { name: 'Quizzes', count: quizHistory.length },
    ];
  }, [threatHistory, profile, quizHistory.length]);

  const recentActivity = useMemo(() => {
    const toTs = (val: string | number | undefined): number => {
      if (typeof val === 'number' && Number.isFinite(val)) return val;
      if (typeof val === 'string') {
        const parsed = Date.parse(val);
        return Number.isFinite(parsed) ? parsed : 0;
      }
      return 0;
    };
    const items: Array<{ id: string; title: string; detail: string; ts: number }> = [];
    for (const scan of threatHistory.slice(0, 3)) {
      items.push({
        id: `scan-${scan.id || scan.createdAt}`,
        title: `Threat check · ${scan.threatCategory}`,
        detail: `Score ${scan.riskScore}/100 (${scan.riskLevel})`,
        ts: toTs(scan.createdAt),
      });
    }
    for (const q of quizHistory.slice(0, 3)) {
      items.push({
        id: `quiz-${q.id || q.createdAt}`,
        title: `Quiz completed · ${q.category.replace(/_/g, ' ')}`,
        detail: `${q.score}/${q.total} (${q.percent}%)`,
        ts: toTs(q.createdAt),
      });
    }
    for (const r of reports.slice(0, 2)) {
      items.push({
        id: `rep-${r.id || r.referenceCode}`,
        title: `Draft note saved · ${r.referenceCode}`,
        detail: r.title,
        ts: toTs(r.createdAt),
      });
    }
    return items.sort((a, b) => b.ts - a.ts).slice(0, 5);
  }, [threatHistory, quizHistory, reports]);

  const handleOpenTool = (tab: ThreatCentreTab) => {
    if (onOpenAnalyserTab) {
      onOpenAnalyserTab(tab);
    } else {
      onNavigate('ai-detector');
    }
  };

  const handleHeroAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroInput.trim();
    if (!trimmed) {
      handleOpenTool('message');
      return;
    }
    const looksLikeUrl = /^(https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}(\/|\?|$))/i.test(trimmed) && !trimmed.includes(' ');
    if (looksLikeUrl) {
      onPrefillDetector('', trimmed);
      handleOpenTool('url');
    } else {
      onPrefillDetector(trimmed, '');
      handleOpenTool('message');
    }
  };

  const recentArticles = LEARNING_ARTICLES.slice(0, 3);
  const safePortalUrl = isSafeHttpUrl('https://cybercrime.gov.in/')
    ? 'https://cybercrime.gov.in/'
    : '#';

  return (
    <div className="space-y-16 pb-16">
      {/* Editorial Hero */}
      <section className="grid items-center gap-10 pt-2 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
              {t.home.kicker}
            </p>
            <ReadAloudButton
              speechKey="home-hero"
              text={`${t.home.heroTitle}. ${t.home.heroSubtitle}`}
            />
          </div>

          <h1 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[var(--cs-ink)] sm:text-[2.75rem]">
            {t.home.heroTitle}
          </h1>

          <p className="max-w-xl text-[15px] leading-relaxed text-[var(--cs-muted)] sm:text-base">
            {t.home.heroSubtitle}
          </p>

          {/* Prominent Threat Analysis Input */}
          <form onSubmit={handleHeroAnalyze} className="space-y-2.5 pt-1">
            <label htmlFor="hero-threat-input" className="cs-mono-label block text-[var(--cs-muted-subtle)]">
              Instant Threat Screening — Paste URL or suspicious message
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="hero-threat-input"
                type="text"
                value={heroInput}
                onChange={(e) => setHeroInput(e.target.value)}
                placeholder="Paste a suspicious link, SMS, or email snippet..."
                className="cs-input flex-1 px-4 py-3 text-sm font-mono placeholder:font-sans"
              />
              <button
                type="submit"
                className="cs-btn-primary px-5 py-3 text-sm whitespace-nowrap shrink-0"
              >
                Analyze Threat
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--cs-muted)]">
              <button
                type="button"
                onClick={() => handleOpenTool('qr')}
                className="inline-flex items-center gap-1.5 hover:text-[var(--cs-ink)] transition-colors"
              >
                <QrCode className="h-3.5 w-3.5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                Scan QR locally
              </button>
              <button
                type="button"
                onClick={() => handleOpenTool('permissions')}
                className="inline-flex items-center gap-1.5 hover:text-[var(--cs-ink)] transition-colors"
              >
                <Smartphone className="h-3.5 w-3.5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                Check app permissions
              </button>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="inline-flex items-center gap-1.5 hover:text-[var(--cs-ink)] transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                {t.home.checkSafety}
              </button>
            </div>
          </form>
        </div>

        {/* Architectural Editorial Photograph */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-lg border border-[var(--cs-border)] bg-[#171A19]">
            {!heroImgFailed ? (
              <img
                src={ASSETS.hero}
                alt="Cybercrime police investigation and operations centre with officers analysing threat maps and digital forensics"
                referrerPolicy="no-referrer"
                fetchPriority="high"
                decoding="async"
                onError={() => setHeroImgFailed(true)}
                className="aspect-[4/3] w-full object-cover object-center lg:aspect-[16/13]"
              />
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#171A19]">
                <ShieldCheck className="h-14 w-14 text-[#A9C9A3]" aria-hidden="true" />
              </div>
            )}
            <div className="flex items-center justify-between border-t border-[rgba(244,240,232,0.12)] bg-[#171A19] px-4 py-3 text-[#F4F0E8]">
              <span className="cs-mono-label text-[#A9C9A3]">Evidence-Led Verification</span>
              <span className="font-mono text-[11px] tabular-nums text-[#9A9F98]">4 Analysis Engines</span>
            </div>
          </div>
        </div>
      </section>

      {/* Open Hairline-Divided Security Overview Strip */}
      <section
        aria-label="Overall security overview"
        className="grid gap-6 border-y border-[var(--cs-border)] py-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[var(--cs-border)]"
      >
        <div className="space-y-1 lg:pr-7">
          <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Threat Checks Run</p>
          <p className="font-display text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
            {threatHistory.length}
          </p>
          <p className="text-xs text-[var(--cs-muted)]">Redacted analyses recorded</p>
        </div>

        <div className="space-y-1 lg:px-7">
          <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Average Quiz Score</p>
          <p className="font-display text-3xl font-semibold tabular-nums text-[var(--cs-sage-deep)]">
            {avgQuizScore !== null ? `${avgQuizScore}%` : '—'}
          </p>
          <p className="text-xs text-[var(--cs-muted)]">
            {quizHistory.length} assessment{quizHistory.length === 1 ? '' : 's'} completed
          </p>
        </div>

        <div className="space-y-1 lg:px-7">
          <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Activities Completed</p>
          <p className="font-display text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
            {completedModulesCount}
          </p>
          <p className="text-xs text-[var(--cs-muted)]">Labs, simulations &amp; guides</p>
        </div>

        <div className="space-y-1 lg:pl-7">
          <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Awareness Level</p>
          <p className="font-display text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
            Level {levelInfo.level}
          </p>
          <p className="font-mono text-xs tabular-nums text-[var(--cs-bronze-deep)]">
            {profile.xp} XP earned
          </p>
        </div>
      </section>

      {/* Quick Access Analysis Capabilities (Editorial List Grid, not heavy boxes) */}
      <section aria-labelledby="quick-tools-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="cs-mono-label text-[var(--cs-bronze-deep)]">Threat Analysis Centre</p>
            <h2 id="quick-tools-heading" className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)]">
              Four Focused Inspection Tools
            </h2>
          </div>
          <button
            type="button"
            onClick={() => handleOpenTool('message')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--cs-ink)] underline decoration-[var(--cs-border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--cs-ink)] whitespace-nowrap shrink-0"
          >
            Open workspace
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-x-8 gap-y-0 border-t border-[var(--cs-border)] sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.tab}
                type="button"
                onClick={() => handleOpenTool(tool.tab)}
                className="group flex flex-col justify-between gap-4 border-b border-[var(--cs-border)] py-6 text-left transition-colors hover:bg-[var(--cs-surface)]/50 sm:px-3"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Icon className="h-5 w-5 text-[var(--cs-ink)]" aria-hidden="true" />
                    <span className="font-mono text-[11px] tabular-nums text-[var(--cs-muted-subtle)]">
                      {tool.code}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[var(--cs-ink)]">
                    {tool.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--cs-muted)]">
                    {tool.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-sage-deep)] transition-transform group-hover:translate-x-0.5">
                  Launch tool <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Core Threat Modules — Editorial Asymmetric Layout with Photography */}
      <section aria-labelledby="core-modules-heading" className="space-y-6">
        <div className="max-w-2xl space-y-1.5">
          <p className="cs-mono-label text-[var(--cs-bronze-deep)]">Interactive Training Labs</p>
          <h2 id="core-modules-heading" className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)]">
            Practice Recognising Real-World Cyber Threats
          </h2>
          <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
            Structured educational labs covering phishing lures, impersonation call tactics, and malicious mobile app permissions.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {CORE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.route}
                type="button"
                onClick={() => onNavigate(mod.route)}
                className="group flex flex-col overflow-hidden rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--cs-border-strong)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#171A19]">
                  <img
                    src={mod.image}
                    alt={mod.imageAlt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="cs-mono-label text-[var(--cs-bronze-deep)]">{mod.code}</span>
                      <Icon className="h-4 w-4 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-semibold leading-snug text-[var(--cs-ink)]">
                      {mod.title}
                    </h3>
                    <p className="text-[13px] leading-relaxed text-[var(--cs-muted)]">
                      {mod.desc}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--cs-border)] pt-3.5 text-xs">
                    <span className="text-[var(--cs-muted-subtle)]">{mod.subtitle}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--cs-ink)]">
                      Enter lab <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Operational Snapshot: Recent Threat Analyses + Chart */}
      <section className="grid gap-8 border-t border-[var(--cs-border)] pt-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              Recent Threat Analyses
            </h2>
            <button
              type="button"
              onClick={() => handleOpenTool('message')}
              className="text-xs font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
            >
              Run new check
            </button>
          </div>
          {threatHistory.length === 0 ? (
            <div className="rounded-lg bg-[var(--cs-surface)] px-6 py-10 text-center space-y-2">
              <ShieldAlert className="mx-auto h-6 w-6 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--cs-ink)]">No analyses recorded yet</p>
              <p className="mx-auto max-w-xs text-xs leading-relaxed text-[var(--cs-muted)]">
                Inspect a suspicious SMS, URL, or QR code to populate your personal history.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--cs-border)]">
              {threatHistory.slice(0, 5).map((item, idx) => (
                <li
                  key={item.id || idx}
                  className="flex items-center justify-between gap-3 py-3.5 text-xs"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="truncate text-sm font-medium text-[var(--cs-ink)]">
                      {item.threatCategory}
                    </p>
                    <p className="truncate font-mono text-[11px] text-[var(--cs-muted)]">
                      {item.redactedPreview}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono tabular-nums font-medium text-[var(--cs-ink)]">
                      {item.riskScore}/100
                    </span>
                    <RiskIndicator severity={item.riskLevel} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              {threatHistory.length > 0 ? 'Threat Categories' : 'Awareness Activity'}
            </h2>
            <span className="cs-mono-label text-[var(--cs-muted-subtle)]">
              {threatHistory.length > 0 ? 'Saved checks' : 'Live counts'}
            </span>
          </div>
          <div className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] p-4">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(119,124,118,0.18)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#777C76', fontSize: 11, fontFamily: 'Inter, sans-serif' }}
                    axisLine={{ stroke: '#D8D3C7' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#777C76', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(181,138,98,0.08)' }}
                    contentStyle={{
                      backgroundColor: '#171A19',
                      borderColor: 'rgba(244,240,232,0.14)',
                      borderRadius: '0.375rem',
                      fontSize: '12px',
                      color: '#F4F0E8',
                    }}
                  />
                  <Bar dataKey="count" fill="#6F9669" radius={[3, 3, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Activity + Learning Progress */}
      <section className="grid gap-8 border-t border-[var(--cs-border)] pt-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="flex items-center gap-2 border-b border-[var(--cs-border)] pb-3">
            <Activity className="h-4 w-4 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              Recent Activity
            </h2>
          </div>
          {recentActivity.length === 0 ? (
            <p className="py-4 text-sm text-[var(--cs-muted)]">
              Your completed quizzes, threat checks, and private draft notes will appear here chronologically.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--cs-border)] text-xs">
              {recentActivity.map((act) => (
                <li key={act.id} className="flex items-start justify-between gap-3 py-3.5">
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-medium text-[var(--cs-ink)]">{act.title}</p>
                    <p className="truncate text-xs text-[var(--cs-muted)]">{act.detail}</p>
                  </div>
                  {act.ts > 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-[var(--cs-muted-subtle)] shrink-0">
                      {new Date(act.ts).toLocaleDateString()}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              Learning Progress
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="text-xs font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
            >
              My Dashboard &rarr;
            </button>
          </div>
          <div className="space-y-4 pt-1">
            <ProgressBar
              value={profile.completedPhishingIds.length}
              max={6}
              label={`Phishing Lab (${profile.completedPhishingIds.length}/6)`}
              tone="sage"
            />
            <ProgressBar
              value={profile.completedSimulationIds.length}
              max={3}
              label={`Digital Arrest Simulator (${profile.completedSimulationIds.length}/3)`}
              tone="bronze"
            />
            <ProgressBar
              value={profile.completedAppAuditIds.length}
              max={4}
              label={`Malicious App Audits (${profile.completedAppAuditIds.length}/4)`}
              tone="graphite"
            />
            <ProgressBar
              value={profile.completedArticleIds.length}
              max={10}
              label={`Learning Hub Articles (${profile.completedArticleIds.length}/10)`}
              tone="sage"
            />
          </div>
        </div>
      </section>

      {/* Instant Static URL Syntax Preview Band */}
      <section className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-display text-base font-semibold text-[var(--cs-ink)]">
              Quick Static URL Check
            </h2>
            <p className="text-xs text-[var(--cs-muted)]">
              Offline syntax preview — never fetches, resolves, or opens the entered address.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onPrefillDetector('', quickUrl);
              handleOpenTool('url');
            }}
            className="cs-btn-secondary px-3.5 py-2 text-xs whitespace-nowrap shrink-0"
          >
            Inspect in Threat Centre &rarr;
          </button>
        </div>
        <input
          type="text"
          aria-label="Quick URL check input"
          value={quickUrl}
          onChange={(e) => setQuickUrl(e.target.value)}
          className="cs-input w-full px-3.5 py-2.5 font-mono text-xs"
        />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
          <span className="font-mono tabular-nums text-[var(--cs-muted)]">
            Static risk:{' '}
            <strong className="font-semibold text-[var(--cs-ink)]">
              {quickCheck.heuristicScore}/100
            </strong>
          </span>
          {quickCheck.signals.slice(0, 3).map((sig) => (
            <span
              key={sig.label}
              className={
                sig.severity === 'danger'
                  ? 'text-[var(--cs-danger)]'
                  : sig.severity === 'warning'
                  ? 'text-[var(--cs-bronze-deep)]'
                  : 'text-[var(--cs-sage-deep)]'
              }
            >
              &bull; {sig.label}
            </span>
          ))}
        </div>
      </section>

      {/* Emergency Cybercrime Reporting Guidance — Restrained Graphite Band */}
      <section aria-labelledby="emergency-banner-heading">
        <div className="rounded-lg border border-[#2C312E] bg-[#171A19] p-6 text-[#F4F0E8] sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 text-[#D4AD86]">
                <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                <h2 id="emergency-banner-heading" className="cs-mono-label">
                  Emergency Cybercrime Guidance (India)
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-[#E9E6DD]/90">
                Lost money to UPI or card fraud, or shared an OTP? Call{' '}
                <strong className="font-mono text-[#F4F0E8]">1930</strong> immediately, notify your bank fraud desk, and file online at{' '}
                <strong className="text-[#A9C9A3]">cybercrime.gov.in</strong>. Call{' '}
                <strong className="font-mono text-[#F4F0E8]">112</strong> for urgent safety emergencies.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="tel:1930"
                className="inline-flex items-center gap-2 rounded-md bg-[#A9C9A3] px-4 py-2.5 text-xs font-semibold text-[#171A19] transition-colors hover:bg-[#bdd8b8] whitespace-nowrap shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                Call 1930
              </a>
              <button
                type="button"
                onClick={() => onNavigate('reporting')}
                className="inline-flex items-center gap-2 rounded-md border border-[rgba(244,240,232,0.2)] px-4 py-2.5 text-xs font-medium text-[#F4F0E8] transition-colors hover:bg-[rgba(244,240,232,0.08)] whitespace-nowrap shrink-0"
              >
                Incident Response &amp; PDF
              </button>
              <a
                href={safePortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(244,240,232,0.2)] px-4 py-2.5 text-xs font-medium text-[#D4AD86] transition-colors hover:bg-[rgba(244,240,232,0.08)] whitespace-nowrap shrink-0"
              >
                cybercrime.gov.in
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Expandable Government Emergency Contacts */}
      <RevealOnScroll>
        <EmergencyContactsAccordion />
      </RevealOnScroll>

      {/* Official Government Resources */}
      <RevealOnScroll delayMs={60}>
        <OfficialResourcesSection />
      </RevealOnScroll>

      {/* Featured Learning Hub Guides — Open Editorial Columns */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)]">
            Featured Awareness Guides
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('learning-hub')}
            className="text-xs font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
          >
            Browse Learning Hub &rarr;
          </button>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {recentArticles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => onNavigate('learning-hub')}
              className="group flex flex-col justify-between gap-4 border-b border-[var(--cs-border)] pb-5 text-left"
            >
              <div className="space-y-2">
                <span className="cs-mono-label text-[var(--cs-sage-deep)]">{art.category}</span>
                <h3 className="font-display text-base font-semibold leading-snug text-[var(--cs-ink)] group-hover:text-[var(--cs-bronze-deep)] transition-colors">
                  {art.title}
                </h3>
                <p className="text-[13px] leading-relaxed text-[var(--cs-muted)]">
                  {art.summary}
                </p>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[var(--cs-muted-subtle)]">
                <BookOpen className="h-3.5 w-3.5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                <span>{art.readMinutes} min read</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Fictional Demo Learner Notes */}
      <section className="space-y-5 border-t border-[var(--cs-border)] pt-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[var(--cs-ink)]">
            Example Learner Feedback (Fictional Demonstration)
          </h2>
          <span className="cs-mono-label text-[var(--cs-muted-subtle)]">
            Illustrative educational notes
          </span>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {FICTIONAL_TESTIMONIALS.slice(0, 3).map((item) => (
            <div key={item.name} className="space-y-2.5 text-xs">
              <Quote className="h-4 w-4 text-[var(--cs-bronze)]" aria-hidden="true" />
              <p className="leading-relaxed text-[var(--cs-muted)]">&ldquo;{item.quote}&rdquo;</p>
              <p className="font-medium text-[var(--cs-ink)]">
                {item.name}{' '}
                <span className="font-normal text-[var(--cs-muted-subtle)]">· {item.role}</span>
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
