import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import type { QuizResultRecord, UserProfileData } from '../../types/cybershield';
import { computeLevelFromXp } from '../../utils/security';
import { GlassCard } from '../CyberUI';
import { AdminConfirmDialog } from './AdminConfirmDialog';

interface AdminUserManagerProps {
  profiles: UserProfileData[];
  quizResults: QuizResultRecord[];
  currentUserUid: string | null;
  onUpdateUser: (
    uid: string,
    updates: { role?: 'citizen' | 'admin'; accountStatus?: 'active' | 'suspended' }
  ) => Promise<void>;
}

export function AdminUserManager({
  profiles,
  quizResults,
  currentUserUid,
  onUpdateUser,
}: AdminUserManagerProps) {
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'citizen' | 'admin'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [pendingAction, setPendingAction] = useState<{
    title: string;
    description: string;
    securityNote?: string;
    confirmLabel: string;
    tone: 'danger' | 'warning' | 'primary';
    run: () => Promise<void>;
  } | null>(null);

  const filteredProfiles = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return profiles.filter((p) => {
      const status = p.accountStatus || 'active';
      const roleOk = roleFilter === 'all' || p.role === roleFilter;
      const statusOk = statusFilter === 'all' || status === statusFilter;
      const searchOk =
        !q ||
        (p.displayName || '').toLowerCase().includes(q) ||
        (p.uid || '').toLowerCase().includes(q);
      return roleOk && statusOk && searchOk;
    });
  }, [profiles, searchText, roleFilter, statusFilter]);

  const selectedProfile = useMemo(
    () => profiles.find((p) => p.uid === selectedUid) || null,
    [profiles, selectedUid]
  );

  const selectedUserQuizzes = useMemo(() => {
    if (!selectedUid) return [];
    return quizResults.filter((r) => r.ownerUid === selectedUid).slice(0, 6);
  }, [quizResults, selectedUid]);

  const executeAction = async () => {
    if (!pendingAction) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await pendingAction.run();
      setFeedback('Account control updated in Firestore.');
      setTimeout(() => setFeedback(null), 3000);
    } catch {
      setErrorMsg('Could not update user account. Verify administrator permissions.');
    } finally {
      setBusy(false);
      setPendingAction(null);
    }
  };

  return (
    <div className="space-y-6">
      <GlassCard className="p-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">
              Registered Users ({filteredProfiles.length})
            </h3>
            <p className="text-xs text-[var(--cs-muted)]">
              Inspect learner progress, manage account status, and review administrator roles securely.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--cs-muted)]"
                aria-hidden="true"
              />
              <label htmlFor="admin-user-search" className="sr-only">
                Search users
              </label>
              <input
                id="admin-user-search"
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search name or UID…"
                className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | 'citizen' | 'admin')}
              className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1.5 text-xs text-[var(--cs-ink)]"
            >
              <option value="all">All Roles</option>
              <option value="citizen">Citizens</option>
              <option value="admin">Admins</option>
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'suspended')}
              className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1.5 text-xs text-[var(--cs-ink)]"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] px-3.5 py-2.5 text-xs text-[var(--cs-sage-deep)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}
        {errorMsg && (
          <div role="alert" className="rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--cs-danger)]">
            {errorMsg}
          </div>
        )}

        {filteredProfiles.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--cs-border)] p-6 text-center text-xs text-[var(--cs-muted)]">
            No registered user profiles match your filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-[var(--cs-border)] text-[var(--cs-muted)]">
                <tr>
                  <th className="py-2.5 pr-4 font-medium">User</th>
                  <th className="py-2.5 pr-4 font-medium">Role</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 pr-4 font-medium">XP / Level</th>
                  <th className="py-2.5 pr-4 font-medium">Quizzes</th>
                  <th className="py-2.5 pr-4 font-medium">Best Score</th>
                  <th className="py-2.5 text-right font-medium">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cs-border)]">
                {filteredProfiles.map((u) => {
                  const lvl = computeLevelFromXp(u.xp || 0);
                  const status = u.accountStatus || 'active';
                  const isSelf = currentUserUid === u.uid;
                  const isSelected = selectedUid === u.uid;

                  return (
                    <tr
                      key={u.uid}
                      className={`text-[var(--cs-ink)] ${isSelected ? 'bg-[var(--cs-bronze-soft)]' : ''}`}
                    >
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[var(--cs-ink)]">
                          {u.displayName || 'Citizen Learner'}
                          {isSelf && <span className="ml-1.5 text-[11px] font-normal text-[var(--cs-bronze-deep)]">(You)</span>}
                        </p>
                        <p className="font-mono text-[11px] text-[var(--cs-muted-subtle)]">
                          {u.uid.slice(0, 14)}…
                        </p>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span className={u.role === 'admin' ? 'font-semibold text-[var(--cs-bronze-deep)]' : 'text-[var(--cs-muted)]'}>
                          {u.role === 'admin' ? 'Administrator' : 'Citizen'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span className={status === 'suspended' ? 'font-medium text-[var(--cs-danger)]' : 'text-[var(--cs-sage-deep)]'}>
                          {status === 'suspended' ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                        {u.xp || 0} XP · Lvl {lvl.level}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                        {u.quizzesTaken || 0}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                        {u.bestQuizPercent || 0}%
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedUid(isSelected ? null : u.uid)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-[var(--cs-ink)] hover:bg-[var(--cs-surface)]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Activity
                          </button>

                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() =>
                              setPendingAction({
                                title: status === 'suspended' ? 'Reactivate Account?' : 'Suspend Account?',
                                description:
                                  status === 'suspended'
                                    ? `Restore active account status for "${u.displayName}"?`
                                    : `Mark "${u.displayName}" as suspended in CyberShield records?`,
                                confirmLabel: status === 'suspended' ? 'Reactivate' : 'Suspend Account',
                                tone: status === 'suspended' ? 'primary' : 'danger',
                                run: () =>
                                  onUpdateUser(u.uid, {
                                    accountStatus: status === 'suspended' ? 'active' : 'suspended',
                                  }),
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 disabled:opacity-40 ${
                              status === 'suspended'
                                ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)] hover:bg-[var(--cs-sage-soft)]'
                                : 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] text-[var(--cs-danger)] hover:bg-[var(--cs-danger-soft)]'
                            }`}
                          >
                            {status === 'suspended' ? (
                              <>
                                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                Activate
                              </>
                            ) : (
                              <>
                                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                Suspend
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() =>
                              setPendingAction({
                                title: u.role === 'admin' ? 'Revoke Admin Role Label?' : 'Assign Admin Role Label?',
                                description:
                                  u.role === 'admin'
                                    ? `Change "${u.displayName}" profile role back to Citizen?`
                                    : `Update "${u.displayName}" profile role to Administrator?`,
                                securityNote:
                                  'Root database write privileges are strictly controlled server-side via the protected /admins/{uid} collection in Firebase Console (client writes are blocked).',
                                confirmLabel: u.role === 'admin' ? 'Set Citizen' : 'Assign Admin Role',
                                tone: 'warning',
                                run: () =>
                                  onUpdateUser(u.uid, {
                                    role: u.role === 'admin' ? 'citizen' : 'admin',
                                  }),
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-2.5 py-1 text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] disabled:opacity-40"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            {u.role === 'admin' ? 'Revoke' : 'Make Admin'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {selectedProfile && (
        <GlassCard className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
            <div>
              <h4 className="text-base font-semibold text-[var(--cs-ink)]">
                Learning Activity: {selectedProfile.displayName}
              </h4>
              <p className="font-mono text-xs text-[var(--cs-muted)]">UID: {selectedProfile.uid}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedUid(null)}
              className="rounded-lg border border-[var(--cs-border)] px-3 py-1.5 text-xs text-[var(--cs-muted)] hover:bg-[var(--cs-surface)]"
            >
              Close Panel
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3.5 space-y-1">
              <p className="text-[var(--cs-muted)]">Phishing Drills</p>
              <p className="font-mono text-lg font-semibold text-[var(--cs-ink)] tabular-nums">
                {selectedProfile.completedPhishingIds?.length || 0}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3.5 space-y-1">
              <p className="text-[var(--cs-muted)]">Call Simulations</p>
              <p className="font-mono text-lg font-semibold text-[var(--cs-ink)] tabular-nums">
                {selectedProfile.completedSimulationIds?.length || 0}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3.5 space-y-1">
              <p className="text-[var(--cs-muted)]">App Audits</p>
              <p className="font-mono text-lg font-semibold text-[var(--cs-ink)] tabular-nums">
                {selectedProfile.completedAppAuditIds?.length || 0}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3.5 space-y-1">
              <p className="text-[var(--cs-muted)]">Articles Completed</p>
              <p className="font-mono text-lg font-semibold text-[var(--cs-ink)] tabular-nums">
                {selectedProfile.completedArticleIds?.length || 0}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--cs-muted)]">
            <span>
              Streak:{' '}
              <strong className="font-mono text-[var(--cs-bronze-deep)] tabular-nums">
                {selectedProfile.streakDays || 0} days
              </strong>
            </span>
            <span>
              Badges Earned:{' '}
              <strong className="font-mono text-[var(--cs-sage-deep)] tabular-nums">
                {selectedProfile.earnedBadges?.length || 0}
              </strong>
            </span>
            <span>
              Account Status:{' '}
              <strong className={selectedProfile.accountStatus === 'suspended' ? 'text-[var(--cs-danger)]' : 'text-[var(--cs-sage-deep)]'}>
                {selectedProfile.accountStatus === 'suspended' ? 'Suspended' : 'Active'}
              </strong>
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--cs-muted)]">Recent Quiz Results</p>
            {selectedUserQuizzes.length === 0 ? (
              <p className="text-xs text-[var(--cs-muted-subtle)]">No stored quiz attempts found for this user.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {selectedUserQuizzes.map((qr) => (
                  <div
                    key={qr.id || `${qr.ownerUid}-${qr.createdAt}`}
                    className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3 text-xs space-y-1"
                  >
                    <p className="capitalize font-medium text-[var(--cs-ink)]">
                      {qr.category.replace('_', ' ')}
                    </p>
                    <p className="font-mono tabular-nums text-[var(--cs-bronze-deep)]">
                      {qr.score}/{qr.total} ({qr.percent}%)
                    </p>
                    <p className="text-[11px] text-[var(--cs-muted-subtle)]">
                      {qr.createdAt ? new Date(qr.createdAt).toLocaleDateString() : 'Recorded'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </GlassCard>
      )}

      <AdminConfirmDialog
        open={Boolean(pendingAction)}
        title={pendingAction?.title || ''}
        description={pendingAction?.description || ''}
        securityNote={pendingAction?.securityNote}
        confirmLabel={pendingAction?.confirmLabel || 'Confirm'}
        tone={pendingAction?.tone || 'warning'}
        busy={busy}
        onConfirm={executeAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
