import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Flame,
  Lock,
  LogIn,
  LogOut,
  MailWarning,
  PhoneOff,
  Save,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
} from 'lucide-react';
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
  BADGE_DEFINITIONS,
  LEARNING_ARTICLES,
  MALICIOUS_APP_CASES,
  PHISHING_EXERCISES,
} from '../data/cybershieldData';
import type {
  QuizResultRecord,
  RouteId,
  ScamReportRecord,
  ThreatHistoryRecord,
  UserProfileData,
} from '../types/cybershield';
import {
  LIMITS,
  buildWeeklyActivitySeries,
  computeLevelFromXp,
  computeOverallAwarenessScore,
  computeUnlockedBadgeIds,
} from '../utils/security';
import {
  GlassCard,
  ProgressBar,
  RiskIndicator,
} from '../components/CyberUI';
import {
  EmergencyContactsAccordion,
  OfficialResourcesSection,
  QuickIncidentResponse,
  SafetyTipOfTheDay,
} from '../components/EmergencySupportSections';

interface MyDashboardPageProps {
  authReady: boolean;
  profile: UserProfileData;
  isSignedIn: boolean;
  userEmail: string | null;
  userPhotoUrl: string | null;
  quizHistory: QuizResultRecord[];
  threatHistory: ThreatHistoryRecord[];
  reports: ScamReportRecord[];
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdateDisplayName: (name: string) => void;
  onNavigate: (route: RouteId) => void;
}

const PERSONAL_CHECKLIST_ITEMS = [
  {
    id: 'email_2fa',
    label: 'Turn on Two-Step Verification on primary email',
    hint: 'Protects password resets across all linked banking and social apps.',
  },
  {
    id: 'whatsapp_pin',
    label: 'Enable WhatsApp Two-Step Verification PIN',
    hint: 'Stops account takeover even if an SMS code is leaked.',
  },
  {
    id: 'review_permissions',
    label: 'Audit phone SMS, Contacts, and Accessibility permissions',
    hint: 'Remove unnecessary access from utility or unfamiliar apps.',
  },
  {
    id: 'save_1930',
    label: 'Save 1930 helpline and bookmark cybercrime.gov.in',
    hint: 'Keep official Indian fraud reporting contacts ready before an emergency.',
  },
  {
    id: 'unique_passwords',
    label: 'Use unique passphrases for email and banking logins',
    hint: 'Never reuse one short password across multiple websites.',
  },
  {
    id: 'auto_updates',
    label: 'Enable automatic phone OS and browser security updates',
    hint: 'Closes known vulnerabilities quietly without technical steps.',
  },
] as const;

function formatShortDate(value?: string | number): string {
  if (!value) return 'Recently';
  const ts = typeof value === 'number' ? value : Date.parse(value);
  if (Number.isNaN(ts)) return 'Recently';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(ts));
}

function getInitials(name: string): string {
  const parts = (name || 'CS')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatQuizCategory(category: string): string {
  if (category === 'all') return 'Mixed Challenge';
  return category
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function AwarenessScoreRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  const [offset, setOffset] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return targetOffset;
    }
    return circumference;
  });

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setOffset(targetOffset);
      return;
    }
    const raf = requestAnimationFrame(() => setOffset(targetOffset));
    return () => cancelAnimationFrame(raf);
  }, [targetOffset]);

  const strokeColor =
    clamped >= 80
      ? '#6F9669'
      : clamped >= 50
      ? '#A9C9A3'
      : clamped >= 25
      ? '#B58A62'
      : '#777C76';

  const statusLabel =
    clamped >= 80
      ? 'Strong Defense'
      : clamped >= 50
      ? 'Growing Readiness'
      : clamped >= 20
      ? 'Getting Started'
      : 'Just Beginning';

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
        <svg
          className="h-28 w-28 -rotate-90"
          viewBox="0 0 112 112"
          role="img"
          aria-label={`Overall awareness score ${clamped} out of 100`}
        >
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke="var(--cs-surface)"
            strokeWidth="8"
          />
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-semibold tabular-nums text-[var(--cs-ink)]">
            {clamped}
          </span>
          <span className="font-mono text-[10px] text-[var(--cs-muted-subtle)]">/ 100</span>
        </div>
      </div>

      <div className="space-y-1">
        <p className="cs-mono-label text-[var(--cs-muted-subtle)]">Awareness Score</p>
        <p className="font-display text-base font-semibold text-[var(--cs-ink)]">{statusLabel}</p>
        <p className="max-w-[190px] text-xs leading-relaxed text-[var(--cs-muted)]">
          Calculated from your 4 progress areas and average quiz score.
        </p>
      </div>
    </div>
  );
}

export function MyDashboardPage({
  authReady,
  profile,
  isSignedIn,
  userEmail,
  userPhotoUrl,
  quizHistory,
  threatHistory,
  reports,
  onSignIn,
  onSignOut,
  onUpdateDisplayName,
  onNavigate,
}: MyDashboardPageProps) {
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  const checklistStorageKey = `cybershield_safety_checklist_${profile.uid}`;
  const [safetyChecklist, setSafetyChecklist] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setNameDraft(profile.displayName);
  }, [profile.displayName]);

  useEffect(() => {
    setPhotoFailed(false);
  }, [userPhotoUrl]);

  useEffect(() => {
    if (!isSignedIn) {
      setSafetyChecklist({});
      return;
    }
    try {
      const raw = localStorage.getItem(checklistStorageKey);
      setSafetyChecklist(raw ? (JSON.parse(raw) as Record<string, boolean>) : {});
    } catch {
      setSafetyChecklist({});
    }
  }, [checklistStorageKey, isSignedIn]);

  const toggleSafetyItem = (id: string) => {
    setSafetyChecklist((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(checklistStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const levelInfo = computeLevelFromXp(profile.xp);

  const averageQuizScore = useMemo(() => {
    if (quizHistory.length > 0) {
      const sum = quizHistory.reduce((acc, q) => acc + Number(q.percent || 0), 0);
      return Math.round(sum / quizHistory.length);
    }
    return profile.quizzesTaken > 0 ? profile.bestQuizPercent : 0;
  }, [profile.bestQuizPercent, profile.quizzesTaken, quizHistory]);

  const unlockedBadgeIds = useMemo(() => {
    const computed = computeUnlockedBadgeIds(profile, quizHistory);
    return new Set([...(profile.earnedBadges || []), ...computed]);
  }, [profile, quizHistory]);

  const phishingPct = Math.round(
    Math.min(100, (profile.completedPhishingIds.length / Math.max(1, PHISHING_EXERCISES.length)) * 100)
  );
  const digitalArrestPct = profile.completedSimulationIds.length > 0 ? 100 : 0;
  const maliciousAppsPct = Math.round(
    Math.min(100, (profile.completedAppAuditIds.length / Math.max(1, MALICIOUS_APP_CASES.length)) * 100)
  );
  const generalCyberPct = Math.round(
    Math.min(100, (profile.completedArticleIds.length / Math.max(1, LEARNING_ARTICLES.length)) * 100)
  );

  const overallScore = computeOverallAwarenessScore({
    phishingPercent: phishingPct,
    digitalArrestPercent: digitalArrestPct,
    maliciousAppsPercent: maliciousAppsPct,
    generalCyberPercent: generalCyberPct,
    averageQuizPercent: averageQuizScore,
  });

  const pillarTracks: Array<{
    id: string;
    label: string;
    percent: number;
    detail: string;
    tone: 'sage' | 'bronze' | 'graphite';
    route: RouteId;
    ctaLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'phishing',
      label: 'Phishing Awareness',
      percent: phishingPct,
      detail: `${profile.completedPhishingIds.length} of ${PHISHING_EXERCISES.length} drills completed`,
      tone: 'sage',
      route: 'phishing',
      ctaLabel: 'Open Phishing Lab',
      icon: MailWarning,
    },
    {
      id: 'digital-arrest',
      label: 'Digital Arrest Scam Awareness',
      percent: digitalArrestPct,
      detail:
        profile.completedSimulationIds.length > 0
          ? `${profile.completedSimulationIds.length} call simulation completed`
          : 'Complete the interactive call simulation',
      tone: 'bronze',
      route: 'digital-arrest',
      ctaLabel: 'Try Call Simulation',
      icon: PhoneOff,
    },
    {
      id: 'malicious-apps',
      label: 'Malicious Application Awareness',
      percent: maliciousAppsPct,
      detail: `${profile.completedAppAuditIds.length} of ${MALICIOUS_APP_CASES.length} app audits completed`,
      tone: 'graphite',
      route: 'malicious-apps',
      ctaLabel: 'Open App Lab',
      icon: Smartphone,
    },
    {
      id: 'general-cyber',
      label: 'General Cybersecurity',
      percent: generalCyberPct,
      detail: `${profile.completedArticleIds.length} of ${LEARNING_ARTICLES.length} learning guides completed`,
      tone: 'sage',
      route: 'learning-hub',
      ctaLabel: 'Open Learning Hub',
      icon: BookOpen,
    },
  ];

  const completedModulesCount = pillarTracks.filter((t) => t.percent >= 50).length;

  const recommendedTracks = useMemo(() => {
    const sorted = [...pillarTracks].sort((a, b) => a.percent - b.percent);
    return sorted.slice(0, 3);
  }, [phishingPct, digitalArrestPct, maliciousAppsPct, generalCyberPct, profile]);

  const weeklyActivityData = useMemo(() => {
    const events: Array<{ createdAt?: string | number; kind: 'quiz' | 'threat' | 'report' }> = [
      ...quizHistory.map((q) => ({ createdAt: q.createdAt, kind: 'quiz' as const })),
      ...threatHistory.map((t) => ({ createdAt: t.createdAt, kind: 'threat' as const })),
      ...reports.map((r) => ({ createdAt: r.createdAt, kind: 'report' as const })),
    ];
    return buildWeeklyActivitySeries(events);
  }, [quizHistory, reports, threatHistory]);

  const totalWeeklyEvents = weeklyActivityData.reduce((acc, d) => acc + d.total, 0);

  const recentActivities = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      meta: string;
      timestamp: number;
      route: RouteId;
      icon: 'quiz' | 'threat' | 'report';
    }> = [];

    for (const q of quizHistory) {
      const ts = typeof q.createdAt === 'number' ? q.createdAt : Date.parse(String(q.createdAt || '')) || 0;
      items.push({
        id: `q-${q.id || ts}-${q.category}`,
        title: `Completed ${formatQuizCategory(q.category)} Quiz`,
        meta: `${q.score}/${q.total} correct (${q.percent}%) · +${q.xpEarned} XP`,
        timestamp: ts,
        route: 'quiz',
        icon: 'quiz',
      });
    }

    for (const t of threatHistory) {
      const ts = typeof t.createdAt === 'number' ? t.createdAt : Date.parse(String(t.createdAt || '')) || 0;
      items.push({
        id: `t-${t.id || ts}`,
        title: `Threat check: ${t.threatCategory}`,
        meta: `${t.riskLevel.toUpperCase()} advisory · ${t.riskScore}/100`,
        timestamp: ts,
        route: 'ai-detector',
        icon: 'threat',
      });
    }

    for (const r of reports) {
      const ts = typeof r.createdAt === 'number' ? r.createdAt : Date.parse(String(r.createdAt || '')) || 0;
      items.push({
        id: `r-${r.id || r.referenceCode}`,
        title: `Saved personal draft: ${r.title}`,
        meta: r.referenceCode,
        timestamp: ts,
        route: 'reporting',
        icon: 'report',
      });
    }

    return items.sort((a, b) => b.timestamp - a.timestamp).slice(0, 6);
  }, [quizHistory, reports, threatHistory]);

  const checklistDoneCount = PERSONAL_CHECKLIST_ITEMS.filter(
    (item) => safetyChecklist[item.id]
  ).length;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim().slice(0, LIMITS.DISPLAY_NAME_MAX);
    if (!cleaned) return;
    onUpdateDisplayName(cleaned);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  if (!authReady) {
    return (
      <div className="space-y-6 pb-16">
        <div className="h-32 animate-pulse rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
          ))}
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="space-y-8 pb-16">
        <div className="mx-auto max-w-3xl pt-4">
          <GlassCard className="p-8 sm:p-10 text-center space-y-6">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)]">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>

            <div className="mx-auto max-w-lg space-y-2.5">
              <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
                Private Account Dashboard
              </p>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
                Sign in to view your CyberShield dashboard
              </h1>
              <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
                Your awareness score, quiz history, learning streak, earned badges, and weekly progress are strictly private to your account. Sign in to load your personal records securely.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onSignIn}
                className="cs-btn-primary min-h-11 px-6 py-3 text-sm whitespace-nowrap shrink-0"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign In with Google
              </button>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="cs-btn-secondary min-h-11 px-5 py-3 text-sm whitespace-nowrap shrink-0"
              >
                Sign In with Email
              </button>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="cs-btn-secondary min-h-11 px-5 py-3 text-sm whitespace-nowrap shrink-0"
              >
                Explore Safety Quiz
              </button>
            </div>

            <div className="grid gap-6 border-t border-[var(--cs-border)] pt-6 text-left text-xs text-[var(--cs-muted)] sm:grid-cols-3">
              <div className="space-y-1">
                <p className="font-semibold text-[var(--cs-ink)]">Private by default</p>
                <p className="leading-relaxed">
                  Only your own signed-in profile, quiz results, and saved checks are ever loaded.
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-[var(--cs-ink)]">Cross-device sync</p>
                <p className="leading-relaxed">
                  Pick up where you left off across phone and desktop with cloud persistence.
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-[var(--cs-ink)]">Public learning stays open</p>
                <p className="leading-relaxed">
                  Browse the{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('learning-hub')}
                    className="text-[var(--cs-bronze-deep)] underline underline-offset-2 hover:text-[var(--cs-ink)]"
                  >
                    Learning Hub
                  </button>{' '}
                  or{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('reporting')}
                    className="text-[var(--cs-bronze-deep)] underline underline-offset-2 hover:text-[var(--cs-ink)]"
                  >
                    1930 Help Guide
                  </button>{' '}
                  without signing in.
                </p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Public Emergency Guidance, Tip of the Day & Official Resources */}
        <SafetyTipOfTheDay />
        <QuickIncidentResponse onNavigate={onNavigate} />
        <EmergencyContactsAccordion />
        <OfficialResourcesSection />
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-16">
      {/* Account Summary Header */}
      <GlassCard className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center min-w-0">
            {userPhotoUrl && !photoFailed ? (
              <img
                src={userPhotoUrl}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="h-16 w-16 shrink-0 rounded-lg border border-[var(--cs-border)] object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-[var(--cs-border)] bg-[#171A19] font-display text-lg font-semibold text-[#F4F0E8]">
                {getInitials(profile.displayName)}
              </div>
            )}

            <div className="min-w-0 space-y-1.5">
              <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
                Personal Dashboard &middot; Synced Account
              </p>
              <h1 className="truncate font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
                Welcome back, {profile.displayName}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cs-muted)]">
                <span className="font-medium text-[var(--cs-ink)]">
                  Level {levelInfo.level} &middot; {levelInfo.title}
                </span>
                {userEmail && (
                  <>
                    <span aria-hidden="true">&middot;</span>
                    <span className="truncate">{userEmail}</span>
                  </>
                )}
                <span aria-hidden="true">&middot;</span>
                <span className="font-mono tabular-nums text-[var(--cs-sage-deep)]">
                  {profile.xp.toLocaleString()} XP
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 border-t border-[var(--cs-border)] pt-5 sm:flex-row sm:items-center lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <AwarenessScoreRing score={overallScore} />
            <button
              type="button"
              onClick={onSignOut}
              className="cs-btn-secondary min-h-10 px-3.5 py-2 text-xs whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 border-t border-[var(--cs-border)] pt-5 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <ProgressBar
              value={levelInfo.currentLevelXp}
              max={levelInfo.nextLevelXp}
              label={`Progress to Level ${levelInfo.level + 1} (${levelInfo.currentLevelXp}/${levelInfo.nextLevelXp} XP)`}
              tone="sage"
            />
          </div>

          <form onSubmit={handleSaveName} className="space-y-1.5 lg:col-span-5">
            <label htmlFor="profile-display-name" className="block text-xs font-medium text-[var(--cs-muted)]">
              Update Profile Display Name
            </label>
            <div className="flex gap-2">
              <input
                id="profile-display-name"
                type="text"
                maxLength={LIMITS.DISPLAY_NAME_MAX}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="cs-input min-w-0 flex-1 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="cs-btn-primary px-3.5 py-2 text-xs whitespace-nowrap shrink-0"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save
              </button>
            </div>
            {savedNotice && (
              <p className="text-xs text-[var(--cs-sage-deep)]">Profile updated and saved.</p>
            )}
          </form>
        </div>
      </GlassCard>

      {/* Statistics Strip (5 metrics, hairline divided) */}
      <section
        aria-label="Dashboard statistics"
        className="grid gap-5 border-y border-[var(--cs-border)] py-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-[var(--cs-border)]"
      >
        <div className="space-y-1.5 lg:pr-5">
          <div className="flex items-center justify-between text-[var(--cs-muted-subtle)]">
            <span className="cs-mono-label">Quizzes Completed</span>
            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
            {profile.quizzesTaken}
          </p>
          <p className="text-[11px] text-[var(--cs-muted)]">Total attempts recorded</p>
        </div>

        <div className="space-y-1.5 lg:px-5">
          <div className="flex items-center justify-between text-[var(--cs-muted-subtle)]">
            <span className="cs-mono-label">Avg Quiz Score</span>
            <Target className="h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums text-[var(--cs-sage-deep)]">
            {averageQuizScore}%
          </p>
          <p className="font-mono text-[11px] tabular-nums text-[var(--cs-muted)]">
            Best: {profile.bestQuizPercent}%
          </p>
        </div>

        <div className="space-y-1.5 lg:px-5">
          <div className="flex items-center justify-between text-[var(--cs-muted-subtle)]">
            <span className="cs-mono-label">Modules Ready</span>
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
            {completedModulesCount} / 4
          </p>
          <p className="text-[11px] text-[var(--cs-muted)]">Core tracks &ge;50% complete</p>
        </div>

        <div className="space-y-1.5 lg:px-5">
          <div className="flex items-center justify-between text-[var(--cs-muted-subtle)]">
            <span className="cs-mono-label">Learning Streak</span>
            <Flame className="h-4 w-4 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
            {profile.streakDays} {profile.streakDays === 1 ? 'Day' : 'Days'}
          </p>
          <p className="text-[11px] text-[var(--cs-muted)]">Keep learning daily</p>
        </div>

        <div className="space-y-1.5 sm:col-span-2 lg:col-span-1 lg:pl-5">
          <div className="flex items-center justify-between text-[var(--cs-muted-subtle)]">
            <span className="cs-mono-label">Badges Earned</span>
            <Award className="h-4 w-4 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
            {unlockedBadgeIds.size} / {BADGE_DEFINITIONS.length}
          </p>
          <p className="text-[11px] text-[var(--cs-muted)]">Unlocked achievements</p>
        </div>
      </section>

      {/* Progress Section + Weekly Activity Chart */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div className="space-y-1 border-b border-[var(--cs-border)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              Awareness Progress
            </h2>
            <p className="text-xs text-[var(--cs-muted)]">
              Completion across all four core cybersecurity learning pillars.
            </p>
          </div>

          <div className="space-y-5">
            {pillarTracks.map((track) => {
              const Icon = track.icon;
              return (
                <div key={track.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="h-4 w-4 shrink-0 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
                      <span className="truncate text-sm font-medium text-[var(--cs-ink)]">
                        {track.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(track.route)}
                      className="text-xs font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
                    >
                      Continue
                    </button>
                  </div>
                  <ProgressBar
                    value={track.percent}
                    max={100}
                    label={track.detail}
                    tone={track.tone}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <GlassCard className="flex flex-col justify-between gap-4 p-6 lg:col-span-6">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
                Weekly Learning Activity
              </h2>
              <p className="text-xs text-[var(--cs-muted)]">
                Saved quizzes, threat checks, and draft notes over the last 7 days.
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--cs-bronze-deep)] shrink-0">
              {totalWeeklyEvents} total
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyActivityData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(119,124,118,0.18)" vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke="#777C76"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#D8D3C7' }}
                />
                <YAxis
                  stroke="#777C76"
                  fontSize={11}
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(181,138,98,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#171A19',
                    border: '1px solid rgba(244,240,232,0.14)',
                    borderRadius: 6,
                    color: '#F4F0E8',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="quizzes" name="Quizzes" stackId="a" fill="#6F9669" radius={[0, 0, 0, 0]} />
                <Bar dataKey="scans" name="Threat Checks" stackId="a" fill="#B58A62" radius={[0, 0, 0, 0]} />
                <Bar dataKey="drafts" name="Draft Notes" stackId="a" fill="#3B423D" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cs-border)] pt-3 text-[11px] text-[var(--cs-muted)]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#6F9669]" aria-hidden="true" />
                Quizzes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#B58A62]" aria-hidden="true" />
                Threat Checks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#3B423D]" aria-hidden="true" />
                Draft Notes
              </span>
            </div>
            {totalWeeklyEvents === 0 && (
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
              >
                Take a quiz to start logging
              </button>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Recommended Learning Modules */}
      <section aria-labelledby="rec-modules-heading" className="space-y-4">
        <div className="space-y-1">
          <h2 id="rec-modules-heading" className="font-display text-lg font-semibold text-[var(--cs-ink)]">
            Recommended Learning Modules
          </h2>
          <p className="text-xs text-[var(--cs-muted)]">
            Prioritised based on the awareness tracks with the most room to grow.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {recommendedTracks.map((track) => {
            const Icon = track.icon;
            return (
              <GlassCard
                key={track.id}
                hover
                className="flex flex-col justify-between gap-4 p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[var(--cs-surface)] text-[var(--cs-ink)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-medium tabular-nums text-[var(--cs-bronze-deep)]">
                      {track.percent}% complete
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[var(--cs-ink)]">
                    {track.label}
                  </h3>
                  <p className="text-xs text-[var(--cs-muted)]">{track.detail}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(track.route)}
                  className="cs-btn-secondary min-h-9 w-full justify-between px-3.5 py-2 text-xs"
                >
                  <span>{track.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Recent Quiz Results & Activity */}
      <div className="grid gap-8 border-t border-[var(--cs-border)] pt-10 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              Recent Quiz Results
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="text-xs font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
            >
              Take Quiz
            </button>
          </div>
          {quizHistory.length === 0 ? (
            <div className="space-y-3 py-2">
              <p className="text-sm text-[var(--cs-muted)]">
                No quiz attempts yet. Complete a 10-question quiz to start tracking your score history.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="cs-btn-primary px-4 py-2 text-xs whitespace-nowrap shrink-0"
              >
                Start First Quiz
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--cs-border)]">
              {quizHistory.slice(0, 6).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--cs-ink)]">
                      {formatQuizCategory(item.category)} Quiz
                    </p>
                    <p className="font-mono text-xs tabular-nums text-[var(--cs-muted)]">
                      {item.score}/{item.total} correct &middot; +{item.xpEarned} XP &middot;{' '}
                      {formatShortDate(item.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-base font-semibold tabular-nums shrink-0 ${
                      item.percent >= 80
                        ? 'text-[var(--cs-sage-deep)]'
                        : item.percent >= 50
                        ? 'text-[var(--cs-ink)]'
                        : 'text-[var(--cs-bronze-deep)]'
                    }`}
                  >
                    {item.percent}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              Recently Completed Activities
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('ai-detector')}
              className="text-xs font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
            >
              Threat Check
            </button>
          </div>
          {recentActivities.length === 0 ? (
            <p className="py-2 text-sm text-[var(--cs-muted)]">
              Your saved quizzes, threat checks, and personal draft notes will appear here chronologically.
            </p>
          ) : (
            <div className="divide-y divide-[var(--cs-border)]">
              {recentActivities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onNavigate(act.route)}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-[var(--cs-surface)]/50 px-1"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--cs-surface)] text-[var(--cs-ink)]">
                      {act.icon === 'quiz' ? (
                        <ClipboardCheck className="h-4 w-4 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                      ) : act.icon === 'threat' ? (
                        <Sparkles className="h-4 w-4 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="h-4 w-4 text-[var(--cs-ink)]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--cs-ink)]">{act.title}</p>
                      <p className="truncate text-xs text-[var(--cs-muted)]">{act.meta}</p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--cs-muted-subtle)] shrink-0">
                    {formatShortDate(act.timestamp)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Earned Badges & Personal Cyber Safety Checklist */}
      <div className="grid gap-8 border-t border-[var(--cs-border)] pt-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              Earned Achievement Badges
            </h2>
            <span className="font-mono text-xs tabular-nums text-[var(--cs-bronze-deep)]">
              {unlockedBadgeIds.size}/{BADGE_DEFINITIONS.length} unlocked
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {BADGE_DEFINITIONS.map((badge) => {
              const unlocked = unlockedBadgeIds.has(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`flex items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                    unlocked
                      ? 'border-[var(--cs-sage)] bg-[var(--cs-sage-soft)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-surface)]/60 opacity-80'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                      unlocked
                        ? 'bg-[#171A19] text-[#A9C9A3]'
                        : 'bg-[var(--cs-surface)] text-[var(--cs-muted-subtle)] border border-[var(--cs-border)]'
                    }`}
                  >
                    {unlocked ? (
                      <Shield className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[var(--cs-ink)]">{badge.title}</p>
                      <span
                        className={`cs-mono-label shrink-0 ${
                          unlocked ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-muted-subtle)]'
                        }`}
                      >
                        {unlocked ? 'Earned' : 'Locked'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{badge.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <GlassCard className="space-y-4 p-6 lg:col-span-5">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[var(--cs-ink)]">
                Personal Safety Checklist
              </h2>
              <span className="font-mono text-xs tabular-nums text-[var(--cs-sage-deep)]">
                {checklistDoneCount}/{PERSONAL_CHECKLIST_ITEMS.length}
              </span>
            </div>
            <p className="text-xs text-[var(--cs-muted)]">
              Everyday habits saved privately for your signed-in profile.
            </p>
          </div>

          <ProgressBar
            value={checklistDoneCount}
            max={PERSONAL_CHECKLIST_ITEMS.length}
            tone="sage"
          />

          <div className="space-y-2.5">
            {PERSONAL_CHECKLIST_ITEMS.map((item) => {
              const checked = Boolean(safetyChecklist[item.id]);
              return (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors ${
                    checked
                      ? 'border-[var(--cs-sage)] bg-[var(--cs-sage-soft)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-bg)]/60 hover:border-[var(--cs-border-strong)]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSafetyItem(item.id)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#345631]"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-semibold text-[var(--cs-ink)]">
                      {item.label}
                    </p>
                    <p className="text-[11px] leading-relaxed text-[var(--cs-muted)]">{item.hint}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Recent Threat Scans */}
      {threatHistory.length > 0 && (
        <div className="space-y-4 border-t border-[var(--cs-border)] pt-10">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)]">
              Recent Saved Threat Checks
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('ai-detector')}
              className="text-xs font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
            >
              Open Threat Detector
            </button>
          </div>
          <div className="divide-y divide-[var(--cs-border)] border-y border-[var(--cs-border)]">
            {threatHistory.slice(0, 5).map((item, idx) => (
              <div
                key={item.id || idx}
                className="flex items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--cs-ink)]">{item.threatCategory}</p>
                  <p className="truncate font-mono text-xs text-[var(--cs-muted)]">{item.redactedPreview}</p>
                </div>
                <RiskIndicator severity={item.riskLevel} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cyber Safety Tip of the Day */}
      <SafetyTipOfTheDay />

      {/* Quick Incident Response */}
      <QuickIncidentResponse onNavigate={onNavigate} />

      {/* Expandable Emergency Contacts */}
      <EmergencyContactsAccordion />

      {/* Official Government Resources */}
      <OfficialResourcesSection />
    </div>
  );
}
