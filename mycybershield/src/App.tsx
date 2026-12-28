import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  Home,
  LayoutDashboard,
  LogIn,
  MailWarning,
  Megaphone,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PhoneOff,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Siren,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import {
  auth,
  authFetch,
  buildDefaultProfile,
  checkUserIsAdmin,
  createAnnouncement,
  createCmsArticle,
  createCmsCategory,
  createCmsQuizQuestion,
  createScamReport,
  deleteAnnouncement,
  deleteCmsArticle,
  deleteCmsCategory,
  deleteCmsQuizQuestion,
  deleteSelfAssessment,
  ensureUserProfile,
  fetchAllProfilesForAdmin,
  fetchAllQuizResultsForAdmin,
  fetchAllScamReportsForAdmin,
  fetchAnnouncements,
  fetchCmsArticles,
  fetchCmsCategories,
  fetchCmsQuizQuestions,
  fetchMyQuizResults,
  fetchMyScamReports,
  fetchMySelfAssessments,
  fetchMyThreatHistory,
  isPasswordProviderUser,
  recordQuizResult,
  recordThreatAnalysis,
  resendVerificationEmail,
  saveSelfAssessment,
  saveUserProgress,
  signInWithGoogleAccount,
  signOutAccount,
  testConnection,
  updateAnnouncement,
  updateCmsArticle,
  updateCmsCategory,
  updateCmsQuizQuestion,
  updateCurrentUserDisplayName,
  updateScamReportAdmin,
  updateUserAdminControls,
} from './lib/firebase';
import type {
  AnnouncementRecord,
  CmsArticleRecord,
  CmsCategoryRecord,
  CmsQuizQuestionRecord,
  QuizResultRecord,
  ReportStatus,
  RouteId,
  ScamReportRecord,
  SelfAssessmentRecord,
  SqlAccountBundle,
  ThreatAnalysisResponse,
  ThreatHistoryRecord,
  ThreatSeverity,
  UserProfileData,
} from './types/cybershield';
import {
  computeLevelFromXp,
  computeUnlockedBadgeIds,
  isSafeHttpUrl,
} from './utils/security';
import { EMERGENCY_HELPLINES } from './data/cybershieldData';
import { ErrorBoundary } from './components/CyberUI';
import { CyberBotWidget } from './components/CyberBotWidget';
import { EmergencySupportBar } from './components/EmergencySupportBar';
import {
  AccessibilityProvider,
  AccessibilityToolbar,
  useAccessibility,
} from './context/AccessibilityContext';
import {
  URGENT_POPUP_STORAGE_KEY,
  UrgentReportingModal,
} from './components/reporting/UrgentReportingModal';
import type { IncidentCategoryId } from './data/incidentRoutingData';
import { HomePage } from './pages/HomePage';

const PhishingPage = lazy(() =>
  import('./pages/PhishingPage').then((m) => ({ default: m.PhishingPage }))
);
const DigitalArrestPage = lazy(() =>
  import('./pages/DigitalArrestPage').then((m) => ({ default: m.DigitalArrestPage }))
);
const MaliciousAppsPage = lazy(() =>
  import('./pages/MaliciousAppsPage').then((m) => ({ default: m.MaliciousAppsPage }))
);
import type { ThreatCentreTab } from './pages/AiDetectorPage';
const AiDetectorPage = lazy(() =>
  import('./pages/AiDetectorPage').then((m) => ({ default: m.AiDetectorPage }))
);
const QuizPage = lazy(() =>
  import('./pages/QuizPage').then((m) => ({ default: m.QuizPage }))
);
const ReportingPage = lazy(() =>
  import('./pages/ReportingPage').then((m) => ({ default: m.ReportingPage }))
);
const LearningHubPage = lazy(() =>
  import('./pages/LearningHubPage').then((m) => ({ default: m.LearningHubPage }))
);
const MyDashboardPage = lazy(() =>
  import('./pages/MyDashboardPage').then((m) => ({ default: m.MyDashboardPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SelfAssessmentPage = lazy(() =>
  import('./pages/SelfAssessmentPage').then((m) => ({ default: m.SelfAssessmentPage }))
);

const VALID_ROUTES = new Set<RouteId>([
  'home',
  'phishing',
  'digital-arrest',
  'malicious-apps',
  'ai-detector',
  'quiz',
  'self-assessment',
  'reporting',
  'learning-hub',
  'dashboard',
  'admin',
  'profile',
  'login',
  'register',
  'forgot-password',
  'reset-password',
]);

function readRouteFromUrl(): RouteId | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('route');
    if (requested && VALID_ROUTES.has(requested as RouteId)) {
      return requested as RouteId;
    }
  } catch {
    // Ignore URL parsing issues
  }
  return null;
}

function RouteFallback() {
  return (
    <div className="space-y-6 pb-12" role="status" aria-label="Loading page">
      <div className="h-24 animate-pulse rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-36 animate-pulse rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
        <div className="h-36 animate-pulse rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
        <div className="h-36 animate-pulse rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)]" />
      </div>
    </div>
  );
}

const SELF_ASSESSMENT_GUEST_KEY = 'cybershield_self_assessments_consent_v1';

function loadConsentGuestAssessments(): SelfAssessmentRecord[] {
  try {
    const raw = localStorage.getItem(SELF_ASSESSMENT_GUEST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((r): r is SelfAssessmentRecord => r && r.consentGiven === true)
      : [];
  } catch {
    return [];
  }
}

const LOCAL_STORAGE_KEY = 'cybershield_guest_state_v1';

interface GuestSnapshot {
  profile: UserProfileData;
  quizHistory: QuizResultRecord[];
  threatHistory: ThreatHistoryRecord[];
  reports: ScamReportRecord[];
}

function loadGuestSnapshot(): GuestSnapshot {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GuestSnapshot>;
      if (parsed.profile && typeof parsed.profile.xp === 'number') {
        return {
          profile: {
            ...buildDefaultProfile('guest-learner', 'Guest Learner'),
            ...parsed.profile,
          },
          quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
          threatHistory: Array.isArray(parsed.threatHistory) ? parsed.threatHistory : [],
          reports: Array.isArray(parsed.reports) ? parsed.reports : [],
        };
      }
    }
  } catch {
    // Ignore storage parse issues
  }
  return {
    profile: buildDefaultProfile('guest-learner', 'Guest Learner'),
    quizHistory: [],
    threatHistory: [],
    reports: [],
  };
}

const NAV_GROUPS: Array<{
  key: 'overview' | 'labs' | 'tools' | 'workspace';
  items: Array<{ id: RouteId; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    key: 'overview',
    items: [{ id: 'home', icon: Home }],
  },
  {
    key: 'labs',
    items: [
      { id: 'phishing', icon: MailWarning },
      { id: 'digital-arrest', icon: PhoneOff },
      { id: 'malicious-apps', icon: Smartphone },
    ],
  },
  {
    key: 'tools',
    items: [
      { id: 'ai-detector', icon: Sparkles },
      { id: 'quiz', icon: ClipboardCheck },
      { id: 'self-assessment', icon: SlidersHorizontal },
      { id: 'learning-hub', icon: BookOpen },
      { id: 'reporting', icon: ShieldAlert },
    ],
  },
  {
    key: 'workspace',
    items: [
      { id: 'dashboard', icon: LayoutDashboard },
      { id: 'profile', icon: UserCircle },
      { id: 'admin', icon: ShieldCheck },
    ],
  },
];

function CyberShieldApp() {
  const { t, stopSpeaking } = useAccessibility();
  const [activeRoute, setActiveRoute] = useState<RouteId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<'about' | 'contact' | 'privacy' | 'terms' | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: 'info' | 'success' | 'error' } | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const inFlightOpsRef = useRef<Set<string>>(new Set());

  const [guestInitial] = useState<GuestSnapshot>(() => loadGuestSnapshot());
  const [profile, setProfile] = useState<UserProfileData>(guestInitial.profile);
  const profileRef = useRef<UserProfileData>(guestInitial.profile);
  const [quizHistory, setQuizHistory] = useState<QuizResultRecord[]>(guestInitial.quizHistory);
  const quizHistoryRef = useRef<QuizResultRecord[]>(guestInitial.quizHistory);
  const [threatHistory, setThreatHistory] = useState<ThreatHistoryRecord[]>(
    guestInitial.threatHistory
  );
  const [reports, setReports] = useState<ScamReportRecord[]>(guestInitial.reports);

  const [adminReports, setAdminReports] = useState<ScamReportRecord[]>([]);
  const [adminProfiles, setAdminProfiles] = useState<UserProfileData[]>([]);
  const [adminQuizResults, setAdminQuizResults] = useState<QuizResultRecord[]>([]);
  const [cmsArticles, setCmsArticles] = useState<CmsArticleRecord[]>([]);
  const [cmsQuizQuestions, setCmsQuizQuestions] = useState<CmsQuizQuestionRecord[]>([]);
  const [cmsCategories, setCmsCategories] = useState<CmsCategoryRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [dismissedAnnouncementId, setDismissedAnnouncementId] = useState<string | null>(null);
  const [adminAccess, setAdminAccess] = useState(false);
  const [sqlBundle, setSqlBundle] = useState<SqlAccountBundle | null>(null);
  const [resetCode, setResetCode] = useState('');
  const [savedAssessments, setSavedAssessments] = useState<SelfAssessmentRecord[]>(() =>
    loadConsentGuestAssessments()
  );

  const [detectorPrefill, setDetectorPrefill] = useState<{ message: string; url: string }>({
    message: '',
    url: '',
  });
  const [detectorTab, setDetectorTab] = useState<ThreatCentreTab | undefined>(undefined);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cybershield_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [theme, setTheme] = useState<'ivory' | 'graphite'>(() => {
    try {
      return localStorage.getItem('cybershield_theme') === 'graphite' ? 'graphite' : 'ivory';
    } catch {
      return 'ivory';
    }
  });
  const [notifOpen, setNotifOpen] = useState(false);
  const [urgentPopupOpen, setUrgentPopupOpen] = useState(false);
  const [dontShowUrgentPopup, setDontShowUrgentPopup] = useState<boolean>(() => {
    try {
      return localStorage.getItem(URGENT_POPUP_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const urgentPopupAutoShownRef = useRef(false);
  const [reportingInitialCategory, setReportingInitialCategory] =
    useState<IncidentCategoryId | null>(null);
  const [reportingSelectionNonce, setReportingSelectionNonce] = useState(0);

  // Show the urgent reporting popup shortly after the landing page loads (once per session, respects dismissal preference)
  useEffect(() => {
    if (urgentPopupAutoShownRef.current || dontShowUrgentPopup) return;
    if (readRouteFromUrl()) {
      urgentPopupAutoShownRef.current = true;
      return;
    }
    if (activeRoute !== 'home') return;

    const timer = window.setTimeout(() => {
      if (urgentPopupAutoShownRef.current) return;
      urgentPopupAutoShownRef.current = true;
      setUrgentPopupOpen(true);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [activeRoute, dontShowUrgentPopup]);

  const handleToggleDontShowUrgentPopup = useCallback((value: boolean) => {
    setDontShowUrgentPopup(value);
    try {
      if (value) {
        localStorage.setItem(URGENT_POPUP_STORAGE_KEY, 'true');
      } else {
        localStorage.removeItem(URGENT_POPUP_STORAGE_KEY);
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('cybershield_theme', theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('cybershield_sidebar_collapsed', String(sidebarCollapsed));
    } catch {
      // Ignore storage error
    }
  }, [sidebarCollapsed]);

  const showToast = useCallback((msg: string, tone: 'info' | 'success' | 'error' = 'info') => {
    setToast({ message: msg, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.message === msg ? null : prev));
    }, 3400);
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('Connection restored. Cloud sync is ready.', 'success');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('You appear to be offline. Changes will stay on this device until reconnected.', 'error');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  // Persist guest snapshot in localStorage when signed out
  useEffect(() => {
    if (!authReady || user) return;
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({ profile, quizHistory, threatHistory, reports })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [authReady, user, profile, quizHistory, threatHistory, reports]);

  // Detect email reset links (?mode=resetPassword&oobCode=...) or explicit route queries & sync Back/Forward navigation
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get('mode');
      const oobCode = params.get('oobCode');

      if (mode === 'resetPassword' && oobCode) {
        setResetCode(oobCode);
        setActiveRoute('reset-password');
      } else {
        const initialRoute = readRouteFromUrl();
        if (initialRoute) {
          setActiveRoute(initialRoute);
        }
      }
    } catch {
      // Ignore URL parsing issues
    }

    const handlePopState = (event: PopStateEvent) => {
      stopSpeaking();
      const stateRoute = event.state?.route as RouteId | undefined;
      if (stateRoute && VALID_ROUTES.has(stateRoute)) {
        setActiveRoute(stateRoute);
        return;
      }
      setActiveRoute(readRouteFromUrl() || 'home');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [stopSpeaking]);

  // Keep browser document title aligned with active view
  useEffect(() => {
    const title = t.routeTitles[activeRoute];
    document.title =
      title && title !== 'CyberShield'
        ? `${title} — CyberShield`
        : 'CyberShield — Cybersecurity Awareness Platform';
  }, [activeRoute, t.routeTitles]);

  // Allow closing footer info dialog with Escape
  useEffect(() => {
    if (!infoModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setInfoModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoModal]);

  const refreshSqlBundle = useCallback(async () => {
    try {
      const res = await authFetch('/api/account/me');
      if (res.status === 204 || !res.ok) return;
      const bundle = (await res.json()) as SqlAccountBundle;
      setSqlBundle(bundle);
    } catch {
      // Non-blocking SQL sync
    }
  }, []);

  // Initial Firestore connectivity probe, public announcements & Auth listener
  useEffect(() => {
    void testConnection();
    void fetchAnnouncements()
      .then((list) => setAnnouncements(list))
      .catch(() => {
        // Non-blocking public read
      });

    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (!currentUser) {
        const guest = loadGuestSnapshot();
        profileRef.current = guest.profile;
        setProfile(guest.profile);
        quizHistoryRef.current = guest.quizHistory;
        setQuizHistory(guest.quizHistory);
        setThreatHistory(guest.threatHistory);
        setReports(guest.reports);
        setAdminAccess(false);
        setAdminReports([]);
        setAdminProfiles([]);
        setAdminQuizResults([]);
        setCmsArticles([]);
        setCmsQuizQuestions([]);
        setCmsCategories([]);
        setSqlBundle(null);
        setSavedAssessments(loadConsentGuestAssessments());
        setAuthReady(true);
        return;
      }

      try {
        const loadedProfile = await ensureUserProfile(currentUser);
        profileRef.current = loadedProfile;
        setProfile(loadedProfile);

        const [myQuizzes, myThreats, myReports, myAssessments, hasAdmin] = await Promise.all([
          fetchMyQuizResults(currentUser.uid),
          fetchMyThreatHistory(currentUser.uid),
          fetchMyScamReports(currentUser.uid),
          fetchMySelfAssessments(currentUser.uid).catch(() => [] as SelfAssessmentRecord[]),
          checkUserIsAdmin(currentUser),
        ]);
        quizHistoryRef.current = myQuizzes;
        setQuizHistory(myQuizzes);
        setThreatHistory(myThreats);
        setReports(myReports);
        setSavedAssessments(myAssessments);
        setAdminAccess(hasAdmin);
        void refreshSqlBundle();

        if (hasAdmin) {
          const [allReports, allProfiles, allQuizzes, articles, quizQs, cats, anns] =
            await Promise.all([
              fetchAllScamReportsForAdmin(),
              fetchAllProfilesForAdmin(),
              fetchAllQuizResultsForAdmin(),
              fetchCmsArticles(),
              fetchCmsQuizQuestions(),
              fetchCmsCategories(),
              fetchAnnouncements(),
            ]);
          setAdminReports(allReports);
          setAdminProfiles(allProfiles);
          setAdminQuizResults(allQuizzes);
          setCmsArticles(articles);
          setCmsQuizQuestions(quizQs);
          setCmsCategories(cats);
          setAnnouncements(anns);
        } else {
          setAdminReports([]);
          setAdminProfiles([]);
          setAdminQuizResults([]);
          setCmsArticles([]);
          setCmsQuizQuestions([]);
          setCmsCategories([]);
        }
      } catch (err) {
        console.error('Failed loading user data:', err);
        showToast('Could not sync some cloud records. Please retry shortly.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, [showToast, refreshSqlBundle]);

  const navigate = useCallback((route: RouteId) => {
    stopSpeaking();
    setActiveRoute(route);
    setMobileMenuOpen(false);
    try {
      const url = new URL(window.location.href);
      if (route === 'home') {
        url.searchParams.delete('route');
      } else {
        url.searchParams.set('route', route);
      }
      if (route !== 'reset-password') {
        url.searchParams.delete('mode');
        url.searchParams.delete('oobCode');
      }
      const nextRelative = `${url.pathname}${url.search}${url.hash}`;
      const currentRelative = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (nextRelative !== currentRelative) {
        window.history.pushState({ route }, '', nextRelative);
      }
    } catch {
      // Ignore history API errors in restricted contexts
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stopSpeaking]);

  const persistProfileUpdate = useCallback(
    async (updater: (prev: UserProfileData) => UserProfileData, toastMessage?: string) => {
      const updated = updater(profileRef.current);
      const earnedBadges = Array.from(
        new Set([
          ...(updated.earnedBadges || []),
          ...computeUnlockedBadgeIds(updated, quizHistoryRef.current),
        ])
      );
      const nextSnapshot: UserProfileData = { ...updated, earnedBadges };
      profileRef.current = nextSnapshot;
      setProfile(nextSnapshot);

      if (toastMessage) showToast(toastMessage);

      if (user) {
        try {
          await saveUserProgress(user.uid, nextSnapshot, quizHistoryRef.current);
        } catch {
          showToast('Progress saved locally; cloud sync will retry next save.');
        }
      }
    },
    [user, showToast]
  );

  const handleSignIn = async (): Promise<boolean> => {
    try {
      await signInWithGoogleAccount();
      showToast('Signed in with Google. Progress synced.');
      return true;
    } catch {
      showToast('Sign-in was canceled or blocked. Please try again.');
      return false;
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutAccount();
      setSqlBundle(null);
      showToast('Signed out cleanly.');
    } catch {
      showToast('Unable to sign out right now.');
    }
  };

  const syncProgressToSql = useCallback(
    async (itemType: string, itemId: string, xpEarned: number) => {
      if (!auth.currentUser || !isOnline) return;
      const opKey = `progress:${itemType}:${itemId}`;
      if (inFlightOpsRef.current.has(opKey)) return;
      inFlightOpsRef.current.add(opKey);
      try {
        const res = await authFetch('/api/account/progress', {
          method: 'POST',
          body: JSON.stringify({
            itemType,
            itemId,
            completionStatus: 'completed',
            progressPercentage: 100,
            xpEarned,
            unlockedBadges: computeUnlockedBadgeIds(profileRef.current, quizHistoryRef.current),
          }),
        });
        if (res.status === 204) {
          return;
        }
        if (res.ok) {
          const bundle = (await res.json()) as SqlAccountBundle;
          setSqlBundle(bundle);
        } else {
          showToast('Progress saved locally; cloud sync will retry shortly.', 'error');
        }
      } catch {
        showToast('Could not reach the server to sync progress.', 'error');
      } finally {
        inFlightOpsRef.current.delete(opKey);
      }
    },
    [isOnline, showToast]
  );

  const handleCompletePhishing = (exerciseId: string, xpEarned: number) => {
    const alreadyDone = profileRef.current.completedPhishingIds.includes(exerciseId);
    const delta = alreadyDone ? 5 : xpEarned;
    void persistProfileUpdate(
      (prev) => ({
        ...prev,
        xp: prev.xp + delta,
        completedPhishingIds: prev.completedPhishingIds.includes(exerciseId)
          ? prev.completedPhishingIds
          : [...prev.completedPhishingIds, exerciseId],
      }),
      `Phishing drill saved (+${delta} XP)`
    );
    void syncProgressToSql('phishing', exerciseId, delta);
  };

  const handleCompleteSimulation = (simulationId: string, xpEarned: number) => {
    const alreadyDone = profileRef.current.completedSimulationIds.includes(simulationId);
    const delta = alreadyDone ? 10 : xpEarned;
    void persistProfileUpdate((prev) => {
      const done = prev.completedSimulationIds.includes(simulationId);
      return {
        ...prev,
        xp: prev.xp + (done ? 10 : xpEarned),
        completedSimulationIds: done
          ? prev.completedSimulationIds
          : [...prev.completedSimulationIds, simulationId],
      };
    }, 'Call simulation recorded.');
    void syncProgressToSql('simulation', simulationId, delta);
  };

  const handleCompleteAppAudit = (appId: string, xpEarned: number) => {
    const alreadyDone = profileRef.current.completedAppAuditIds.includes(appId);
    const delta = alreadyDone ? 5 : xpEarned;
    void persistProfileUpdate((prev) => {
      const done = prev.completedAppAuditIds.includes(appId);
      return {
        ...prev,
        xp: prev.xp + (done ? 5 : xpEarned),
        completedAppAuditIds: done
          ? prev.completedAppAuditIds
          : [...prev.completedAppAuditIds, appId],
      };
    }, 'App permission audit saved.');
    void syncProgressToSql('app_audit', appId, delta);
  };

  const handleCompleteArticle = (articleId: string, xpEarned: number) => {
    const alreadyDone = profileRef.current.completedArticleIds.includes(articleId);
    void persistProfileUpdate((prev) => {
      if (prev.completedArticleIds.includes(articleId)) return prev;
      return {
        ...prev,
        xp: prev.xp + xpEarned,
        completedArticleIds: [...prev.completedArticleIds, articleId],
      };
    }, `Guide marked complete (+${xpEarned} XP)`);
    if (!alreadyDone) {
      void syncProgressToSql('article', articleId, xpEarned);
    }
  };

  const handleSaveQuizResult = async (
    payload: Omit<QuizResultRecord, 'id' | 'ownerUid' | 'createdAt'>
  ) => {
    const opKey = `quiz:${payload.category}:${payload.score}:${payload.total}:${payload.durationSeconds}`;
    if (inFlightOpsRef.current.has(opKey)) return;
    inFlightOpsRef.current.add(opKey);
    try {
      let localEntry: QuizResultRecord = {
        ...payload,
        ownerUid: user?.uid || 'guest-learner',
        createdAt: Date.now(),
      };

      const nextHistoryPreview = [localEntry, ...quizHistoryRef.current].slice(0, 20);
      const nextBadges = computeUnlockedBadgeIds(
        {
          ...profileRef.current,
          xp: profileRef.current.xp + payload.xpEarned,
          quizzesTaken: profileRef.current.quizzesTaken + 1,
          bestQuizPercent: Math.max(profileRef.current.bestQuizPercent, payload.percent),
        },
        nextHistoryPreview
      );

      if (user && isOnline) {
        try {
          localEntry = await recordQuizResult(user.uid, payload);
        } catch {
          showToast('Quiz scored! Cloud history sync encountered an issue.', 'error');
        }
        try {
          const res = await authFetch('/api/account/quiz-results', {
            method: 'POST',
            body: JSON.stringify({ ...payload, unlockedBadges: nextBadges }),
          });
          if (res.status === 204) {
            return;
          }
          if (res.ok) {
            const bundle = (await res.json()) as SqlAccountBundle;
            setSqlBundle(bundle);
          } else {
            showToast('Quiz recorded locally, but database sync failed.', 'error');
          }
        } catch {
          showToast('Network issue while saving quiz result.', 'error');
        }
      } else if (user && !isOnline) {
        showToast('Offline: quiz result saved temporarily on this device.', 'error');
      }

      const nextHistory = [localEntry, ...quizHistoryRef.current].slice(0, 20);
      quizHistoryRef.current = nextHistory;
      setQuizHistory(nextHistory);
      await persistProfileUpdate(
        (prev) => ({
          ...prev,
          xp: prev.xp + payload.xpEarned,
          streakDays: Math.max(1, prev.streakDays),
          quizzesTaken: prev.quizzesTaken + 1,
          bestQuizPercent: Math.max(prev.bestQuizPercent, payload.percent),
        }),
        `Quiz complete: ${payload.percent}% (+${payload.xpEarned} XP)`
      );
    } finally {
      inFlightOpsRef.current.delete(opKey);
    }
  };

  const handleSaveThreatAnalysis = async (
    inputType: 'message' | 'url' | 'combined',
    analysis: ThreatAnalysisResponse
  ) => {
    let entry: ThreatHistoryRecord = {
      ownerUid: user?.uid || 'guest-learner',
      inputType,
      redactedPreview: analysis.redactedPreview,
      riskLevel: analysis.riskLevel,
      riskScore: analysis.riskScore,
      threatCategory: analysis.threatCategory,
      summary: analysis.summary,
      createdAt: Date.now(),
    };

    if (user) {
      try {
        entry = await recordThreatAnalysis(user.uid, inputType, analysis);
      } catch {
        // Keep in local state cleanly
      }
    }
    setThreatHistory((prev) => [entry, ...prev].slice(0, 20));
  };

  const handleSubmitReport = async (
    payload: Omit<
      ScamReportRecord,
      'id' | 'reporterUid' | 'status' | 'adminNote' | 'createdAt' | 'updatedAt'
    >
  ): Promise<ScamReportRecord> => {
    let saved: ScamReportRecord;
    if (user) {
      saved = await createScamReport(user.uid, payload);
      if (adminAccess) {
        setAdminReports((prev) => [saved, ...prev]);
      }
    } else {
      saved = {
        ...payload,
        id: `local-${Date.now()}`,
        reporterUid: 'guest-learner',
        status: 'submitted',
        adminNote: '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
    }

    setReports((prev) => [saved, ...prev].slice(0, 30));
    showToast(`Personal draft ${saved.referenceCode} saved.`);
    return saved;
  };

  const handleUpdateAdminReport = async (
    reportId: string,
    updates: { status: ReportStatus; severity: ThreatSeverity; adminNote: string }
  ) => {
    await updateScamReportAdmin(reportId, updates);
    const applyUpdate = (list: ScamReportRecord[]) =>
      list.map((r) =>
        r.id === reportId
          ? { ...r, status: updates.status, severity: updates.severity, adminNote: updates.adminNote }
          : r
      );
    setAdminReports(applyUpdate);
    setReports(applyUpdate);
  };

  const handleUpdateUserAdmin = async (
    uid: string,
    updates: { role?: 'citizen' | 'admin'; accountStatus?: 'active' | 'suspended' }
  ) => {
    await updateUserAdminControls(uid, updates);
    setAdminProfiles((prev) =>
      prev.map((p) => (p.uid === uid ? { ...p, ...updates } : p))
    );
  };

  const handleCreateArticle = async (
    data: Omit<CmsArticleRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) throw new Error('Not authenticated');
    if (!isOnline) throw new Error('You appear to be offline. Reconnect to publish articles.');
    const created = await createCmsArticle(user.uid, data);
    setCmsArticles((prev) => [created, ...prev]);
    try {
      await authFetch('/api/admin/articles', {
        method: 'POST',
        body: JSON.stringify({
          slug: created.id,
          title: data.title,
          category: data.category,
          level: data.level,
          summary: data.summary,
          content: data.body,
          readingTime: data.readMinutes,
        }),
      });
    } catch {
      // Primary CMS saved; SQL mirror will retry on next update
    }
    showToast('Article published.', 'success');
  };

  const handleUpdateArticle = async (
    id: string,
    data: Omit<CmsArticleRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!isOnline) throw new Error('You appear to be offline. Reconnect to update articles.');
    await updateCmsArticle(id, data);
    setCmsArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...data, updatedAt: Date.now() } : a))
    );
    try {
      await authFetch('/api/admin/articles', {
        method: 'POST',
        body: JSON.stringify({
          slug: id,
          title: data.title,
          category: data.category,
          level: data.level,
          summary: data.summary,
          content: data.body,
          readingTime: data.readMinutes,
        }),
      });
    } catch {
      // Non-blocking SQL mirror update
    }
    showToast('Article updated.', 'success');
  };

  const handleDeleteArticle = async (id: string) => {
    if (!isOnline) throw new Error('You appear to be offline. Reconnect to delete articles.');
    await deleteCmsArticle(id);
    setCmsArticles((prev) => prev.filter((a) => a.id !== id));
    try {
      await authFetch(`/api/admin/articles/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
    } catch {
      // Non-blocking SQL mirror delete
    }
    showToast('Article deleted.', 'success');
  };

  const handleCreateQuizQuestion = async (
    data: Omit<CmsQuizQuestionRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) throw new Error('Not authenticated');
    const created = await createCmsQuizQuestion(user.uid, data);
    setCmsQuizQuestions((prev) => [created, ...prev]);
  };

  const handleUpdateQuizQuestion = async (
    id: string,
    data: Omit<CmsQuizQuestionRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => {
    await updateCmsQuizQuestion(id, data);
    setCmsQuizQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...data, updatedAt: Date.now() } : q))
    );
  };

  const handleDeleteQuizQuestion = async (id: string) => {
    await deleteCmsQuizQuestion(id);
    setCmsQuizQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleCreateCategory = async (
    data: Omit<CmsCategoryRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) throw new Error('Not authenticated');
    const created = await createCmsCategory(user.uid, data);
    setCmsCategories((prev) => [created, ...prev]);
  };

  const handleUpdateCategory = async (
    id: string,
    data: Omit<CmsCategoryRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => {
    await updateCmsCategory(id, data);
    setCmsCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...data, updatedAt: Date.now() } : c))
    );
  };

  const handleDeleteCategory = async (id: string) => {
    await deleteCmsCategory(id);
    setCmsCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const handleCreateAnnouncement = async (
    data: Omit<AnnouncementRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) throw new Error('Not authenticated');
    const created = await createAnnouncement(user.uid, data);
    setAnnouncements((prev) => [created, ...prev]);
  };

  const handleUpdateAnnouncement = async (
    id: string,
    data: Omit<AnnouncementRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => {
    await updateAnnouncement(id, data);
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...data, updatedAt: Date.now() } : a))
    );
  };

  const handleDeleteAnnouncement = async (id: string) => {
    await deleteAnnouncement(id);
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const handleUpdateDisplayName = (name: string) => {
    void persistProfileUpdate((prev) => ({ ...prev, displayName: name }));
    if (user) {
      void authFetch('/api/account/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName: name }),
      })
        .then(async (res) => {
          if (res.ok && res.status !== 204) {
            const bundle = (await res.json()) as SqlAccountBundle;
            setSqlBundle(bundle);
          }
        })
        .catch(() => {
          // Non-blocking SQL sync
        });
    }
  };

  const handleUpdateFullName = async (fullName: string) => {
    if (!user) return;
    await updateCurrentUserDisplayName(fullName);
    const res = await authFetch('/api/account/profile', {
      method: 'PATCH',
      body: JSON.stringify({ fullName }),
    });
    if (!res.ok) {
      throw new Error('Could not save profile changes.');
    }
    if (res.status !== 204) {
      const bundle = (await res.json()) as SqlAccountBundle;
      setSqlBundle(bundle);
    }
    await persistProfileUpdate((prev) => ({ ...prev, displayName: fullName }), 'Profile updated.');
  };

  const handleResendVerification = async () => {
    await resendVerificationEmail();
    showToast('Verification email sent. Please check your inbox.');
  };

  const handleToggleBookmark = (
    article: { id: string; title: string; category: string },
    saved: boolean
  ) => {
    if (!user) return;
    if (!isOnline) {
      showToast('Offline: bookmark saved on this device until reconnected.', 'error');
      return;
    }
    const opKey = `bookmark:${article.id}`;
    if (inFlightOpsRef.current.has(opKey)) return;
    inFlightOpsRef.current.add(opKey);
    if (saved) {
      void authFetch('/api/account/bookmarks', {
        method: 'POST',
        body: JSON.stringify({
          articleId: article.id,
          title: article.title,
          category: article.category,
        }),
      })
        .then(async (res) => {
          if (res.status === 204) {
            showToast('Bookmark saved on this device.', 'success');
          } else if (res.ok) {
            const bundle = (await res.json()) as SqlAccountBundle;
            setSqlBundle(bundle);
            showToast('Article bookmarked.', 'success');
          } else {
            showToast('Could not save bookmark right now.', 'error');
          }
        })
        .catch(() => {
          showToast('Network error while saving bookmark.', 'error');
        })
        .finally(() => {
          inFlightOpsRef.current.delete(opKey);
        });
    } else {
      inFlightOpsRef.current.delete(opKey);
      void handleRemoveBookmark(article.id);
    }
  };

  const handleRemoveBookmark = async (articleId: string) => {
    if (!user) return;
    if (!isOnline) {
      showToast('You appear to be offline. Reconnect to remove bookmarks.', 'error');
      return;
    }
    const opKey = `bookmark-del:${articleId}`;
    if (inFlightOpsRef.current.has(opKey)) return;
    inFlightOpsRef.current.add(opKey);
    try {
      const res = await authFetch(`/api/account/bookmarks/${encodeURIComponent(articleId)}`, {
        method: 'DELETE',
      });
      if (res.status === 204) {
        showToast('Bookmark removed.', 'success');
      } else if (res.ok) {
        const bundle = (await res.json()) as SqlAccountBundle;
        setSqlBundle(bundle);
        showToast('Bookmark removed.', 'success');
      } else {
        showToast('Could not remove bookmark right now.', 'error');
      }
    } catch {
      showToast('Could not remove bookmark right now.', 'error');
    } finally {
      inFlightOpsRef.current.delete(opKey);
    }
  };

  const handleAuthSuccess = () => {
    showToast('Welcome to CyberShield!');
    navigate('dashboard');
  };

  const liveAnnouncement = announcements.find(
    (a) => a.active && a.id !== dismissedAnnouncementId
  );

  const levelInfo = computeLevelFromXp(profile.xp);

  const activeAnnouncements = announcements.filter((a) => a.active);

  const renderSidebar = (collapsed: boolean) => (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="space-y-6 min-h-0 overflow-y-auto">
        {/* Brand + Collapse Control */}
        <div className="flex items-center justify-between gap-2 px-1 pt-1">
          <button
            type="button"
            onClick={() => navigate('home')}
            title="CyberShield"
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B58A62] rounded-md min-w-0"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#A9C9A3]/35 bg-[#A9C9A3]/12 text-[#A9C9A3]">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </div>
            {!collapsed && (
              <span className="font-display text-[17px] font-semibold tracking-tight text-[#F4F0E8] whitespace-nowrap shrink-0">
                CyberShield
              </span>
            )}
          </button>
          <button
            type="button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="hidden lg:inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/10 text-[#9A9F98] transition-colors hover:border-white/25 hover:text-[#F4F0E8]"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Nav Groups */}
        <nav aria-label="Main navigation" className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.key} className="space-y-1">
              {!collapsed && (
                <p className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-[#777C76]">
                  {t.navGroups[group.key]}
                </p>
              )}
              {group.items.map((item) => {
                const active = activeRoute === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={collapsed ? t.navItems[item.id] : undefined}
                    onClick={() => navigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      collapsed ? 'justify-center' : 'gap-2.5'
                    } ${
                      active
                        ? 'bg-[#F4F0E8]/10 text-[#F4F0E8]'
                        : 'text-[#B1B5AE] hover:bg-white/[0.04] hover:text-[#F4F0E8]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-[#A9C9A3]' : 'text-[#777C76]'}`}
                      aria-hidden="true"
                    />
                    {!collapsed && <span className="truncate">{t.navItems[item.id]}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Compact User Summary */}
      {collapsed ? (
        <button
          type="button"
          title={user ? t.userProfile : t.signIn}
          onClick={() => navigate(user ? 'profile' : 'login')}
          className="mx-auto flex h-9 w-9 items-center justify-center rounded-md border border-white/12 bg-white/[0.04] text-[#A9C9A3] hover:border-[#A9C9A3]/40"
        >
          {user ? <UserCircle className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
        </button>
      ) : (
        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="min-w-0 space-y-0.5 px-1">
            <p className="truncate text-[13px] font-medium text-[#F4F0E8]">{profile.displayName}</p>
            <p className="font-mono text-[11px] tabular-nums text-[#A9C9A3]">
              Level {levelInfo.level} · {profile.xp} XP
            </p>
          </div>
          {!user ? (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => navigate('login')}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#A9C9A3] px-3 py-2 text-xs font-semibold text-[#171A19] transition-colors hover:bg-[#bdd8b8] whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                {t.signIn}
              </button>
              <button
                type="button"
                onClick={() => navigate('register')}
                className="w-full rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#D8D3C7] transition-colors hover:border-white/30 hover:text-[#F4F0E8] whitespace-nowrap shrink-0"
              >
                {t.createAccount}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#D8D3C7] transition-colors hover:border-white/30 hover:text-[#F4F0E8] whitespace-nowrap shrink-0"
            >
              <UserCircle className="h-3.5 w-3.5 text-[#A9C9A3]" aria-hidden="true" />
              {t.userProfile}
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div
      className="min-h-screen cs-grid-bg text-[var(--cs-ink)]"
      style={{ backgroundColor: 'var(--cs-bg)' }}
    >
      <a href="#main-content" className="cs-skip-link">
        {t.skipToContent}
      </a>

      {/* Indian Cyber Emergency Support Bar (absolute top, above navigation) */}
      <EmergencySupportBar />

      {/* Desktop Fixed Collapsible Graphite Sidebar */}
      <aside
        style={{ backgroundColor: 'var(--cs-sidebar)', borderColor: 'var(--cs-sidebar-border)' }}
        className={`fixed bottom-0 left-0 top-0 z-30 hidden border-r transition-[width] duration-200 lg:block lg:top-9 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebar(sidebarCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={t.closeMenu}
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-[#171A19]/65 backdrop-blur-[2px]"
          />
          <aside
            style={{ backgroundColor: 'var(--cs-sidebar)', borderColor: 'var(--cs-sidebar-border)' }}
            className="relative h-full w-72 max-w-[85vw] border-r shadow-2xl overflow-y-auto"
          >
            <button
              type="button"
              aria-label={t.closeMenu}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-4 rounded-md p-2 text-[#9A9F98] hover:bg-white/10 hover:text-[#F4F0E8]"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebar(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-200 ${
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
        }`}
      >
        {/* Clean Minimal Sticky Top Bar */}
        <header
          style={{ backgroundColor: 'var(--cs-bg)', borderColor: 'var(--cs-border)' }}
          className="sticky top-0 lg:top-9 z-20 flex h-14 items-center justify-between gap-2 sm:gap-4 border-b px-3 sm:px-6 lg:px-10"
        >
          <div className="flex flex-1 items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              aria-label={t.openMenu}
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md p-2 text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="min-w-0 truncate font-display text-sm sm:text-[15px] font-semibold tracking-tight text-[var(--cs-ink)]">
              {t.routeTitles[activeRoute]}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Theme toggle: Ivory / Graphite */}
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'ivory' ? 'graphite' : 'ivory'))}
              title={`Switch theme (current: ${theme})`}
              aria-label={`Switch visual theme from ${theme}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] px-2.5 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              <Palette className="h-3.5 w-3.5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
              <span className="hidden md:inline capitalize">{theme}</span>
            </button>

            {/* Notifications Dropdown (real announcements) */}
            <div className="relative">
              <button
                type="button"
                aria-label="Awareness announcements"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((v) => !v)}
                className="relative inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:bg-[var(--cs-surface)]"
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                {activeAnnouncements.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#B58A62]" />
                )}
              </button>
              {notifOpen && (
                <div
                  role="dialog"
                  aria-label="Notifications"
                  className="absolute right-0 mt-2 w-72 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] p-3 shadow-lg z-40"
                >
                  <div className="flex items-center justify-between border-b border-[var(--cs-border)] pb-2 mb-2">
                    <span className="font-display text-xs font-semibold text-[var(--cs-ink)]">
                      Announcements
                    </span>
                    <button
                      type="button"
                      aria-label="Close notifications"
                      onClick={() => setNotifOpen(false)}
                      className="text-[var(--cs-muted)] hover:text-[var(--cs-ink)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {activeAnnouncements.length === 0 ? (
                    <p className="py-3 text-center text-xs text-[var(--cs-muted)]">
                      No active advisories right now.
                    </p>
                  ) : (
                    <ul className="max-h-60 space-y-2 overflow-y-auto text-xs">
                      {activeAnnouncements.slice(0, 5).map((item, idx) => (
                        <li
                          key={item.id || idx}
                          className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-2.5 space-y-0.5"
                        >
                          <p className="font-semibold text-[var(--cs-ink)]">{item.title}</p>
                          <p className="text-[var(--cs-muted)] leading-snug">{item.message}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <AccessibilityToolbar />

            {/* Profile button */}
            <button
              type="button"
              onClick={() => navigate(user ? 'profile' : 'login')}
              title={user ? profile.displayName : t.signIn}
              aria-label={user ? 'Open user profile' : 'Sign in'}
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] shrink-0"
            >
              <UserCircle className="h-3.5 w-3.5 text-[var(--cs-muted)]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setDetectorTab('message');
                navigate('ai-detector');
              }}
              className="hidden md:inline-flex cs-btn-primary h-8 px-3 text-xs whitespace-nowrap shrink-0"
            >
              <span>{t.threatCheck}</span>
            </button>

            {/* Prominent Red Emergency REPORT NOW Button (always visible) */}
            <button
              type="button"
              onClick={() => setUrgentPopupOpen(true)}
              aria-haspopup="dialog"
              aria-label="REPORT NOW — Open Emergency Cybercrime Reporting Assistance"
              className="cs-report-btn inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-md px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] focus-visible:ring-offset-2"
            >
              <Siren className="cs-report-icon h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
              <span>REPORT NOW</span>
            </button>
          </div>
        </header>

        {/* Active View */}
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1180px] flex-1 px-4 pt-8 sm:px-6 lg:px-10 lg:pt-10 focus:outline-none"
        >
          {!isOnline && (
            <div
              role="alert"
              className="mb-6 rounded-md border border-[#B58A62]/45 bg-[var(--cs-bronze-soft)] px-4 py-2.5 text-xs text-[var(--cs-ink)]"
            >
              You are currently offline. You can continue reading saved guides, and account updates will resume once your connection returns.
            </div>
          )}
          {liveAnnouncement && (
            <div
              role="status"
              className={`mb-6 flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-xs ${
                liveAnnouncement.severity === 'urgent'
                  ? 'border-[#8B332E]/35 bg-[var(--cs-danger-soft)] text-[var(--cs-ink)]'
                  : liveAnnouncement.severity === 'warning'
                  ? 'border-[#B58A62]/45 bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]'
                  : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)]'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-[var(--cs-ink)]">{liveAnnouncement.title}</p>
                  <p className="leading-relaxed text-[var(--cs-muted)]">{liveAnnouncement.message}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Dismiss announcement"
                onClick={() => setDismissedAnnouncementId(liveAnnouncement.id || null)}
                className="rounded-md p-1 text-[var(--cs-muted)] hover:bg-[var(--cs-paper)] hover:text-[var(--cs-ink)] shrink-0"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
          <Suspense fallback={<RouteFallback />}>
          {activeRoute === 'home' && (
            <HomePage
              onNavigate={navigate}
              profile={profile}
              quizHistory={quizHistory}
              threatHistory={threatHistory}
              reports={reports}
              onPrefillDetector={(msg, url) => {
                setDetectorPrefill({ message: msg, url });
                setDetectorTab(url && !msg ? 'url' : 'message');
              }}
              onOpenAnalyserTab={(tab) => {
                setDetectorTab(tab);
                navigate('ai-detector');
              }}
            />
          )}
          {activeRoute === 'phishing' && (
            <PhishingPage
              completedIds={profile.completedPhishingIds}
              onCompleteExercise={handleCompletePhishing}
              onSaveQuizResult={handleSaveQuizResult}
            />
          )}
          {activeRoute === 'digital-arrest' && (
            <DigitalArrestPage
              completedIds={profile.completedSimulationIds}
              onCompleteSimulation={handleCompleteSimulation}
              onSaveQuizResult={handleSaveQuizResult}
            />
          )}
          {activeRoute === 'malicious-apps' && (
            <MaliciousAppsPage
              completedIds={profile.completedAppAuditIds}
              onCompleteAudit={handleCompleteAppAudit}
            />
          )}
          {activeRoute === 'ai-detector' && (
            <AiDetectorPage
              initialMessage={detectorPrefill.message}
              initialUrl={detectorPrefill.url}
              initialTab={detectorTab}
              isSignedIn={Boolean(user)}
              history={threatHistory}
              onSaveAnalysis={handleSaveThreatAnalysis}
            />
          )}
          {activeRoute === 'quiz' && (
            <QuizPage
              profile={profile}
              quizHistory={quizHistory}
              isSignedIn={Boolean(user)}
              onSignIn={async () => { await handleSignIn(); }}
              onSaveQuizResult={handleSaveQuizResult}
              onNavigate={navigate}
            />
          )}
          {activeRoute === 'self-assessment' && (
            <SelfAssessmentPage
              isSignedIn={Boolean(user)}
              savedHistory={savedAssessments}
              onSaveWithConsent={async (payload) => {
                if (payload.consentGiven !== true) return;
                if (user) {
                  const saved = await saveSelfAssessment(user.uid, payload);
                  setSavedAssessments((prev) => [saved, ...prev].slice(0, 20));
                  showToast('Self-assessment saved to your account.');
                } else {
                  const localEntry: SelfAssessmentRecord = {
                    ...payload,
                    id: `local-sa-${Date.now()}`,
                    ownerUid: 'guest-learner',
                    createdAt: Date.now(),
                  };
                  const next = [localEntry, ...loadConsentGuestAssessments()].slice(0, 20);
                  try {
                    localStorage.setItem(SELF_ASSESSMENT_GUEST_KEY, JSON.stringify(next));
                  } catch {
                    // Ignore storage errors
                  }
                  setSavedAssessments(next);
                  showToast('Self-assessment saved on this device.');
                }
              }}
              onDeleteSaved={async (id) => {
                if (user) {
                  await deleteSelfAssessment(id);
                  setSavedAssessments((prev) => prev.filter((item) => item.id !== id));
                } else {
                  const next = loadConsentGuestAssessments().filter((item) => item.id !== id);
                  try {
                    if (next.length > 0) {
                      localStorage.setItem(SELF_ASSESSMENT_GUEST_KEY, JSON.stringify(next));
                    } else {
                      localStorage.removeItem(SELF_ASSESSMENT_GUEST_KEY);
                    }
                  } catch {
                    // Ignore storage errors
                  }
                  setSavedAssessments(next);
                }
                showToast('Saved assessment deleted.');
              }}
              onNavigate={navigate}
            />
          )}
          {activeRoute === 'reporting' && (
            <ReportingPage
              reports={reports}
              isSignedIn={Boolean(user)}
              ownerUid={user?.uid}
              initialCategoryId={reportingInitialCategory}
              selectionNonce={reportingSelectionNonce}
              onOpenQuickPopup={() => setUrgentPopupOpen(true)}
              onSignIn={async () => { await handleSignIn(); }}
              onSubmitReport={handleSubmitReport}
            />
          )}
          {activeRoute === 'learning-hub' && (
            <LearningHubPage
              completedArticleIds={profile.completedArticleIds}
              onCompleteArticle={handleCompleteArticle}
              onNavigate={navigate}
              syncedBookmarkIds={sqlBundle?.bookmarkedArticles.map((b) => b.articleId)}
              onToggleBookmark={handleToggleBookmark}
            />
          )}
          {activeRoute === 'dashboard' && (
            <MyDashboardPage
              authReady={authReady}
              profile={profile}
              isSignedIn={Boolean(user)}
              userEmail={user?.email || null}
              userPhotoUrl={user?.photoURL || null}
              quizHistory={quizHistory}
              threatHistory={threatHistory}
              reports={reports}
              onSignIn={async () => { await handleSignIn(); }}
              onSignOut={handleSignOut}
              onUpdateDisplayName={handleUpdateDisplayName}
              onNavigate={navigate}
            />
          )}
          {activeRoute === 'admin' && (
            <AdminDashboardPage
              authReady={authReady}
              isAdmin={adminAccess}
              isSignedIn={Boolean(user)}
              userEmail={user?.email || null}
              currentUserUid={user?.uid || null}
              adminReports={adminReports}
              adminProfiles={adminProfiles}
              adminQuizResults={adminQuizResults}
              cmsArticles={cmsArticles}
              cmsQuizQuestions={cmsQuizQuestions}
              cmsCategories={cmsCategories}
              announcements={announcements}
              onSignIn={async () => { await handleSignIn(); }}
              onNavigate={navigate}
              onUpdateReport={handleUpdateAdminReport}
              onUpdateUserAdmin={handleUpdateUserAdmin}
              onCreateArticle={handleCreateArticle}
              onUpdateArticle={handleUpdateArticle}
              onDeleteArticle={handleDeleteArticle}
              onCreateQuizQuestion={handleCreateQuizQuestion}
              onUpdateQuizQuestion={handleUpdateQuizQuestion}
              onDeleteQuizQuestion={handleDeleteQuizQuestion}
              onCreateCategory={handleCreateCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
              onCreateAnnouncement={handleCreateAnnouncement}
              onUpdateAnnouncement={handleUpdateAnnouncement}
              onDeleteAnnouncement={handleDeleteAnnouncement}
            />
          )}
          {activeRoute === 'profile' && (
            <ProfilePage
              authReady={authReady}
              isSignedIn={Boolean(user)}
              userEmail={user?.email || null}
              emailVerified={Boolean(user?.emailVerified)}
              isPasswordUser={isPasswordProviderUser(user)}
              profile={profile}
              sqlBundle={sqlBundle}
              onSignOut={handleSignOut}
              onUpdateFullName={handleUpdateFullName}
              onResendVerification={handleResendVerification}
              onRemoveBookmark={handleRemoveBookmark}
              onNavigate={navigate}
            />
          )}
          {activeRoute === 'login' && (
            <LoginPage
              onNavigate={navigate}
              onAuthSuccess={handleAuthSuccess}
              onGoogleSignIn={handleSignIn}
            />
          )}
          {activeRoute === 'register' && (
            <RegisterPage
              onNavigate={navigate}
              onAuthSuccess={handleAuthSuccess}
              onGoogleSignIn={handleSignIn}
            />
          )}
          {activeRoute === 'forgot-password' && (
            <ForgotPasswordPage onNavigate={navigate} />
          )}
          {activeRoute === 'reset-password' && (
            <ResetPasswordPage
              resetCode={resetCode}
              isSignedIn={Boolean(user)}
              isPasswordUser={isPasswordProviderUser(user)}
              onNavigate={navigate}
              onClearResetCode={() => {
                setResetCode('');
                try {
                  window.history.replaceState({}, '', window.location.pathname);
                } catch {
                  // Ignore history errors
                }
              }}
            />
          )}
          </Suspense>
        </main>

        {/* Editorial Footer */}
        <footer className="border-t border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-12 text-xs text-[var(--cs-muted)] sm:px-6 lg:px-10">
          <div className="mx-auto grid max-w-[1180px] gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[var(--cs-ink)]">
                <Shield className="h-4 w-4 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                <span className="font-display text-sm font-semibold">CyberShield</span>
              </div>
              <p className="leading-relaxed text-[var(--cs-muted)]">
                {t.footer.tagline}
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--cs-ink)]">
                {t.footer.platform}
              </p>
              <div className="flex flex-col items-start gap-2">
                <button type="button" onClick={() => navigate('phishing')} className="hover:text-[var(--cs-ink)]">
                  {t.navItems.phishing}
                </button>
                <button type="button" onClick={() => navigate('digital-arrest')} className="hover:text-[var(--cs-ink)]">
                  {t.navItems['digital-arrest']}
                </button>
                <button type="button" onClick={() => navigate('malicious-apps')} className="hover:text-[var(--cs-ink)]">
                  {t.navItems['malicious-apps']}
                </button>
                <button type="button" onClick={() => navigate('learning-hub')} className="hover:text-[var(--cs-ink)]">
                  {t.navItems['learning-hub']}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--cs-ink)]">
                {t.footer.orgLegal}
              </p>
              <div className="flex flex-col items-start gap-2">
                <button type="button" onClick={() => setInfoModal('about')} className="hover:text-[var(--cs-ink)]">
                  {t.footer.about}
                </button>
                <button type="button" onClick={() => setInfoModal('contact')} className="hover:text-[var(--cs-ink)]">
                  {t.footer.contact}
                </button>
                <button type="button" onClick={() => setInfoModal('privacy')} className="hover:text-[var(--cs-ink)]">
                  {t.footer.privacy}
                </button>
                <button type="button" onClick={() => setInfoModal('terms')} className="hover:text-[var(--cs-ink)]">
                  {t.footer.terms}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--cs-ink)]">
                {t.footer.officialResources}
              </p>
              <div className="flex flex-col items-start gap-2">
                <button type="button" onClick={() => navigate('reporting')} className="font-medium text-[var(--cs-bronze-deep)] hover:opacity-80">
                  {t.footer.emergencyCenter}
                </button>
                {EMERGENCY_HELPLINES.map((line) =>
                  isSafeHttpUrl(line.portal) ? (
                    <a
                      key={line.region}
                      href={line.portal}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--cs-ink)]"
                    >
                      {line.region.split('—')[0].trim()} · {line.number}
                    </a>
                  ) : null
                )}
              </div>
            </div>
          </div>

          <div className="mx-auto mt-10 max-w-[1180px] border-t border-[var(--cs-border)] pt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between font-mono text-[11px] text-[var(--cs-muted)]">
            <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
            <p className="font-sans">{t.footer.otpWarning}</p>
          </div>
        </footer>
      </div>

      {/* Footer Info Modal (About / Contact / Privacy Policy / Terms) */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171A19]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={infoModal}
        >
          <div className="cs-glass w-full max-w-lg space-y-4 rounded-md p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--cs-border)] pb-3">
              <h2 className="font-display text-lg font-semibold text-[var(--cs-ink)] capitalize">
                {infoModal === 'privacy'
                  ? 'Privacy Policy'
                  : infoModal === 'terms'
                  ? 'Terms of Use'
                  : infoModal}
              </h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setInfoModal(null)}
                className="rounded-md p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-[var(--cs-muted)]">
              {infoModal === 'about' && (
                <p>
                  CyberShield is an interactive cybersecurity awareness platform designed to help everyday citizens identify phishing messages, digital arrest impersonation calls, and malicious mobile applications through safe, fictional practice labs.
                </p>
              )}
              {infoModal === 'contact' && (
                <>
                  <p>
                    For awareness workshops or educational feedback, please use the Scam Reporting &amp; Help workspace inside CyberShield.
                  </p>
                  <p className="font-medium text-[var(--cs-bronze-deep)]">
                    For active fraud or financial loss, do not wait for email — call your bank fraud desk and official national cybercrime helpline immediately (e.g., 1930 in India, FTC/IC3 in the US, Action Fraud 0300 123 2040 in the UK).
                  </p>
                </>
              )}
              {infoModal === 'privacy' && (
                <p>
                  CyberShield never asks for banking passwords, OTPs, PINs, or private card numbers. Submitted threat-check messages redact sensitive credential patterns before analysis or saving, and URLs are parsed strictly as inert text without ever opening them. Account progress, quiz history, bookmarks, and saved notes for signed-in users are stored securely in Firebase Firestore and PostgreSQL.
                </p>
              )}
              {infoModal === 'terms' && (
                <p>
                  All training drills, call simulations, permission audits, and testimonials on CyberShield are fictional educational demonstrations. Automated AI threat checks are strictly advisory and cannot guarantee that any message, URL, or application is safe. Always verify urgent claims independently through official channels.
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              {infoModal === 'contact' && (
                <button
                  type="button"
                  onClick={() => {
                    setInfoModal(null);
                    navigate('reporting');
                  }}
                  className="cs-btn-primary px-4 py-2 text-xs"
                >
                  Go to Reporting &amp; Help
                </button>
              )}
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="cs-btn-secondary px-4 py-2 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast (positioned away from bottom-right CyberBot button) */}
      {toast && (
        <div
          role={toast.tone === 'error' ? 'alert' : 'status'}
          aria-live={toast.tone === 'error' ? 'assertive' : 'polite'}
          className={`fixed bottom-5 left-5 z-50 max-w-sm rounded-md border px-4 py-2.5 text-xs font-medium shadow-lg lg:left-[17.5rem] ${
            toast.tone === 'error'
              ? 'border-[#8B332E]/40 bg-[#8B332E] text-[#F4F0E8]'
              : toast.tone === 'success'
              ? 'border-[#345631]/40 bg-[#171A19] text-[#A9C9A3]'
              : 'border-[#2C312E] bg-[#171A19] text-[#F4F0E8]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Floating CyberBot AI Assistant */}
      <CyberBotWidget onNavigate={navigate} />

      {/* Urgent Cybercrime Reporting Popup Modal */}
      <UrgentReportingModal
        open={urgentPopupOpen}
        dontShowAgain={dontShowUrgentPopup}
        onToggleDontShowAgain={handleToggleDontShowUrgentPopup}
        onClose={() => setUrgentPopupOpen(false)}
        onSelectCategory={(categoryId) => {
          setUrgentPopupOpen(false);
          setReportingInitialCategory(categoryId);
          setReportingSelectionNonce((n) => n + 1);
          navigate('reporting');
        }}
        onViewAllOptions={() => {
          setUrgentPopupOpen(false);
          setReportingInitialCategory(null);
          navigate('reporting');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AccessibilityProvider>
        <CyberShieldApp />
      </AccessibilityProvider>
    </ErrorBoundary>
  );
}
