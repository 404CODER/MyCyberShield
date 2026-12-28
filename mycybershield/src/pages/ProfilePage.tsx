import React, { useEffect, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Flame,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
  Trash2,
  Trophy,
  User as UserIcon,
  X,
} from 'lucide-react';
import { BADGE_DEFINITIONS, QUIZ_CATEGORY_META } from '../data/cybershieldData';
import type {
  RouteId,
  SqlAccountBundle,
  UserProfileData,
} from '../types/cybershield';
import { LIMITS } from '../utils/security';
import { GlassCard } from '../components/CyberUI';

interface ProfilePageProps {
  authReady: boolean;
  isSignedIn: boolean;
  userEmail: string | null;
  emailVerified: boolean;
  isPasswordUser: boolean;
  profile: UserProfileData;
  sqlBundle: SqlAccountBundle | null;
  onSignOut: () => Promise<void>;
  onUpdateFullName: (fullName: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onRemoveBookmark: (articleId: string) => Promise<void>;
  onNavigate: (route: RouteId) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(value?: string): string {
  if (!value) return 'Recently';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Recently';
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function categoryLabel(category: string): string {
  if (category === 'all') return 'Mixed Challenge';
  return QUIZ_CATEGORY_META.find((c) => c.id === category)?.title || category;
}

export function ProfilePage({
  authReady,
  isSignedIn,
  userEmail,
  emailVerified,
  isPasswordUser,
  profile,
  sqlBundle,
  onSignOut,
  onUpdateFullName,
  onResendVerification,
  onRemoveBookmark,
  onNavigate,
}: ProfilePageProps) {
  const currentName = sqlBundle?.profile.fullName || profile.displayName;
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(currentName);
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [verifySent, setVerifySent] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    setDraftName(currentName);
  }, [currentName]);

  if (!authReady) {
    return (
      <div className="flex min-h-[320px] items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--cs-bronze-deep)]" aria-label="Loading profile" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="mx-auto max-w-lg py-10 pb-16">
        <GlassCard className="p-8 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
            <UserIcon className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-[var(--cs-ink)]">Sign in to view your profile</h1>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
              Your profile, earned badges, bookmarked guides, and quiz history are private and available only when you are signed in.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              Create Account
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const displayRole =
    (sqlBundle?.profile.role || profile.role) === 'admin' ? 'Administrator' : 'Citizen Learner';
  const accountStatus = sqlBundle?.profile.accountStatus || profile.accountStatus || 'active';

  const earnedBadgeIds = new Set<string>([
    ...profile.earnedBadges,
    ...(sqlBundle?.achievements.map((a) => a.badgeId) || []),
  ]);
  const earnedBadges = BADGE_DEFINITIONS.filter((b) => earnedBadgeIds.has(b.id));
  const bookmarks = sqlBundle?.bookmarkedArticles || [];
  const quizResults = sqlBundle?.quizResults || [];

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (trimmed.length < 2 || trimmed.length > LIMITS.DISPLAY_NAME_MAX) {
      setNameError(`Full name must be between 2 and ${LIMITS.DISPLAY_NAME_MAX} characters.`);
      return;
    }
    setNameError(null);
    setSavingName(true);
    try {
      await onUpdateFullName(trimmed);
      setEditing(false);
    } catch {
      setNameError('Could not update your name. Please try again.');
    } finally {
      setSavingName(false);
    }
  };

  const handleResend = async () => {
    setSendingVerify(true);
    try {
      await onResendVerification();
      setVerifySent(true);
    } finally {
      setSendingVerify(false);
    }
  };

  const handleRemoveBookmark = async (articleId: string) => {
    setRemovingId(articleId);
    try {
      await onRemoveBookmark(articleId);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header / Identity Card */}
      <GlassCard className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#171A19] text-xl font-semibold text-[#F4F0E8]">
              {getInitials(currentName)}
            </div>

            <div className="min-w-0 space-y-1.5">
              {editing ? (
                <form onSubmit={handleSaveName} className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="profile-fullname" className="sr-only">
                      Full name
                    </label>
                    <input
                      id="profile-fullname"
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      maxLength={LIMITS.DISPLAY_NAME_MAX}
                      className="w-60 max-w-full rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-surface)] px-3 py-1.5 text-sm font-medium text-[var(--cs-ink)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={savingName}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--cs-ink)] px-3 py-1.5 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      {savingName ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setDraftName(currentName);
                        setNameError(null);
                      }}
                      className="rounded-lg p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
                      aria-label="Cancel editing name"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {nameError && <p className="text-xs text-[var(--cs-danger)]">{nameError}</p>}
                </form>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="truncate text-2xl font-semibold text-[var(--cs-ink)]">{currentName}</h1>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-xs text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)] whitespace-nowrap shrink-0"
                  >
                    <Edit3 className="h-3 w-3" aria-hidden="true" />
                    Edit Name
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--cs-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[var(--cs-muted)]" aria-hidden="true" />
                  {userEmail || sqlBundle?.profile.email || 'Email not provided'}
                </span>
                {emailVerified ? (
                  <span className="inline-flex items-center gap-1 text-[var(--cs-sage-deep)]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-[var(--cs-bronze-deep)]">
                    <span>Unverified</span>
                    {!verifySent ? (
                      <button
                        type="button"
                        disabled={sendingVerify}
                        onClick={handleResend}
                        className="underline hover:text-[var(--cs-bronze-deep)] disabled:opacity-60 whitespace-nowrap shrink-0"
                      >
                        {sendingVerify ? 'Sending...' : 'Resend link'}
                      </button>
                    ) : (
                      <span className="text-[var(--cs-sage-deep)]">Verification sent</span>
                    )}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[var(--cs-muted)]">
                <span className="inline-flex items-center gap-1 text-[var(--cs-bronze-deep)]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {displayRole}
                </span>
                <span aria-hidden="true">·</span>
                <span className={accountStatus === 'suspended' ? 'text-[var(--cs-danger)]' : 'text-[var(--cs-sage-deep)]'}>
                  Status: {accountStatus === 'suspended' ? 'Suspended' : 'Active'}
                </span>
                {sqlBundle?.profile.createdAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Joined {formatDate(sqlBundle.profile.createdAt)}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-semibold text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              My Dashboard
            </button>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-4 py-2 text-xs font-semibold text-[var(--cs-danger)] hover:bg-[var(--cs-danger-soft)] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Key Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Total XP',
            value: sqlBundle?.profile.xp ?? profile.xp,
            icon: Trophy,
            color: 'text-[var(--cs-bronze-deep)]',
          },
          {
            label: 'Quizzes Completed',
            value: sqlBundle?.profile.quizzesTaken ?? profile.quizzesTaken,
            icon: ClipboardCheck,
            color: 'text-[var(--cs-bronze-deep)]',
          },
          {
            label: 'Best Quiz Score',
            value: `${sqlBundle?.profile.bestQuizPercent ?? profile.bestQuizPercent}%`,
            icon: Award,
            color: 'text-[var(--cs-sage-deep)]',
          },
          {
            label: 'Learning Streak',
            value: `${sqlBundle?.profile.streakDays ?? profile.streakDays}d`,
            icon: Flame,
            color: 'text-[var(--cs-bronze-deep)]',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <GlassCard key={stat.label} className="p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[var(--cs-muted)]">{stat.label}</p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--cs-ink)]">
                  {stat.value}
                </p>
              </div>
              <Icon className={`h-6 w-6 shrink-0 ${stat.color}`} aria-hidden="true" />
            </GlassCard>
          );
        })}
      </div>

      {/* Account Security & Achievements */}
      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--cs-ink)]">Account Security</h2>
          </div>

          {isPasswordUser ? (
            <div className="space-y-3 text-sm text-[var(--cs-muted)]">
              <p className="leading-relaxed">
                Keep your CyberShield account protected by using a strong, unique password. You can update your password anytime after verifying your current one.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('reset-password')}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-4 py-2 text-xs font-semibold text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] whitespace-nowrap shrink-0"
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                Change Password
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 text-xs leading-relaxed text-[var(--cs-muted)]">
              You sign in with <span className="font-semibold text-[var(--cs-ink)]">Google Sign-In</span>. Password changes and two-step verification are managed directly through your Google account.
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Award className="h-5 w-5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[var(--cs-ink)]">Earned Achievements</h2>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--cs-muted)]">
              {earnedBadges.length}/{BADGE_DEFINITIONS.length}
            </span>
          </div>

          {earnedBadges.length === 0 ? (
            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 text-xs text-[var(--cs-muted)]">
              Complete a quiz, phishing drill, or article to unlock your first CyberShield badge.
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {earnedBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-surface)] p-3 space-y-1"
                >
                  <p className="text-xs font-semibold text-[var(--cs-ink)]">{badge.title}</p>
                  <p className="text-[11px] leading-relaxed text-[var(--cs-muted)]">{badge.description}</p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Bookmarked Articles */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bookmark className="h-5 w-5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--cs-ink)]">Bookmarked Articles</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learning-hub')}
            className="text-xs font-semibold text-[var(--cs-bronze-deep)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
          >
            Browse Learning Hub
          </button>
        </div>

        {bookmarks.length === 0 ? (
          <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-5 text-center space-y-2">
            <BookOpen className="mx-auto h-6 w-6 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
            <p className="text-xs text-[var(--cs-muted)]">
              You have no bookmarked guides yet. Save any article from the Learning Hub to keep it handy here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--cs-border)]">
            {bookmarks.map((bm) => (
              <div
                key={bm.articleId}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-sm font-medium text-[var(--cs-ink)]">{bm.title}</p>
                  <p className="text-xs text-[var(--cs-muted)]">
                    {bm.category} · Saved {formatDate(bm.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigate('learning-hub')}
                    className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-1.5 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                  >
                    Open Hub
                  </button>
                  <button
                    type="button"
                    disabled={removingId === bm.articleId}
                    onClick={() => void handleRemoveBookmark(bm.articleId)}
                    aria-label={`Remove bookmark for ${bm.title}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-2.5 py-1.5 text-xs text-[var(--cs-danger)] hover:bg-[var(--cs-danger-soft)] disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Recent Quiz Results */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--cs-ink)]">Recent Quiz Results</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="text-xs font-semibold text-[var(--cs-bronze-deep)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
          >
            Take a Quiz
          </button>
        </div>

        {quizResults.length === 0 ? (
          <p className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 text-xs text-[var(--cs-muted)]">
            No saved quiz attempts yet. Complete any Cyber Safety Quiz to see your history here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--cs-border)] text-[var(--cs-muted)]">
                  <th className="py-2.5 pr-4 font-medium">Category</th>
                  <th className="py-2.5 px-4 font-medium">Score</th>
                  <th className="py-2.5 px-4 font-medium">Percent</th>
                  <th className="py-2.5 px-4 font-medium">XP Earned</th>
                  <th className="py-2.5 pl-4 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cs-border)] text-[var(--cs-ink)]">
                {quizResults.slice(0, 10).map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 pr-4 font-medium text-[var(--cs-ink)]">
                      {categoryLabel(row.category)}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums">
                      {row.score}/{row.total}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-[var(--cs-bronze-deep)]">
                      {row.percent}%
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-[var(--cs-sage-deep)]">
                      +{row.xpEarned} XP
                    </td>
                    <td className="py-2.5 pl-4 text-[var(--cs-muted)]">{formatDate(row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
