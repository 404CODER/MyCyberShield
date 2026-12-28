import React, { useMemo } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  QuizResultRecord,
  ScamReportRecord,
  UserProfileData,
} from '../../types/cybershield';
import { computeAdminAnalytics } from '../../utils/security';
import { AnimatedCounter, GlassCard, ProgressBar } from '../CyberUI';

interface AdminAnalyticsViewProps {
  profiles: UserProfileData[];
  quizResults: QuizResultRecord[];
  reports: ScamReportRecord[];
  cmsCounts: {
    articles: number;
    questions: number;
    categories: number;
    activeAnnouncements: number;
  };
}

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#171A19',
  border: '1px solid #2E3330',
  borderRadius: 6,
  color: '#F4F0E8',
  fontSize: 12,
};

const TIER_COLORS = ['#777C76', '#B58A62', '#6F9669', '#345631'];

export function AdminAnalyticsView({
  profiles,
  quizResults,
  reports,
  cmsCounts,
}: AdminAnalyticsViewProps) {
  const analytics = useMemo(
    () => computeAdminAnalytics(profiles, quizResults),
    [profiles, quizResults]
  );

  const openReports = reports.filter((r) => r.status !== 'resolved').length;
  const resolvedReports = reports.filter((r) => r.status === 'resolved').length;
  const engagementRate =
    analytics.totalUsers > 0
      ? Math.round((analytics.engagedUsers / analytics.totalUsers) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <GlassCard className="p-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--cs-muted)]">Total Registered Users</p>
            <p className="text-3xl font-semibold text-[var(--cs-ink)]">
              <AnimatedCounter target={analytics.totalUsers} />
            </p>
            <p className="text-xs text-[var(--cs-muted)] tabular-nums">
              {analytics.adminUsersCount} admin · {analytics.suspendedUsers} suspended
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] shrink-0">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--cs-muted)]">Total Quiz Attempts</p>
            <p className="text-3xl font-semibold text-[var(--cs-bronze-deep)]">
              <AnimatedCounter target={analytics.totalQuizAttempts} />
            </p>
            <p className="text-xs text-[var(--cs-muted)] tabular-nums">
              {quizResults.length} stored result logs
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] shrink-0">
            <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--cs-muted)]">Average Quiz Performance</p>
            <p className="text-3xl font-semibold text-[var(--cs-sage-deep)]">
              <AnimatedCounter target={analytics.averageQuizPercent} suffix="%" />
            </p>
            <p className="text-xs text-[var(--cs-muted)]">
              {analytics.totalQuizAttempts > 0
                ? 'Calculated from live attempts'
                : 'No quiz attempts yet'}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)] shrink-0">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium text-[var(--cs-muted)]">Most Completed Module</p>
            <p className="truncate text-xl font-semibold text-[var(--cs-ink)]">
              {analytics.mostCompletedModule ? analytics.mostCompletedModule.label : 'No completions yet'}
            </p>
            <p className="text-xs text-[var(--cs-muted)] tabular-nums">
              {analytics.mostCompletedModule
                ? `${analytics.mostCompletedModule.count} learner(s) completed`
                : 'Updates as learners complete labs'}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] shrink-0">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--cs-muted)]">Active Engagement</p>
            <p className="text-3xl font-semibold text-[var(--cs-ink)]">
              <AnimatedCounter target={engagementRate} suffix="%" />
            </p>
            <p className="text-xs text-[var(--cs-muted)] tabular-nums">
              {analytics.engagedUsers} of {analytics.totalUsers} active learners
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] shrink-0">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--cs-muted)]">Open Triage Reports</p>
            <p className="text-3xl font-semibold text-[var(--cs-bronze-deep)]">
              <AnimatedCounter target={openReports} />
            </p>
            <p className="text-xs text-[var(--cs-muted)] tabular-nums">
              {resolvedReports} resolved · {reports.length} total
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] shrink-0">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
        </GlassCard>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-12">
        <GlassCard className="space-y-4 p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[var(--cs-ink)]">7-Day User Participation</h3>
              <p className="text-xs text-[var(--cs-muted)]">Daily quiz attempts recorded across Firestore.</p>
            </div>
            <BarChart3 className="h-4 w-4 text-[var(--cs-bronze-deep)] shrink-0" aria-hidden="true" />
          </div>
          {quizResults.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[var(--cs-border)] text-xs text-[var(--cs-muted)]">
              No quiz attempts recorded in the past 7 days yet.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.participationTrend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D8D3C7" />
                  <XAxis dataKey="day" stroke="#777C76" fontSize={12} tickLine={false} />
                  <YAxis stroke="#777C76" fontSize={12} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    dataKey="attempts"
                    name="Quiz Attempts"
                    stroke="#6F9669"
                    fill="rgba(111,150,105,0.18)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>

        <GlassCard className="space-y-4 p-6 lg:col-span-5">
          <div>
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">Learning Progress Distribution</h3>
            <p className="text-xs text-[var(--cs-muted)]">Registered learners grouped by total XP tier.</p>
          </div>
          {profiles.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[var(--cs-border)] text-xs text-[var(--cs-muted)]">
              No registered user profiles yet.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.progressDistribution} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D8D3C7" />
                  <XAxis dataKey="tier" stroke="#777C76" fontSize={11} tickLine={false} />
                  <YAxis stroke="#777C76" fontSize={12} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar isAnimationActive={false} dataKey="count" name="Users" radius={[6, 6, 0, 0]}>
                    {analytics.progressDistribution.map((entry, idx) => (
                      <Cell key={entry.tier} fill={TIER_COLORS[idx % TIER_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-12">
        <GlassCard className="space-y-4 p-6 lg:col-span-7">
          <div>
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">Quiz Performance by Category</h3>
            <p className="text-xs text-[var(--cs-muted)]">Average percentage score across each awareness track.</p>
          </div>
          {quizResults.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[var(--cs-border)] text-xs text-[var(--cs-muted)]">
              Category scores will appear once learners submit quiz sessions.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.quizPerformanceByCategory} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D8D3C7" />
                  <XAxis dataKey="label" stroke="#777C76" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#777C76" fontSize={12} tickLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar
                    isAnimationActive={false}
                    dataKey="avgPercent"
                    name="Avg Score (%)"
                    fill="#B58A62"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>

        <GlassCard className="space-y-4 p-6 lg:col-span-5">
          <div>
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">Module Completion Rates</h3>
            <p className="text-xs text-[var(--cs-muted)]">
              Percentage of registered learners completing each core module.
            </p>
          </div>
          <div className="space-y-3.5 pt-1">
            {analytics.moduleCompletionRates.map((mod, idx) => {
              const tones = ['sage', 'bronze', 'graphite', 'sage', 'bronze'] as const;
              return (
                <div key={mod.key} className="space-y-1">
                  <ProgressBar
                    label={`${mod.label} (${mod.completed}/${analytics.totalUsers})`}
                    value={mod.ratePercent}
                    tone={tones[idx % tones.length]}
                  />
                </div>
              );
            })}
          </div>
          <div className="border-t border-[var(--cs-border)] pt-4 grid grid-cols-2 gap-3 text-xs text-[var(--cs-muted)]">
            <div>
              <span className="text-[var(--cs-muted-subtle)]">CMS Articles:</span>{' '}
              <span className="font-mono tabular-nums text-[var(--cs-ink)]">{cmsCounts.articles}</span>
            </div>
            <div>
              <span className="text-[var(--cs-muted-subtle)]">CMS Questions:</span>{' '}
              <span className="font-mono tabular-nums text-[var(--cs-ink)]">{cmsCounts.questions}</span>
            </div>
            <div>
              <span className="text-[var(--cs-muted-subtle)]">CMS Categories:</span>{' '}
              <span className="font-mono tabular-nums text-[var(--cs-ink)]">{cmsCounts.categories}</span>
            </div>
            <div>
              <span className="text-[var(--cs-muted-subtle)]">Active Alerts:</span>{' '}
              <span className="font-mono tabular-nums text-[var(--cs-bronze-deep)]">{cmsCounts.activeAnnouncements}</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
