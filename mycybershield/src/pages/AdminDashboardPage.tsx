import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FolderKanban,
  Lock,
  LogIn,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type {
  AnnouncementRecord,
  CmsArticleRecord,
  CmsCategoryRecord,
  CmsQuizQuestionRecord,
  QuizResultRecord,
  ReportStatus,
  RouteId,
  ScamReportRecord,
  ThreatSeverity,
  UserProfileData,
} from '../types/cybershield';
import { LIMITS } from '../utils/security';
import { GlassCard, RiskIndicator, SectionHeader } from '../components/CyberUI';
import { AdminAnalyticsView } from '../components/admin/AdminAnalyticsView';
import {
  AdminContentManager,
  type AdminCmsSection,
} from '../components/admin/AdminContentManager';
import { AdminUserManager } from '../components/admin/AdminUserManager';

type AdminTab = 'analytics' | AdminCmsSection | 'users' | 'reports';

interface AdminDashboardPageProps {
  authReady: boolean;
  isAdmin: boolean;
  isSignedIn: boolean;
  userEmail: string | null;
  currentUserUid: string | null;
  adminReports: ScamReportRecord[];
  adminProfiles: UserProfileData[];
  adminQuizResults: QuizResultRecord[];
  cmsArticles: CmsArticleRecord[];
  cmsQuizQuestions: CmsQuizQuestionRecord[];
  cmsCategories: CmsCategoryRecord[];
  announcements: AnnouncementRecord[];
  onSignIn: () => void;
  onNavigate: (route: RouteId) => void;
  onUpdateReport: (
    reportId: string,
    updates: { status: ReportStatus; severity: ThreatSeverity; adminNote: string }
  ) => Promise<void>;
  onUpdateUserAdmin: (
    uid: string,
    updates: { role?: 'citizen' | 'admin'; accountStatus?: 'active' | 'suspended' }
  ) => Promise<void>;
  onCreateArticle: (
    data: Omit<CmsArticleRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onUpdateArticle: (
    id: string,
    data: Omit<CmsArticleRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteArticle: (id: string) => Promise<void>;
  onCreateQuizQuestion: (
    data: Omit<CmsQuizQuestionRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onUpdateQuizQuestion: (
    id: string,
    data: Omit<CmsQuizQuestionRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteQuizQuestion: (id: string) => Promise<void>;
  onCreateCategory: (
    data: Omit<CmsCategoryRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onUpdateCategory: (
    id: string,
    data: Omit<CmsCategoryRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onCreateAnnouncement: (
    data: Omit<AnnouncementRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onUpdateAnnouncement: (
    id: string,
    data: Omit<AnnouncementRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
}

const ADMIN_NAV_ITEMS: Array<{
  id: AdminTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'analytics', label: 'Overview & Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  { id: 'articles', label: 'Articles CMS', shortLabel: 'Articles', icon: BookOpen },
  { id: 'quizzes', label: 'Quiz Questions', shortLabel: 'Quizzes', icon: ClipboardCheck },
  { id: 'categories', label: 'Learning Categories', shortLabel: 'Categories', icon: FolderKanban },
  { id: 'announcements', label: 'Announcements', shortLabel: 'Alerts', icon: Megaphone },
  { id: 'users', label: 'User Management', shortLabel: 'Users', icon: Users },
  { id: 'reports', label: 'Scam Reports Queue', shortLabel: 'Reports', icon: ShieldAlert },
];

export function AdminDashboardPage({
  authReady,
  isAdmin,
  isSignedIn,
  userEmail,
  currentUserUid,
  adminReports,
  adminProfiles,
  adminQuizResults,
  cmsArticles,
  cmsQuizQuestions,
  cmsCategories,
  announcements,
  onSignIn,
  onNavigate,
  onUpdateReport,
  onUpdateUserAdmin,
  onCreateArticle,
  onUpdateArticle,
  onDeleteArticle,
  onCreateQuizQuestion,
  onUpdateQuizQuestion,
  onDeleteQuizQuestion,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  onCreateAnnouncement,
  onUpdateAnnouncement,
  onDeleteAnnouncement,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Report triage state
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');
  const [queryText, setQueryText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<ReportStatus>('under_review');
  const [severityDraft, setSeverityDraft] = useState<ThreatSeverity>('high');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  const filteredReports = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return adminReports.filter((r) => {
      const statusOk = statusFilter === 'all' || r.status === statusFilter;
      const textOk =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.referenceCode.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);
      return statusOk && textOk;
    });
  }, [adminReports, statusFilter, queryText]);

  const beginEdit = (r: ScamReportRecord) => {
    if (!r.id || !isAdmin) return;
    setEditingId(r.id);
    setNoteDraft(r.adminNote || '');
    setStatusDraft(r.status);
    setSeverityDraft(r.severity);
    setFeedback(null);
    setReportError(null);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      await onUpdateReport(editingId, {
        status: statusDraft,
        severity: severityDraft,
        adminNote: noteDraft.slice(0, LIMITS.ADMIN_NOTE_MAX),
      });
      setEditingId(null);
      setFeedback('Report triage update saved.');
      setTimeout(() => setFeedback(null), 2500);
    } catch {
      setReportError('Could not save triage update. Confirm administrator permissions.');
    }
  };

  // Strict RBAC Gate 1: Auth still resolving
  if (!authReady) {
    return (
      <div className="space-y-6 pb-12" aria-busy="true">
        <div className="h-24 animate-pulse rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-28 animate-pulse rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
          <div className="h-28 animate-pulse rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
          <div className="h-28 animate-pulse rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
        </div>
      </div>
    );
  }

  // Strict RBAC Gate 2: Not signed in (never leak any admin data or sample tables)
  if (!isSignedIn) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <GlassCard className="p-8 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-[var(--cs-ink)]">Administrator Sign-In Required</h1>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
              The CyberShield Admin Dashboard is restricted to verified administrator accounts. Sign in with an authorized account to manage analytics, learning content, users, and triage reports.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Sign In with Google
            </button>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-5 py-2.5 text-sm font-medium text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] whitespace-nowrap shrink-0"
            >
              Sign In with Email
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-5 py-2.5 text-sm font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              Return Home
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  // Strict RBAC Gate 3: Signed in, but not authorized administrator
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <GlassCard className="p-8 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-[var(--cs-ink)]">
              Access Denied — Administrator Role Required
            </h1>
            <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
              Your current account{userEmail ? ` (${userEmail})` : ''} does not have verified administrator privileges. Database security rules block unauthorized reads and writes to protected admin collections.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              Go to My Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-5 py-2.5 text-sm font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              Return Home
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const activeCmsCount = {
    articles: cmsArticles.length,
    questions: cmsQuizQuestions.length,
    categories: cmsCategories.length,
    activeAnnouncements: announcements.filter((a) => a.active).length,
  };

  return (
    <div className="space-y-6 pb-12">
      <SectionHeader
        kicker="Role-Verified Administrator Console"
        title="Admin Dashboard"
        description="Manage platform analytics, awareness content, quiz banks, registered users, and live scam report triage."
        action={
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-sage-deep)] whitespace-nowrap shrink-0">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Admin Verified{userEmail ? ` · ${userEmail}` : ''}
          </span>
        }
      />

      {/* Mobile horizontal tab navigation */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex gap-2 overflow-x-auto pb-1 lg:hidden"
      >
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                  : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {item.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Desktop Collapsible Sub-Sidebar + Content Workspace */}
      <div className="flex items-start gap-6">
        <aside
          aria-label="Admin workspace navigation"
          className={`hidden lg:flex shrink-0 flex-col rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] p-3 transition-[width] duration-200 ${
            sidebarCollapsed ? 'w-16' : 'w-60'
          }`}
        >
          <div className={`mb-2 flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between px-2'}`}>
            {!sidebarCollapsed && (
              <span className="text-[11px] font-semibold tracking-wide text-[var(--cs-muted)]">
                Admin Modules
              </span>
            )}
            <button
              type="button"
              aria-label={sidebarCollapsed ? 'Expand admin sidebar' : 'Collapse admin sidebar'}
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="rounded-lg p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav className="space-y-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={sidebarCollapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    sidebarCollapsed ? 'justify-center' : ''
                  } ${
                    active
                      ? 'bg-[var(--cs-sage-soft)] text-[var(--cs-bronze-deep)] border border-[var(--cs-bronze)]'
                      : 'border border-transparent text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-[var(--cs-bronze-deep)]' : 'text-[var(--cs-muted)]'}`}
                    aria-hidden="true"
                  />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Panel */}
        <div className="min-w-0 flex-1 space-y-6">
          {activeTab === 'analytics' && (
            <AdminAnalyticsView
              profiles={adminProfiles}
              quizResults={adminQuizResults}
              reports={adminReports}
              cmsCounts={activeCmsCount}
            />
          )}

          {(activeTab === 'articles' ||
            activeTab === 'quizzes' ||
            activeTab === 'categories' ||
            activeTab === 'announcements') && (
            <AdminContentManager
              section={activeTab}
              articles={cmsArticles}
              quizQuestions={cmsQuizQuestions}
              categories={cmsCategories}
              announcements={announcements}
              onCreateArticle={onCreateArticle}
              onUpdateArticle={onUpdateArticle}
              onDeleteArticle={onDeleteArticle}
              onCreateQuizQuestion={onCreateQuizQuestion}
              onUpdateQuizQuestion={onUpdateQuizQuestion}
              onDeleteQuizQuestion={onDeleteQuizQuestion}
              onCreateCategory={onCreateCategory}
              onUpdateCategory={onUpdateCategory}
              onDeleteCategory={onDeleteCategory}
              onCreateAnnouncement={onCreateAnnouncement}
              onUpdateAnnouncement={onUpdateAnnouncement}
              onDeleteAnnouncement={onDeleteAnnouncement}
            />
          )}

          {activeTab === 'users' && (
            <AdminUserManager
              profiles={adminProfiles}
              quizResults={adminQuizResults}
              currentUserUid={currentUserUid}
              onUpdateUser={onUpdateUserAdmin}
            />
          )}

          {activeTab === 'reports' && (
            <GlassCard className="space-y-5 p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[var(--cs-ink)]">
                    Scam Report Triage Queue ({filteredReports.length})
                  </h2>
                  <p className="text-xs text-[var(--cs-muted)]">
                    Live citizen submissions stored in Firestore for review and status updates.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--cs-muted)]"
                      aria-hidden="true"
                    />
                    <label htmlFor="admin-report-search" className="sr-only">
                      Search reports
                    </label>
                    <input
                      id="admin-report-search"
                      type="text"
                      value={queryText}
                      onChange={(e) => setQueryText(e.target.value)}
                      placeholder="Search reference or title..."
                      className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-1 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] p-1">
                    {(['all', 'submitted', 'under_review', 'resolved'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 capitalize ${
                          statusFilter === st
                            ? 'bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                            : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {feedback && (
                <div className="flex items-center gap-2 rounded-lg border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] px-3 py-2 text-xs text-[var(--cs-sage-deep)]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{feedback}</span>
                </div>
              )}
              {reportError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-3 py-2 text-xs text-[var(--cs-danger)]"
                >
                  {reportError}
                </div>
              )}

              {filteredReports.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--cs-border)] p-6 text-center text-xs text-[var(--cs-muted)]">
                  No scam reports match the current filter.
                </p>
              ) : (
                <div className="divide-y divide-[var(--cs-border)]">
                  {filteredReports.map((report) => {
                    const isEditing = editingId === report.id;
                    return (
                      <div key={report.id || report.referenceCode} className="space-y-3 py-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="max-w-2xl space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cs-muted)]">
                              <span className="font-mono text-[var(--cs-bronze-deep)]">{report.referenceCode}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">{report.category.replace('_', ' ')}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">{report.channel.replace('_', ' ')}</span>
                            </div>
                            <p className="text-sm font-semibold text-[var(--cs-ink)]">{report.title}</p>
                            <p className="text-xs text-[var(--cs-muted)]">{report.description}</p>
                            {report.adminNote && !isEditing && (
                              <p className="text-xs text-[var(--cs-bronze-deep)]">Admin note: {report.adminNote}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <RiskIndicator
                              severity={report.severity}
                              labelOverride={report.status
                                .split('_')
                                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                                .join(' ')}
                            />
                            {report.id && (
                              <button
                                type="button"
                                onClick={() => beginEdit(report)}
                                className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-1.5 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                              >
                                Manage
                              </button>
                            )}
                          </div>
                        </div>

                        {isEditing && (
                          <div className="grid gap-3 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-surface)] p-4 sm:grid-cols-12">
                            <div className="space-y-1 sm:col-span-3">
                              <label htmlFor="triage-status" className="text-[11px] text-[var(--cs-muted)]">
                                Status
                              </label>
                              <select
                                id="triage-status"
                                value={statusDraft}
                                onChange={(e) => setStatusDraft(e.target.value as ReportStatus)}
                                className="w-full rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] px-2.5 py-1.5 text-xs text-[var(--cs-ink)]"
                              >
                                <option value="submitted">Submitted</option>
                                <option value="under_review">Under Review</option>
                                <option value="resolved">Resolved</option>
                              </select>
                            </div>
                            <div className="space-y-1 sm:col-span-3">
                              <label htmlFor="triage-severity" className="text-[11px] text-[var(--cs-muted)]">
                                Severity
                              </label>
                              <select
                                id="triage-severity"
                                value={severityDraft}
                                onChange={(e) => setSeverityDraft(e.target.value as ThreatSeverity)}
                                className="w-full rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] px-2.5 py-1.5 text-xs text-[var(--cs-ink)]"
                              >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="critical">Critical</option>
                              </select>
                            </div>
                            <div className="space-y-1 sm:col-span-6">
                              <label htmlFor="triage-note" className="text-[11px] text-[var(--cs-muted)]">
                                Admin Note
                              </label>
                              <input
                                id="triage-note"
                                type="text"
                                maxLength={LIMITS.ADMIN_NOTE_MAX}
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                                placeholder="Internal triage or bulletin note..."
                                className="w-full rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] px-3 py-1.5 text-xs text-[var(--cs-ink)]"
                              />
                            </div>
                            <div className="flex items-center gap-2 pt-1 sm:col-span-12">
                              <button
                                type="button"
                                onClick={saveEdit}
                                className="rounded-lg bg-[var(--cs-ink)] px-3.5 py-1.5 text-xs font-medium text-[var(--cs-bg)] hover:opacity-90"
                              >
                                Save Triage
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="rounded-lg border border-[var(--cs-border)] px-3.5 py-1.5 text-xs text-[var(--cs-muted)] hover:bg-[var(--cs-surface)]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
