export type RouteId =
  | 'home'
  | 'phishing'
  | 'digital-arrest'
  | 'malicious-apps'
  | 'ai-detector'
  | 'quiz'
  | 'self-assessment'
  | 'reporting'
  | 'learning-hub'
  | 'dashboard'
  | 'profile'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'admin';

export type ThreatSeverity = 'low' | 'medium' | 'high' | 'critical';

export type PhishingIndicatorKey =
  | 'suspicious_link'
  | 'urgent_language'
  | 'unknown_sender'
  | 'otp_or_password'
  | 'suspicious_attachment';

export interface PhishingRedFlag {
  id: string;
  label: string;
  explanation: string;
  snippet: string;
}

export interface PhishingExercise {
  id: string;
  channel: 'Email' | 'SMS' | 'Messaging App';
  categoryLabel?: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  senderName: string;
  senderAddress: string;
  subject?: string;
  timestamp: string;
  body: string;
  linkDisplayText?: string;
  linkActualUrl?: string;
  attachmentName?: string;
  isPhishing: boolean;
  verdictExplanation: string;
  safeAction: string;
  expectedIndicators?: PhishingIndicatorKey[];
  indicatorExplanations?: Partial<Record<PhishingIndicatorKey, string>>;
  redFlags: PhishingRedFlag[];
}

export interface PhishingTypeInfo {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  exampleChannel: string;
  exampleSnippet: string;
  keyWarning: string;
  iconKey: 'mail' | 'sms' | 'voice' | 'social' | 'qr' | 'payment';
  accent: 'cyan' | 'blue' | 'purple' | 'emerald';
}

export interface EmailComparisonItem {
  id: string;
  number: number;
  label: string;
  safeNote: string;
  fakeNote: string;
  area: 'sender' | 'address' | 'subject' | 'greeting' | 'link' | 'attachment';
}

export interface DigitalArrestTimelineStage {
  stage: number;
  title: string;
  durationHint: string;
  description: string;
  scammerGoal: string;
  pressureLevel: number;
  breakTheChain: string;
  exampleLine: string;
}

export interface DigitalArrestBranchChoice {
  key: 'A' | 'B' | 'C';
  label: string;
  subtext: string;
  verdict: 'safe' | 'unsafe' | 'caution';
  explanation: string;
  nextNodeId: string | null;
  scoreValue: number;
}

export interface DigitalArrestBranchNode {
  id: string;
  stepLabel: string;
  callerLabel: string;
  channel: 'Voice Call' | 'Video Call' | 'Messaging Notice';
  fictionalQuote: string;
  contextNote: string;
  tacticHighlighted: string;
  choices: DigitalArrestBranchChoice[];
}

export interface DigitalArrestWarningCard {
  id: string;
  title: string;
  scamLine: string;
  whyFake: string;
  calmAction: string;
  severity: ThreatSeverity;
}

export interface SimulationChoice {
  id: string;
  label: string;
  description: string;
  riskImpact: 'safe' | 'caution' | 'dangerous';
  feedback: string;
  nextStepId: string | null;
  outcomeScore: number;
}

export interface SimulationStep {
  id: string;
  stageNumber: number;
  speaker: string;
  callerLabel: string;
  channel: 'Voice Call' | 'Video Call';
  transcript: string;
  pressureTactic: string;
  choices: SimulationChoice[];
}

export interface AppPermissionItem {
  name: string;
  technicalKey: string;
  risk: ThreatSeverity;
  whyRequestedClaim: string;
  actualRisk: string;
  neededForAppType: boolean;
}

export interface MaliciousAppCase {
  id: string;
  appName: string;
  category: string;
  source: string;
  packageName: string;
  developerClaim: string;
  installCount: string;
  ratingNote: string;
  verdict: 'malicious' | 'suspicious' | 'safe';
  summary: string;
  permissions: AppPermissionItem[];
  warningSigns: string[];
  saferAlternative: string;
}

export interface MaliciousAppTypeInfo {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  commonDisguise: string;
  keyWarning: string;
  severity: ThreatSeverity;
  iconKey: 'eye' | 'lock' | 'landmark' | 'megaphone' | 'copy' | 'radar' | 'package';
}

export interface AppBehaviorStep {
  id: string;
  step: number;
  title: string;
  shortLabel: string;
  summary: string;
  exampleScenario: string;
  whatIsAtRisk: string;
  howToBlock: string;
  dataFlowLabel: string;
  iconKey: 'file' | 'sms' | 'accessibility' | 'contacts' | 'location' | 'overlay' | 'capture';
}

export type AppPermissionKey =
  | 'camera'
  | 'microphone'
  | 'location'
  | 'contacts'
  | 'sms'
  | 'accessibility'
  | 'notifications'
  | 'storage'
  | 'phone'
  | 'overlay';

export type AppCategoryKey =
  | 'calculator'
  | 'flashlight'
  | 'navigation'
  | 'messaging'
  | 'photo_editor'
  | 'banking';

export interface PermissionEvaluation {
  key: AppPermissionKey;
  label: string;
  verdict: 'expected' | 'optional' | 'unnecessary' | 'critical';
  scoreImpact: number;
  reason: string;
}

export interface FakeAppListing {
  id: string;
  appName: string;
  developer: string;
  packageName: string;
  source: string;
  installs: string;
  rating: string;
  lastUpdated: string;
  permissionsSummary: string[];
  reviewSnippet: string;
  isSuspicious: boolean;
  redFlags: string[];
}

export interface FakeAppRound {
  id: string;
  category: string;
  prompt: string;
  listings: [FakeAppListing, FakeAppListing];
  explanation: string;
}

export interface MobileChecklistItem {
  id: string;
  title: string;
  detail: string;
  area: 'Store Safety' | 'Permissions' | 'Updates' | 'Account Defense';
}

export type QuizCategory =
  | 'phishing'
  | 'digital_arrest'
  | 'malicious_apps'
  | 'password_security'
  | 'payment_safety'
  | 'general_awareness';

export type QuizTrack = 'all' | QuizCategory;

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  levelTitle: string;
  xp: number;
  quizzesCompleted: number;
  streakDays: number;
  bestPercent: number;
  isDemo: boolean;
  isCurrentUser?: boolean;
}

export type LearningHubCategory =
  | 'Phishing Awareness'
  | 'Digital Arrest Scam Prevention'
  | 'Mobile Application Security'
  | 'Online Banking Safety'
  | 'Password Protection'
  | 'Social Media Security'
  | 'Identity Theft Prevention'
  | 'Safe Internet Practices';

export type LearningLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface LearningArticle {
  id: string;
  title: string;
  category: LearningHubCategory;
  readMinutes: number;
  level: LearningLevel;
  thumbnail: string;
  thumbnailAlt: string;
  summary: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
  }>;
  practicalExample: {
    title: string;
    scenario: string;
    lesson: string;
  };
  keyTakeaways: string[];
  checklist: string[];
  recommendedRoute?: RouteId;
  recommendedLabel?: string;
}

export interface CyberTipItem {
  id: string;
  category: LearningHubCategory;
  title: string;
  tip: string;
  actionStep: string;
}

export interface VideoLearningCard {
  id: string;
  title: string;
  category: LearningHubCategory;
  duration: string;
  source: string;
  summary: string;
  thumbnail: string;
  thumbnailAlt: string;
  url: string;
  ctaLabel: string;
}

export type AnalysisInputMode = 'sms' | 'email' | 'whatsapp' | 'url';

export interface UrlCheckItem {
  label: string;
  status: 'clear' | 'warning' | 'danger';
  detail: string;
}

export interface UrlSyntaxSignal {
  label: string;
  severity: 'info' | 'warning' | 'danger';
  detail: string;
}

export interface ThreatAnalysisResponse {
  advisoryNotice: string;
  inputMode?: AnalysisInputMode;
  verdictHeadline?: string;
  riskLevel: ThreatSeverity;
  riskScore: number;
  threatCategory: string;
  summary: string;
  redFlags: string[];
  tacticsDetected: string[];
  recommendedActions: string[];
  safeResponses?: string[];
  urlSyntaxSignals: UrlSyntaxSignal[];
  urlChecks?: UrlCheckItem[];
  sensitiveDataWarning: boolean;
  redactedPersonalInfo?: boolean;
  redactedPreview: string;
  modelUsed: string;
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  role: 'citizen' | 'admin';
  accountStatus?: 'active' | 'suspended';
  xp: number;
  streakDays: number;
  completedModules: string[];
  completedPhishingIds: string[];
  completedSimulationIds: string[];
  completedAppAuditIds: string[];
  completedArticleIds: string[];
  earnedBadges: string[];
  quizzesTaken: number;
  bestQuizPercent: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizResultRecord {
  id?: string;
  ownerUid: string;
  category: QuizTrack;
  score: number;
  total: number;
  percent: number;
  xpEarned: number;
  durationSeconds: number;
  createdAt?: string | number;
}

export interface ThreatHistoryRecord {
  id?: string;
  ownerUid: string;
  inputType: 'message' | 'url' | 'combined';
  redactedPreview: string;
  riskLevel: ThreatSeverity;
  riskScore: number;
  threatCategory: string;
  summary: string;
  createdAt?: string | number;
}

export type ReportCategory =
  | 'phishing'
  | 'digital_arrest'
  | 'malicious_app'
  | 'financial_fraud'
  | 'impersonation';

export type ReportChannel =
  | 'email'
  | 'sms'
  | 'phone_call'
  | 'video_call'
  | 'messaging_app'
  | 'website'
  | 'app_store';

export type ReportStatus = 'submitted' | 'under_review' | 'resolved';

export interface ScamReportRecord {
  id?: string;
  referenceCode: string;
  reporterUid: string;
  category: ReportCategory;
  severity: ThreatSeverity;
  channel: ReportChannel;
  title: string;
  description: string;
  moneyLost: boolean;
  status: ReportStatus;
  adminNote: string;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  category: string;
  accent: 'blue' | 'cyan' | 'purple' | 'emerald';
}

export interface CmsArticleRecord {
  id?: string;
  title: string;
  category: string;
  level: LearningLevel;
  readMinutes: number;
  summary: string;
  body: string;
  createdByUid: string;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface CmsQuizQuestionRecord {
  id?: string;
  category: QuizCategory;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  createdByUid: string;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface CmsCategoryRecord {
  id?: string;
  name: string;
  description: string;
  status: 'active' | 'archived';
  createdByUid: string;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface AnnouncementRecord {
  id?: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'urgent';
  active: boolean;
  createdByUid: string;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface CyberBotMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  emergencyGuidance?: boolean;
  sensitiveDataWarning?: boolean;
  redactedPersonalInfo?: boolean;
}

export interface CyberBotApiResponse {
  reply: string;
  emergencyGuidance: boolean;
  sensitiveDataWarning: boolean;
  redactedPersonalInfo: boolean;
  modelUsed: string;
}

export interface SqlBookmarkedArticle {
  id: number;
  articleId: string;
  title: string;
  category: string;
  createdAt: string;
}

export interface SqlArticleRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  level: LearningLevel;
  summary: string;
  content: string;
  readingTime: number;
  thumbnail: string;
  thumbnailAlt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SqlAccountBundle {
  profile: {
    uid: string;
    fullName: string;
    email: string;
    role: 'citizen' | 'admin';
    accountStatus: 'active' | 'suspended';
    xp: number;
    streakDays: number;
    quizzesTaken: number;
    bestQuizPercent: number;
    createdAt: string;
    updatedAt: string;
  };
  quizResults: Array<{
    id: number;
    category: string;
    score: number;
    total: number;
    percent: number;
    xpEarned: number;
    durationSeconds: number;
    createdAt: string;
  }>;
  learningProgress: Array<{
    id: number;
    itemType: string;
    itemId: string;
    moduleName?: string;
    completionStatus?: string;
    progressPercentage?: number;
    completedAt: string;
    updatedAt?: string;
  }>;
  achievements: Array<{
    id: number;
    badgeId: string;
    achievementName?: string;
    earnedAt: string;
  }>;
  bookmarkedArticles: SqlBookmarkedArticle[];
}

export type SelfAssessmentLevel =
  | 'Needs Improvement'
  | 'Moderate Protection'
  | 'Strong Cyber Awareness';

export interface SelfAssessmentQuestion {
  id: string;
  domain: string;
  question: string;
  helperContext: string;
  whyItMatters: string;
  recommendation: string;
  priority: 'high' | 'medium';
  relatedRoute: RouteId;
  relatedLabel: string;
}

export interface SelfAssessmentDomainScore {
  domain: string;
  yesCount: number;
  totalCount: number;
  percent: number;
}

export interface SelfAssessmentEvaluation {
  score: number;
  total: number;
  percent: number;
  level: SelfAssessmentLevel;
  weakHabits: SelfAssessmentQuestion[];
  strongHabits: SelfAssessmentQuestion[];
  domainBreakdown: SelfAssessmentDomainScore[];
}

export interface SelfAssessmentRecord {
  id?: string;
  ownerUid: string;
  score: number;
  total: number;
  percent: number;
  level: SelfAssessmentLevel;
  weakHabitIds: string[];
  consentGiven: true;
  createdAt?: string | number;
}
