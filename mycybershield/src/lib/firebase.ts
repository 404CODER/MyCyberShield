import { initializeApp } from 'firebase/app';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  getAuth,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  verifyPasswordResetCode,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AnnouncementRecord,
  CmsArticleRecord,
  CmsCategoryRecord,
  CmsQuizQuestionRecord,
  QuizResultRecord,
  ReportStatus,
  ScamReportRecord,
  SelfAssessmentLevel,
  SelfAssessmentRecord,
  ThreatAnalysisResponse,
  ThreatHistoryRecord,
  ThreatSeverity,
  UserProfileData,
} from '../types/cybershield';
import {
  ADMIN_LIMITS,
  LIMITS,
  computeUnlockedBadgeIds,
  redactSensitiveText,
} from '../utils/security';

export const ADMIN_EMAIL = 'devvops21@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection check (non-blocking)
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export function isUserAdmin(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export async function checkUserIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (isUserAdmin(user)) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function signInWithGoogleAccount(): Promise<User> {
  await setPersistence(auth, browserLocalPersistence);
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function registerWithEmailAccount(
  fullName: string,
  email: string,
  password: string
): Promise<User> {
  await setPersistence(auth, browserLocalPersistence);
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = fullName.trim().slice(0, LIMITS.DISPLAY_NAME_MAX);
  if (cleanName) {
    await updateProfile(cred.user, { displayName: cleanName });
  }
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // Verification email sending is best-effort during sign-up
  }
  return cred.user;
}

export async function signInWithEmailAccount(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<User> {
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function requestPasswordResetEmail(email: string): Promise<void> {
  const continueUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?route=login`
      : undefined;
  if (continueUrl) {
    await sendPasswordResetEmail(auth, email.trim(), { url: continueUrl });
  } else {
    await sendPasswordResetEmail(auth, email.trim());
  }
}

export async function checkPasswordResetCode(code: string): Promise<string> {
  return verifyPasswordResetCode(auth, code.trim());
}

export async function completePasswordReset(
  code: string,
  newPassword: string
): Promise<void> {
  await confirmPasswordReset(auth, code.trim(), newPassword);
}

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) throw new Error('Please sign in first.');
  await sendEmailVerification(auth.currentUser);
}

export async function updateCurrentUserDisplayName(fullName: string): Promise<void> {
  if (!auth.currentUser) throw new Error('Please sign in first.');
  await updateProfile(auth.currentUser, {
    displayName: fullName.trim().slice(0, LIMITS.DISPLAY_NAME_MAX),
  });
}

export async function changeCurrentUserPassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Please sign in with an email/password account first.');
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export function isPasswordProviderUser(user: User | null): boolean {
  if (!user) return false;
  return user.providerData.some((p) => p.providerId === 'password');
}

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be signed in.');
  }
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your details and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in or resetting your password.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 8 characters with uppercase, lowercase, and a number).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes before trying again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact an administrator for assistance.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing authentication.';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'This password reset link is invalid or has expired. Please request a new reset email.';
    case 'auth/requires-recent-login':
      return 'For your security, please sign out and sign back in before changing your password.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in the Firebase console (Authentication → Sign-in method). You can use Google Sign-In in the meantime.';
    case 'auth/network-request-failed':
      return 'Network error while reaching the authentication service. Please check your connection.';
    default:
      return error instanceof Error && error.message
        ? error.message
        : 'Authentication failed. Please try again.';
  }
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? Date.now() : parsed;
  }
  return Date.now();
}

export function buildDefaultProfile(uid: string, displayName: string): UserProfileData {
  const cleanName = (displayName || 'Citizen Learner').trim().slice(0, LIMITS.DISPLAY_NAME_MAX);
  return {
    uid,
    displayName: cleanName || 'Citizen Learner',
    role: 'citizen',
    xp: 0,
    streakDays: 1,
    completedModules: [],
    completedPhishingIds: [],
    completedSimulationIds: [],
    completedAppAuditIds: [],
    completedArticleIds: [],
    earnedBadges: [],
    quizzesTaken: 0,
    bestQuizPercent: 0,
  };
}

export async function ensureUserProfile(user: User): Promise<UserProfileData> {
  const path = `userProfiles/${user.uid}`;
  let op: OperationType = OperationType.GET;
  try {
    const ref = doc(db, 'userProfiles', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfileData;
    }

    op = OperationType.CREATE;
    const initial = buildDefaultProfile(
      user.uid,
      user.displayName || user.email?.split('@')[0] || 'Citizen Learner'
    );
    await setDoc(ref, {
      ...initial,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return initial;
  } catch (error) {
    handleFirestoreError(error, op, path);
  }
}

export async function saveUserProgress(
  uid: string,
  profile: UserProfileData,
  quizHistory: Pick<QuizResultRecord, 'category' | 'percent'>[] = []
): Promise<UserProfileData> {
  const path = `userProfiles/${uid}`;
  const earnedBadges = Array.from(
    new Set([
      ...(profile.earnedBadges || []),
      ...computeUnlockedBadgeIds(profile, quizHistory),
    ])
  );
  const completedModules = Array.from(
    new Set([
      ...(profile.completedPhishingIds.length >= 2 ? ['phishing'] : []),
      ...(profile.completedSimulationIds.length >= 1 ? ['digital-arrest'] : []),
      ...(profile.completedAppAuditIds.length >= 2 ? ['malicious-apps'] : []),
      ...(profile.quizzesTaken >= 1 ? ['quiz'] : []),
      ...(profile.completedArticleIds.length >= 2 ? ['learning-hub'] : []),
    ])
  ).slice(0, 20);

  const sanitized: UserProfileData = {
    ...profile,
    uid,
    displayName: profile.displayName.trim().slice(0, LIMITS.DISPLAY_NAME_MAX) || 'Citizen Learner',
    xp: Math.max(0, Math.min(1000000, Math.round(profile.xp))),
    streakDays: Math.max(0, Math.min(3650, Math.round(profile.streakDays))),
    completedModules,
    completedPhishingIds: profile.completedPhishingIds.slice(0, 30),
    completedSimulationIds: profile.completedSimulationIds.slice(0, 30),
    completedAppAuditIds: profile.completedAppAuditIds.slice(0, 30),
    completedArticleIds: profile.completedArticleIds.slice(0, 40),
    earnedBadges: earnedBadges.slice(0, 30),
    quizzesTaken: Math.max(0, Math.min(10000, Math.round(profile.quizzesTaken))),
    bestQuizPercent: Math.max(0, Math.min(100, Math.round(profile.bestQuizPercent))),
  };

  try {
    await updateDoc(doc(db, 'userProfiles', uid), {
      displayName: sanitized.displayName,
      xp: sanitized.xp,
      streakDays: sanitized.streakDays,
      completedModules: sanitized.completedModules,
      completedPhishingIds: sanitized.completedPhishingIds,
      completedSimulationIds: sanitized.completedSimulationIds,
      completedAppAuditIds: sanitized.completedAppAuditIds,
      completedArticleIds: sanitized.completedArticleIds,
      earnedBadges: sanitized.earnedBadges,
      quizzesTaken: sanitized.quizzesTaken,
      bestQuizPercent: sanitized.bestQuizPercent,
      updatedAt: serverTimestamp(),
    });
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordQuizResult(
  uid: string,
  payload: Omit<QuizResultRecord, 'id' | 'ownerUid' | 'createdAt'>
): Promise<QuizResultRecord> {
  const path = 'quizResults';
  const total = Math.max(1, Math.min(50, Math.round(payload.total)));
  const score = Math.max(0, Math.min(total, Math.round(payload.score)));
  const percent = Math.max(0, Math.min(100, Math.round(payload.percent)));
  const xpEarned = Math.max(0, Math.min(2000, Math.round(payload.xpEarned)));
  const durationSeconds = Math.max(0, Math.min(7200, Math.round(payload.durationSeconds)));

  try {
    const docRef = await addDoc(collection(db, path), {
      ownerUid: uid,
      category: payload.category,
      score,
      total,
      percent,
      xpEarned,
      durationSeconds,
      createdAt: serverTimestamp(),
    });
    return {
      id: docRef.id,
      ownerUid: uid,
      category: payload.category,
      score,
      total,
      percent,
      xpEarned,
      durationSeconds,
      createdAt: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyQuizResults(uid: string): Promise<QuizResultRecord[]> {
  const path = 'quizResults';
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerUid: String(data.ownerUid),
        category: data.category,
        score: Number(data.score),
        total: Number(data.total),
        percent: Number(data.percent),
        xpEarned: Number(data.xpEarned),
        durationSeconds: Number(data.durationSeconds),
        createdAt: toMillis(data.createdAt),
      } as QuizResultRecord;
    });
  } catch (error) {
    // Fallback query without orderBy if composite index isn't built yet
    try {
      const qFallback = query(collection(db, path), where('ownerUid', '==', uid), limit(25));
      const snap = await getDocs(qFallback);
      return snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerUid: String(data.ownerUid),
            category: data.category,
            score: Number(data.score),
            total: Number(data.total),
            percent: Number(data.percent),
            xpEarned: Number(data.xpEarned),
            durationSeconds: Number(data.durationSeconds),
            createdAt: toMillis(data.createdAt),
          } as QuizResultRecord;
        })
        .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
    } catch (innerError) {
      handleFirestoreError(innerError, OperationType.LIST, path);
    }
  }
}

export async function recordThreatAnalysis(
  uid: string,
  inputType: 'message' | 'url' | 'combined',
  analysis: ThreatAnalysisResponse
): Promise<ThreatHistoryRecord> {
  const path = 'threatAnalyses';
  const entry = {
    ownerUid: uid,
    inputType,
    redactedPreview: redactSensitiveText(analysis.redactedPreview, LIMITS.PREVIEW_MAX),
    riskLevel: analysis.riskLevel,
    riskScore: Math.max(0, Math.min(100, Math.round(analysis.riskScore))),
    threatCategory: analysis.threatCategory.slice(0, 80) || 'General Suspicion',
    summary: analysis.summary.slice(0, LIMITS.SUMMARY_MAX) || 'Advisory review completed.',
  };

  try {
    const ref = await addDoc(collection(db, path), {
      ...entry,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...entry, createdAt: Date.now() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyThreatHistory(uid: string): Promise<ThreatHistoryRecord[]> {
  const path = 'threatAnalyses';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerUid: String(data.ownerUid),
          inputType: data.inputType,
          redactedPreview: String(data.redactedPreview),
          riskLevel: data.riskLevel,
          riskScore: Number(data.riskScore),
          threatCategory: String(data.threatCategory),
          summary: String(data.summary),
          createdAt: toMillis(data.createdAt),
        } as ThreatHistoryRecord;
      })
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createScamReport(
  uid: string,
  payload: Omit<ScamReportRecord, 'id' | 'reporterUid' | 'status' | 'adminNote' | 'createdAt' | 'updatedAt'>
): Promise<ScamReportRecord> {
  const path = 'scamReports';
  const docData = {
    referenceCode: payload.referenceCode,
    reporterUid: uid,
    category: payload.category,
    severity: payload.severity,
    channel: payload.channel,
    title: payload.title.trim().slice(0, LIMITS.REPORT_TITLE_MAX),
    description: payload.description.trim().slice(0, LIMITS.REPORT_DESC_MAX),
    moneyLost: Boolean(payload.moneyLost),
    status: 'submitted' as ReportStatus,
    adminNote: '',
  };

  try {
    const ref = await addDoc(collection(db, path), {
      ...docData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: ref.id,
      ...docData,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyScamReports(uid: string): Promise<ScamReportRecord[]> {
  const path = 'scamReports';
  try {
    const q = query(collection(db, path), where('reporterUid', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapReportDoc(d.id, d.data()))
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllScamReportsForAdmin(): Promise<ScamReportRecord[]> {
  const path = 'scamReports';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapReportDoc(d.id, d.data()))
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateScamReportAdmin(
  reportId: string,
  updates: { status: ReportStatus; severity: ThreatSeverity; adminNote: string }
): Promise<void> {
  const path = `scamReports/${reportId}`;
  try {
    await updateDoc(doc(db, 'scamReports', reportId), {
      status: updates.status,
      severity: updates.severity,
      adminNote: updates.adminNote.trim().slice(0, LIMITS.ADMIN_NOTE_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllProfilesForAdmin(): Promise<UserProfileData[]> {
  const path = 'userProfiles';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as UserProfileData),
      uid: d.id,
      accountStatus: (d.data().accountStatus as 'active' | 'suspended') || 'active',
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllQuizResultsForAdmin(): Promise<QuizResultRecord[]> {
  const path = 'quizResults';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerUid: String(data.ownerUid || ''),
          category: data.category as QuizResultRecord['category'],
          score: Number(data.score || 0),
          total: Number(data.total || 1),
          percent: Number(data.percent || 0),
          xpEarned: Number(data.xpEarned || 0),
          durationSeconds: Number(data.durationSeconds || 0),
          createdAt: toMillis(data.createdAt),
        } as QuizResultRecord;
      })
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserAdminControls(
  uid: string,
  updates: { role?: 'citizen' | 'admin'; accountStatus?: 'active' | 'suspended' }
): Promise<void> {
  const path = `userProfiles/${uid}`;
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.role === 'citizen' || updates.role === 'admin') {
    payload.role = updates.role;
  }
  if (updates.accountStatus === 'active' || updates.accountStatus === 'suspended') {
    payload.accountStatus = updates.accountStatus;
  }
  try {
    await updateDoc(doc(db, 'userProfiles', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- CMS Articles ---

export async function fetchCmsArticles(): Promise<CmsArticleRecord[]> {
  const path = 'cmsArticles';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          category: String(data.category || ''),
          level: (data.level as CmsArticleRecord['level']) || 'Beginner',
          readMinutes: Number(data.readMinutes || 5),
          summary: String(data.summary || ''),
          body: String(data.body || ''),
          createdByUid: String(data.createdByUid || ''),
          createdAt: toMillis(data.createdAt),
          updatedAt: toMillis(data.updatedAt),
        } as CmsArticleRecord;
      })
      .sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCmsArticle(
  uid: string,
  input: Omit<CmsArticleRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
): Promise<CmsArticleRecord> {
  const path = 'cmsArticles';
  const docData = {
    title: input.title.trim().slice(0, ADMIN_LIMITS.ARTICLE_TITLE_MAX),
    category: input.category.trim().slice(0, ADMIN_LIMITS.ARTICLE_CATEGORY_MAX),
    level: input.level,
    readMinutes: Math.max(ADMIN_LIMITS.ARTICLE_READ_MIN, Math.min(ADMIN_LIMITS.ARTICLE_READ_MAX, Math.round(input.readMinutes))),
    summary: input.summary.trim().slice(0, ADMIN_LIMITS.ARTICLE_SUMMARY_MAX),
    body: input.body.trim().slice(0, ADMIN_LIMITS.ARTICLE_BODY_MAX),
    createdByUid: uid,
  };
  try {
    const ref = await addDoc(collection(db, path), {
      ...docData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id, ...docData, createdAt: Date.now(), updatedAt: Date.now() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCmsArticle(
  articleId: string,
  input: Omit<CmsArticleRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `cmsArticles/${articleId}`;
  try {
    await updateDoc(doc(db, 'cmsArticles', articleId), {
      title: input.title.trim().slice(0, ADMIN_LIMITS.ARTICLE_TITLE_MAX),
      category: input.category.trim().slice(0, ADMIN_LIMITS.ARTICLE_CATEGORY_MAX),
      level: input.level,
      readMinutes: Math.max(ADMIN_LIMITS.ARTICLE_READ_MIN, Math.min(ADMIN_LIMITS.ARTICLE_READ_MAX, Math.round(input.readMinutes))),
      summary: input.summary.trim().slice(0, ADMIN_LIMITS.ARTICLE_SUMMARY_MAX),
      body: input.body.trim().slice(0, ADMIN_LIMITS.ARTICLE_BODY_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCmsArticle(articleId: string): Promise<void> {
  const path = `cmsArticles/${articleId}`;
  try {
    await deleteDoc(doc(db, 'cmsArticles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- CMS Quiz Questions ---

export async function fetchCmsQuizQuestions(): Promise<CmsQuizQuestionRecord[]> {
  const path = 'cmsQuizQuestions';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        const opts = Array.isArray(data.options) ? data.options.slice(0, 4).map(String) : ['', '', '', ''];
        while (opts.length < 4) opts.push('');
        return {
          id: d.id,
          category: data.category as CmsQuizQuestionRecord['category'],
          difficulty: (data.difficulty as CmsQuizQuestionRecord['difficulty']) || 'Beginner',
          question: String(data.question || ''),
          options: opts as [string, string, string, string],
          correctIndex: Math.max(0, Math.min(3, Number(data.correctIndex || 0))),
          explanation: String(data.explanation || ''),
          createdByUid: String(data.createdByUid || ''),
          createdAt: toMillis(data.createdAt),
          updatedAt: toMillis(data.updatedAt),
        } as CmsQuizQuestionRecord;
      })
      .sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCmsQuizQuestion(
  uid: string,
  input: Omit<CmsQuizQuestionRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
): Promise<CmsQuizQuestionRecord> {
  const path = 'cmsQuizQuestions';
  const cleanOptions = input.options.map((o) => o.trim().slice(0, ADMIN_LIMITS.QUIZ_OPTION_MAX)) as [
    string,
    string,
    string,
    string,
  ];
  const docData = {
    category: input.category,
    difficulty: input.difficulty,
    question: input.question.trim().slice(0, ADMIN_LIMITS.QUIZ_QUESTION_MAX),
    options: cleanOptions,
    correctIndex: Math.max(0, Math.min(3, Math.round(input.correctIndex))),
    explanation: input.explanation.trim().slice(0, ADMIN_LIMITS.QUIZ_EXPLANATION_MAX),
    createdByUid: uid,
  };
  try {
    const ref = await addDoc(collection(db, path), {
      ...docData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id, ...docData, createdAt: Date.now(), updatedAt: Date.now() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCmsQuizQuestion(
  questionId: string,
  input: Omit<CmsQuizQuestionRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `cmsQuizQuestions/${questionId}`;
  const cleanOptions = input.options.map((o) => o.trim().slice(0, ADMIN_LIMITS.QUIZ_OPTION_MAX)) as [
    string,
    string,
    string,
    string,
  ];
  try {
    await updateDoc(doc(db, 'cmsQuizQuestions', questionId), {
      category: input.category,
      difficulty: input.difficulty,
      question: input.question.trim().slice(0, ADMIN_LIMITS.QUIZ_QUESTION_MAX),
      options: cleanOptions,
      correctIndex: Math.max(0, Math.min(3, Math.round(input.correctIndex))),
      explanation: input.explanation.trim().slice(0, ADMIN_LIMITS.QUIZ_EXPLANATION_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCmsQuizQuestion(questionId: string): Promise<void> {
  const path = `cmsQuizQuestions/${questionId}`;
  try {
    await deleteDoc(doc(db, 'cmsQuizQuestions', questionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- CMS Categories ---

export async function fetchCmsCategories(): Promise<CmsCategoryRecord[]> {
  const path = 'cmsCategories';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          description: String(data.description || ''),
          status: data.status === 'archived' ? 'archived' : 'active',
          createdByUid: String(data.createdByUid || ''),
          createdAt: toMillis(data.createdAt),
          updatedAt: toMillis(data.updatedAt),
        } as CmsCategoryRecord;
      })
      .sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCmsCategory(
  uid: string,
  input: Omit<CmsCategoryRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
): Promise<CmsCategoryRecord> {
  const path = 'cmsCategories';
  const docData = {
    name: input.name.trim().slice(0, ADMIN_LIMITS.CATEGORY_NAME_MAX),
    description: input.description.trim().slice(0, ADMIN_LIMITS.CATEGORY_DESC_MAX),
    status: input.status,
    createdByUid: uid,
  };
  try {
    const ref = await addDoc(collection(db, path), {
      ...docData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id, ...docData, createdAt: Date.now(), updatedAt: Date.now() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCmsCategory(
  categoryId: string,
  input: Omit<CmsCategoryRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `cmsCategories/${categoryId}`;
  try {
    await updateDoc(doc(db, 'cmsCategories', categoryId), {
      name: input.name.trim().slice(0, ADMIN_LIMITS.CATEGORY_NAME_MAX),
      description: input.description.trim().slice(0, ADMIN_LIMITS.CATEGORY_DESC_MAX),
      status: input.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCmsCategory(categoryId: string): Promise<void> {
  const path = `cmsCategories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'cmsCategories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Announcements ---

export async function fetchAnnouncements(): Promise<AnnouncementRecord[]> {
  const path = 'announcements';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          message: String(data.message || ''),
          severity:
            data.severity === 'urgent' || data.severity === 'warning' ? data.severity : 'info',
          active: Boolean(data.active),
          createdByUid: String(data.createdByUid || ''),
          createdAt: toMillis(data.createdAt),
          updatedAt: toMillis(data.updatedAt),
        } as AnnouncementRecord;
      })
      .sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAnnouncement(
  uid: string,
  input: Omit<AnnouncementRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
): Promise<AnnouncementRecord> {
  const path = 'announcements';
  const docData = {
    title: input.title.trim().slice(0, ADMIN_LIMITS.ANNOUNCEMENT_TITLE_MAX),
    message: input.message.trim().slice(0, ADMIN_LIMITS.ANNOUNCEMENT_MESSAGE_MAX),
    severity: input.severity,
    active: Boolean(input.active),
    createdByUid: uid,
  };
  try {
    const ref = await addDoc(collection(db, path), {
      ...docData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id, ...docData, createdAt: Date.now(), updatedAt: Date.now() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAnnouncement(
  announcementId: string,
  input: Omit<AnnouncementRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `announcements/${announcementId}`;
  try {
    await updateDoc(doc(db, 'announcements', announcementId), {
      title: input.title.trim().slice(0, ADMIN_LIMITS.ANNOUNCEMENT_TITLE_MAX),
      message: input.message.trim().slice(0, ADMIN_LIMITS.ANNOUNCEMENT_MESSAGE_MAX),
      severity: input.severity,
      active: Boolean(input.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAnnouncement(announcementId: string): Promise<void> {
  const path = `announcements/${announcementId}`;
  try {
    await deleteDoc(doc(db, 'announcements', announcementId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function mapReportDoc(id: string, data: Record<string, unknown>): ScamReportRecord {
  return {
    id,
    referenceCode: String(data.referenceCode || ''),
    reporterUid: String(data.reporterUid || ''),
    category: data.category as ScamReportRecord['category'],
    severity: data.severity as ScamReportRecord['severity'],
    channel: data.channel as ScamReportRecord['channel'],
    title: String(data.title || ''),
    description: String(data.description || ''),
    moneyLost: Boolean(data.moneyLost),
    status: data.status as ReportStatus,
    adminNote: String(data.adminNote || ''),
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  };
}

// --- Self-Assessments (Strictly consent-gated) ---

export async function saveSelfAssessment(
  uid: string,
  payload: Omit<SelfAssessmentRecord, 'id' | 'ownerUid' | 'createdAt'>
): Promise<SelfAssessmentRecord> {
  if (payload.consentGiven !== true) {
    throw new Error('Explicit user consent is required before saving self-assessment results.');
  }
  const path = 'selfAssessments';
  const total = Math.max(1, Math.min(20, Math.round(payload.total)));
  const score = Math.max(0, Math.min(total, Math.round(payload.score)));
  const percent = Math.max(0, Math.min(100, Math.round(payload.percent)));
  const weakHabitIds = payload.weakHabitIds
    .filter((id) => typeof id === 'string' && id.length > 0)
    .map((id) => id.slice(0, 80))
    .slice(0, 20);

  const docData = {
    ownerUid: uid,
    score,
    total,
    percent,
    level: payload.level,
    weakHabitIds,
    consentGiven: true as const,
  };

  try {
    const ref = await addDoc(collection(db, path), {
      ...docData,
      createdAt: serverTimestamp(),
    });
    return {
      id: ref.id,
      ...docData,
      createdAt: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMySelfAssessments(uid: string): Promise<SelfAssessmentRecord[]> {
  const path = 'selfAssessments';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const level: SelfAssessmentLevel =
          data.level === 'Strong Cyber Awareness' || data.level === 'Moderate Protection'
            ? data.level
            : 'Needs Improvement';
        return {
          id: d.id,
          ownerUid: String(data.ownerUid || ''),
          score: Number(data.score || 0),
          total: Number(data.total || 10),
          percent: Number(data.percent || 0),
          level,
          weakHabitIds: Array.isArray(data.weakHabitIds)
            ? data.weakHabitIds.map(String).slice(0, 20)
            : [],
          consentGiven: true as const,
          createdAt: toMillis(data.createdAt),
        } as SelfAssessmentRecord;
      })
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteSelfAssessment(assessmentId: string): Promise<void> {
  const path = `selfAssessments/${assessmentId}`;
  try {
    await deleteDoc(doc(db, 'selfAssessments', assessmentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

