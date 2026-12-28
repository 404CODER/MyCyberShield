import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeAppPermissions,
  buildQuizSession,
  buildUrlCheckMatrix,
  buildWeeklyActivitySeries,
  classifySelfAssessmentLevel,
  computeAdminAnalytics,
  computeLevelFromXp,
  computeOverallAwarenessScore,
  computeQuizScore,
  computeSelfAssessmentResult,
  computeUnlockedBadgeIds,
  detectFinancialEmergency,
  detectSensitiveCredentials,
  evaluatePhishingIndicators,
  formatSelfAssessmentReportText,
  generateReportRef,
  getPersonalizedQuizRecommendations,
  inspectUrlSyntax,
  isSafeHttpUrl,
  minimizePersonalDataForAi,
  parseUrlAnatomy,
  redactSensitiveText,
  validateAnnouncementInput,
  validateCmsArticleInput,
  validateCmsCategoryInput,
  validateCmsQuizInput,
  validateCyberBotInput,
  validateEmailAddress,
  validatePasswordStrength,
  validateRegistrationInput,
  validateReportInput,
} from './security';
import { QUIZ_CATEGORY_META, QUIZ_QUESTIONS } from '../data/cybershieldData';
import {
  CRIME_REPORTING_GUIDES,
  INCIDENT_RESPONSE_SCENARIOS,
  MONEY_LOSS_ACTION_PLAN,
  OFFICIAL_HELPLINE_NUMBER,
  OFFICIAL_INDIA_PORTAL_URL,
  REPORTING_PREP_CHECKLIST,
} from '../data/reportingData';
import {
  CYBER_TIPS_OF_THE_DAY,
  LEARNING_HUB_ARTICLES,
  LEARNING_HUB_CATEGORIES,
  LEARNING_LEVELS,
  VIDEO_LEARNING_CARDS,
} from '../data/learningHubData';
import { SELF_ASSESSMENT_QUESTIONS } from '../data/selfAssessmentData';
import { TRANSLATIONS } from '../data/translations';
import { QUIZ_QUESTION_TRANSLATIONS } from '../data/quizTranslations';

test('inspectUrlSyntax flags raw IP, HTTP, and suspicious TLD', () => {
  const result = inspectUrlSyntax('http://192.168.1.25/sbi-kyc-update.xyz');
  assert.equal(result.validSyntax, true);
  assert.ok(result.heuristicScore >= 50);
  assert.ok(result.signals.some((s) => s.label.includes('Raw IP')));
  assert.ok(result.signals.some((s) => s.label.includes('HTTP')));
});

test('inspectUrlSyntax blocks dangerous javascript scheme without executing', () => {
  const result = inspectUrlSyntax('javascript:alert(1)');
  assert.equal(result.validSyntax, false);
  assert.equal(result.normalizedHost, 'blocked-scheme');
  assert.ok(result.heuristicScore >= 90);
});

test('inspectUrlSyntax flags deceptive @ sign and punycode', () => {
  const result = inspectUrlSyntax('https://bank.com@xn--pypal-4ve.click/login');
  assert.ok(result.signals.some((s) => s.label.includes('@')));
  assert.ok(result.signals.some((s) => s.label.includes('Punycode')));
  assert.ok(result.signals.some((s) => s.label.includes('.click')));
});

test('detectSensitiveCredentials and redactSensitiveText mask OTPs and cards', () => {
  const sample = 'My OTP: 482910 and password=SuperSecret123 card 4532 1234 5678 9012';
  const check = detectSensitiveCredentials(sample);
  assert.equal(check.found, true);
  assert.ok(check.labels.length >= 2);
  const redacted = redactSensitiveText(sample);
  assert.ok(!redacted.includes('482910'));
  assert.ok(!redacted.includes('SuperSecret123'));
  assert.ok(!redacted.includes('4532 1234'));
  assert.ok(redacted.includes('[REDACTED]'));
});

test('validateReportInput blocks short entries and sensitive credentials', () => {
  const bad = validateReportInput({ title: 'Scam', description: 'Too short' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 2);

  const credLeak = validateReportInput({
    title: 'Suspicious SMS about bank KYC',
    description: 'They texted asking for my OTP: 774219 immediately.',
  });
  assert.equal(credLeak.valid, false);
  assert.ok(credLeak.errors.some((e) => e.includes('credentials')));

  const good = validateReportInput({
    title: 'Fake courier arrest video call',
    description: 'Caller pretended to be customs and asked me to stay on a video call to verify funds.',
  });
  assert.equal(good.valid, true);
});

test('computeQuizScore and computeLevelFromXp calculate accurately', () => {
  const scored = computeQuizScore(8, 10);
  assert.equal(scored.percent, 80);
  assert.equal(scored.xpEarned, 240);
  assert.equal(scored.grade, 'Strong Defense');

  const guardian = computeQuizScore(9, 10, 20);
  assert.equal(guardian.percent, 90);
  assert.equal(guardian.grade, 'Cyber Guardian');

  const lvl = computeLevelFromXp(520);
  assert.equal(lvl.level, 3);
  assert.equal(lvl.title, 'Digital Defender');
  assert.equal(lvl.currentLevelXp, 20);
});

test('computeUnlockedBadgeIds awards expected milestones and quiz badges', () => {
  const badges = computeUnlockedBadgeIds({
    completedPhishingIds: ['p1', 'p2', 'p3'],
    completedSimulationIds: ['s1'],
    completedAppAuditIds: ['a1', 'a2'],
    completedArticleIds: ['l1', 'l2', 'l3'],
    quizzesTaken: 1,
    bestQuizPercent: 90,
    xp: 550,
  });
  assert.ok(badges.includes('phish_spotter'));
  assert.ok(badges.includes('inbox_sentinel'));
  assert.ok(badges.includes('calm_verifier'));
  assert.ok(badges.includes('permission_auditor'));
  assert.ok(badges.includes('knowledge_seeker'));
  assert.ok(badges.includes('cyber_ace'));
  assert.ok(badges.includes('shield_veteran'));
  assert.ok(badges.includes('cyber_beginner'));
  assert.ok(badges.includes('cyber_guardian'));

  const quizOnly = computeUnlockedBadgeIds(
    {
      completedPhishingIds: [],
      completedSimulationIds: [],
      completedAppAuditIds: [],
      completedArticleIds: [],
      quizzesTaken: 3,
      bestQuizPercent: 80,
      xp: 300,
    },
    [
      { category: 'phishing', percent: 80 },
      { category: 'digital_arrest', percent: 70 },
      { category: 'malicious_apps', percent: 80 },
    ]
  );
  assert.ok(quizOnly.includes('cyber_beginner'));
  assert.ok(quizOnly.includes('phishing_spotter'));
  assert.ok(quizOnly.includes('scam_detective'));
  assert.ok(quizOnly.includes('app_safety_expert'));
  assert.ok(quizOnly.includes('cyber_guardian'));
});

test('QUIZ_QUESTIONS provides exactly 10 questions for each of the 6 categories', () => {
  assert.equal(QUIZ_CATEGORY_META.length, 6);
  assert.equal(QUIZ_QUESTIONS.length, 60);
  for (const cat of QUIZ_CATEGORY_META) {
    const session = buildQuizSession(cat.id, QUIZ_QUESTIONS, 10);
    assert.equal(session.length, 10);
    assert.ok(session.every((q) => q.category === cat.id));
  }
  const mixed = buildQuizSession('all', QUIZ_QUESTIONS, 10);
  assert.equal(mixed.length, 10);
  const categoriesInMixed = new Set(mixed.map((q) => q.category));
  assert.equal(categoriesInMixed.size, 6);
});

test('getPersonalizedQuizRecommendations prioritizes missed categories and handles perfection', () => {
  const missed = getPersonalizedQuizRecommendations(
    { phishing: 2, payment_safety: 1 },
    70,
    'all'
  );
  assert.equal(missed.length, 2);
  assert.equal(missed[0].category, 'phishing');
  assert.equal(missed[0].priority, 'high');

  const perfect = getPersonalizedQuizRecommendations({}, 100, 'digital_arrest');
  assert.equal(perfect.length, 1);
  assert.equal(perfect[0].priority, 'low');
  assert.ok(perfect[0].title.includes('Digital Arrest'));
});

test('generateReportRef matches blueprint regex and isSafeHttpUrl rejects javascript', () => {
  const ref = generateReportRef();
  assert.match(ref, /^CS-[A-Z0-9-]+$/);
  assert.equal(isSafeHttpUrl('https://cybercrime.gov.in'), true);
  assert.equal(isSafeHttpUrl('javascript:void(0)'), false);
});

test('parseUrlAnatomy splits subdomains, registered domain, and multi-part TLD accurately', () => {
  const parts = parseUrlAnatomy('https://login.secure.my-bank.co.uk/verify?id=42');
  assert.equal(parts.valid, true);
  assert.equal(parts.protocol, 'https');
  assert.equal(parts.subdomain, 'login.secure');
  assert.equal(parts.registeredDomain, 'my-bank');
  assert.equal(parts.tld, '.co.uk');
  assert.equal(parts.pathAndQuery, '/verify?id=42');

  const blocked = parseUrlAnatomy('javascript:alert(1)');
  assert.equal(blocked.valid, false);
});

test('inspectUrlSyntax detects brand typosquatting and excessive hyphens', () => {
  const res = inspectUrlSyntax('https://swiftp0st-urgent-track-fee.click/pay');
  assert.ok(res.signals.some((s) => s.label.includes('typosquatting')));
  assert.ok(res.signals.some((s) => s.label.includes('hyphens')));
});

test('evaluatePhishingIndicators scores exact and partial matches fairly', () => {
  const exact = evaluatePhishingIndicators(
    ['suspicious_link', 'urgent_language'],
    ['suspicious_link', 'urgent_language']
  );
  assert.equal(exact.exactMatch, true);
  assert.equal(exact.scorePercent, 100);
  assert.equal(exact.xpEarned, 75);

  const partial = evaluatePhishingIndicators(
    ['suspicious_link', 'suspicious_attachment'],
    ['suspicious_link', 'urgent_language']
  );
  assert.equal(partial.exactMatch, false);
  assert.deepEqual(partial.hits, ['suspicious_link']);
  assert.deepEqual(partial.missed, ['urgent_language']);
  assert.deepEqual(partial.falsePositives, ['suspicious_attachment']);
});

test('analyzeAppPermissions evaluates reasonable vs excessive permissions by category', () => {
  const nav = analyzeAppPermissions('navigation', ['location']);
  assert.equal(nav.overallLevel, 'reasonable');
  assert.equal(nav.riskScore, 0);
  assert.equal(nav.evaluations[0].verdict, 'expected');

  const calcContacts = analyzeAppPermissions('calculator', ['contacts']);
  assert.equal(calcContacts.overallLevel, 'review');
  assert.equal(calcContacts.evaluations[0].verdict, 'unnecessary');
  assert.ok(calcContacts.evaluations[0].reason.includes('math'));

  const torchSms = analyzeAppPermissions('flashlight', ['camera', 'sms']);
  assert.equal(torchSms.overallLevel, 'excessive');
  assert.equal(torchSms.evaluations.find((e) => e.key === 'camera')?.verdict, 'expected');
  assert.equal(torchSms.evaluations.find((e) => e.key === 'sms')?.verdict, 'critical');

  const trojan = analyzeAppPermissions('banking', ['sms', 'accessibility', 'notifications']);
  assert.equal(trojan.overallLevel, 'excessive');
  assert.ok(trojan.riskScore >= 85);

  const phoneOverlay = analyzeAppPermissions('calculator', ['phone', 'overlay']);
  assert.equal(phoneOverlay.overallLevel, 'excessive');
  assert.equal(phoneOverlay.evaluations.find((e) => e.key === 'phone')?.verdict, 'unnecessary');
  assert.equal(phoneOverlay.evaluations.find((e) => e.key === 'overlay')?.verdict, 'critical');
});

test('minimizePersonalDataForAi strips phone, email user, and tokens while preserving domain', () => {
  const sample = 'Call +1 555-234-5678 or write john.doe@fake-bank.xyz with link https://x.test/a?otp=991122&ok=1';
  const result = minimizePersonalDataForAi(sample);
  assert.equal(result.redacted, true);
  assert.ok(!result.sanitized.includes('555-234-5678'));
  assert.ok(!result.sanitized.includes('john.doe'));
  assert.ok(!result.sanitized.includes('991122'));
  assert.ok(result.sanitized.includes('@fake-bank.xyz'));
});

test('buildUrlCheckMatrix produces 6 checks and flags suspicious URL characteristics', () => {
  const matrix = buildUrlCheckMatrix('http://login.secure.swiftp0st-alert-fee.click/pay');
  assert.equal(matrix.length, 6);
  assert.equal(matrix[0].status, 'danger');
  assert.equal(matrix[1].status, 'danger');
});

test('Indian reporting module includes all 6 crime guides, checklist items, money-loss steps, and official links', () => {
  assert.equal(OFFICIAL_HELPLINE_NUMBER, '1930');
  assert.equal(OFFICIAL_INDIA_PORTAL_URL, 'https://cybercrime.gov.in/');
  assert.equal(isSafeHttpUrl(OFFICIAL_INDIA_PORTAL_URL), true);
  assert.equal(CRIME_REPORTING_GUIDES.length, 6);
  assert.equal(REPORTING_PREP_CHECKLIST.length, 6);
  assert.equal(MONEY_LOSS_ACTION_PLAN.length, 6);
  assert.ok(INCIDENT_RESPONSE_SCENARIOS.length >= 5);
  assert.ok(CRIME_REPORTING_GUIDES.every((g) => g.steps.length >= 4));
  assert.ok(INCIDENT_RESPONSE_SCENARIOS.every((s) => s.options.length >= 2));
});

test('Learning Hub covers all 8 categories, 3 levels, preserved IDs, tips, and safe video links', () => {
  assert.equal(LEARNING_HUB_CATEGORIES.length, 8);
  assert.deepEqual(LEARNING_LEVELS, ['Beginner', 'Intermediate', 'Advanced']);

  const coveredCategories = new Set(LEARNING_HUB_ARTICLES.map((a) => a.category));
  for (const cat of LEARNING_HUB_CATEGORIES) {
    assert.ok(coveredCategories.has(cat), `Missing articles for category: ${cat}`);
  }

  const coveredLevels = new Set(LEARNING_HUB_ARTICLES.map((a) => a.level));
  for (const lvl of LEARNING_LEVELS) {
    assert.ok(coveredLevels.has(lvl), `Missing articles for level: ${lvl}`);
  }

  for (const legacyId of [
    'guide-url-anatomy',
    'guide-digital-arrest-facts',
    'guide-mobile-permissions',
    'guide-otp-financial-safety',
    'guide-screen-sharing-risks',
    'guide-recovery-first-hour',
  ]) {
    assert.ok(LEARNING_HUB_ARTICLES.some((a) => a.id === legacyId));
  }

  assert.ok(CYBER_TIPS_OF_THE_DAY.length >= 8);
  assert.ok(VIDEO_LEARNING_CARDS.length >= 6);
  assert.ok(VIDEO_LEARNING_CARDS.every((v) => isSafeHttpUrl(v.url)));
});

test('computeOverallAwarenessScore and buildWeeklyActivitySeries aggregate real data accurately', () => {
  const score = computeOverallAwarenessScore({
    phishingPercent: 100,
    digitalArrestPercent: 100,
    maliciousAppsPercent: 50,
    generalCyberPercent: 50,
    averageQuizPercent: 80,
  });
  assert.equal(score, 76);

  const now = Date.UTC(2026, 11, 26, 12, 0, 0);
  const series = buildWeeklyActivitySeries(
    [
      { createdAt: now, kind: 'quiz' },
      { createdAt: now, kind: 'threat' },
      { createdAt: now - 86400000 * 2, kind: 'report' },
      { createdAt: now - 86400000 * 12, kind: 'quiz' },
    ],
    now
  );
  assert.equal(series.length, 7);
  assert.equal(series[6].quizzes, 1);
  assert.equal(series[6].scans, 1);
  assert.equal(series[6].total, 2);
  assert.equal(series[4].drafts, 1);
  assert.equal(series.reduce((sum, d) => sum + d.total, 0), 3);
});

test('CMS validation helpers enforce Firestore blueprint constraints', () => {
  const badArticle = validateCmsArticleInput({
    title: 'Hi',
    category: 'X',
    level: 'Expert',
    readMinutes: 0,
    summary: 'short',
    body: 'too short',
  });
  assert.equal(badArticle.valid, false);
  assert.equal(badArticle.errors.length, 6);

  const goodArticle = validateCmsArticleInput({
    title: 'Spotting Fake UPI Requests Safely',
    category: 'Online Banking Safety',
    level: 'Beginner',
    readMinutes: 4,
    summary: 'Learn how to verify collect requests before entering any PIN.',
    body: 'Always remember that entering your UPI PIN sends money out of your account.',
  });
  assert.equal(goodArticle.valid, true);

  const badQuiz = validateCmsQuizInput({
    category: 'unknown',
    difficulty: 'Beginner',
    question: 'Short?',
    options: ['A', '', 'C'],
    correctIndex: 5,
    explanation: 'Nope',
  });
  assert.equal(badQuiz.valid, false);

  const goodQuiz = validateCmsQuizInput({
    category: 'phishing',
    difficulty: 'Intermediate',
    question: 'Which action is safest when receiving an urgent bank KYC link?',
    options: [
      'Click quickly to avoid block',
      'Open the bank app directly to verify',
      'Forward to friends to check',
      'Reply with your OTP to confirm',
    ],
    correctIndex: 1,
    explanation: 'Always verify urgent banking messages through the official app or branch.',
  });
  assert.equal(goodQuiz.valid, true);

  assert.equal(
    validateCmsCategoryInput({ name: 'UPI Safety', description: 'Safe digital payments', status: 'active' }).valid,
    true
  );
  assert.equal(
    validateCmsCategoryInput({ name: 'A', description: 'No', status: 'deleted' }).valid,
    false
  );
  assert.equal(
    validateAnnouncementInput({
      title: 'Alert Notice',
      message: 'Never stay on video calls with callers claiming digital arrest.',
      severity: 'urgent',
      active: true,
    }).valid,
    true
  );
  assert.equal(
    validateAnnouncementInput({ title: 'No', message: 'short', severity: 'bad', active: false }).valid,
    false
  );
});

test('computeAdminAnalytics calculates totals, averages, top module, and distributions accurately', () => {
  const now = Date.UTC(2026, 11, 26, 12, 0, 0);
  const summary = computeAdminAnalytics(
    [
      {
        uid: 'u1',
        displayName: 'Asha',
        role: 'citizen',
        accountStatus: 'active',
        xp: 600,
        streakDays: 4,
        completedModules: ['phishing', 'quiz'],
        completedPhishingIds: ['p1', 'p2'],
        completedSimulationIds: [],
        completedAppAuditIds: [],
        completedArticleIds: ['a1', 'a2'],
        earnedBadges: ['cyber_guardian'],
        quizzesTaken: 2,
        bestQuizPercent: 90,
      },
      {
        uid: 'u2',
        displayName: 'Rohan',
        role: 'admin',
        accountStatus: 'suspended',
        xp: 0,
        streakDays: 0,
        completedModules: [],
        completedPhishingIds: [],
        completedSimulationIds: [],
        completedAppAuditIds: [],
        completedArticleIds: [],
        earnedBadges: [],
        quizzesTaken: 0,
        bestQuizPercent: 0,
      },
    ],
    [
      { ownerUid: 'u1', category: 'phishing', score: 8, total: 10, percent: 80, xpEarned: 240, durationSeconds: 90, createdAt: now },
      { ownerUid: 'u1', category: 'phishing', score: 10, total: 10, percent: 100, xpEarned: 290, durationSeconds: 70, createdAt: now - 86400000 },
    ],
    now
  );

  assert.equal(summary.totalUsers, 2);
  assert.equal(summary.engagedUsers, 1);
  assert.equal(summary.suspendedUsers, 1);
  assert.equal(summary.adminUsersCount, 1);
  assert.equal(summary.totalQuizAttempts, 2);
  assert.equal(summary.averageQuizPercent, 90);
  assert.equal(summary.mostCompletedModule?.key, 'phishing');
  assert.equal(summary.quizPerformanceByCategory.find((c) => c.category === 'phishing')?.avgPercent, 90);
  assert.equal(summary.progressDistribution.find((d) => d.tier === 'Guardian (500+)')?.count, 1);
  assert.equal(summary.participationTrend.reduce((s, d) => s + d.attempts, 0), 2);
});

test('CyberBot helpers detect financial emergencies and validate message length', () => {
  assert.equal(detectFinancialEmergency('Someone stole money and there was an unauthorized debit from my account'), true);
  assert.equal(detectFinancialEmergency('I shared my OTP by mistake'), true);
  assert.equal(detectFinancialEmergency('How can I identify a fake APK?'), false);

  assert.equal(validateCyberBotInput('   ').valid, false);
  assert.equal(validateCyberBotInput('x'.repeat(1600)).valid, false);
  assert.equal(validateCyberBotInput('What is phishing?').valid, true);
});

test('Auth validation helpers verify email format, password strength, and registration fields', () => {
  assert.equal(validateEmailAddress('asha@example.com'), true);
  assert.equal(validateEmailAddress('not-an-email'), false);
  assert.equal(validateEmailAddress('a@b'), false);

  const weak = validatePasswordStrength('abc');
  assert.equal(weak.valid, false);
  assert.equal(weak.label, 'Weak');

  const strong = validatePasswordStrength('Shield2026');
  assert.equal(strong.valid, true);
  assert.equal(strong.label, 'Strong');

  const mismatch = validateRegistrationInput({
    fullName: 'A',
    email: 'invalid',
    password: 'weak',
    confirmPassword: 'other',
  });
  assert.equal(mismatch.valid, false);
  assert.equal(mismatch.errors.length, 4);

  const ok = validateRegistrationInput({
    fullName: 'Asha Verma',
    email: 'asha.verma@example.com',
    password: 'Shield2026',
    confirmPassword: 'Shield2026',
  });
  assert.equal(ok.valid, true);
});

test('Self-Assessment covers all 10 habits, classifies 3 levels, prioritizes gaps, and builds report text', () => {
  assert.equal(SELF_ASSESSMENT_QUESTIONS.length, 10);
  assert.equal(classifySelfAssessmentLevel(30), 'Needs Improvement');
  assert.equal(classifySelfAssessmentLevel(60), 'Moderate Protection');
  assert.equal(classifySelfAssessmentLevel(90), 'Strong Cyber Awareness');

  const mixedAnswers: Record<string, boolean> = {
    'unique-passwords': false,
    'two-factor-auth': true,
    'verify-links': false,
    'trusted-app-sources': true,
    'review-app-permissions': false,
    'avoid-sharing-otps': true,
    'verify-gov-calls': true,
    'update-smartphone': true,
    'check-payment-urls': true,
    'protect-personal-info': false,
  };
  const result = computeSelfAssessmentResult(mixedAnswers, SELF_ASSESSMENT_QUESTIONS);
  assert.equal(result.score, 6);
  assert.equal(result.total, 10);
  assert.equal(result.percent, 60);
  assert.equal(result.level, 'Moderate Protection');
  assert.equal(result.weakHabits.length, 4);
  assert.equal(result.strongHabits.length, 6);
  assert.equal(result.weakHabits[0].priority, 'high');

  const report = formatSelfAssessmentReportText(result, new Date('2026-12-27T00:00:00Z'));
  assert.ok(report.includes('6 / 10 (60%)'));
  assert.ok(report.includes('Moderate Protection'));
  assert.ok(report.includes('1930'));
  assert.ok(report.includes('https://cybercrime.gov.in/'));
  assert.ok(report.includes('Do you use unique passwords for important accounts?'));
});

test('Multilingual translations cover English, Kannada, and Hindi across UI, self-assessment, and core quiz questions', () => {
  for (const lang of ['en', 'kn', 'hi'] as const) {
    assert.ok(TRANSLATIONS[lang], `Missing dictionary for ${lang}`);
    assert.ok(TRANSLATIONS[lang].navItems.home.length > 0);
    assert.ok(TRANSLATIONS[lang].a11y.dialogTitle.length > 0);
    assert.ok(TRANSLATIONS[lang].reporting.emergencyCallLabel.includes('1930'));
    assert.equal(Object.keys(TRANSLATIONS[lang].navItems).length, Object.keys(TRANSLATIONS.en.navItems).length);
    assert.equal(Object.keys(TRANSLATIONS[lang].routeTitles).length, Object.keys(TRANSLATIONS.en.routeTitles).length);
    assert.equal(Object.keys(TRANSLATIONS[lang].quiz.categories).length, 6);
    assert.equal(Object.keys(TRANSLATIONS[lang].learningHub.categories).length, 8);
  }

  for (const lang of ['kn', 'hi'] as const) {
    for (const q of SELF_ASSESSMENT_QUESTIONS) {
      const tr = TRANSLATIONS[lang].selfAssessment.questions[q.id];
      assert.ok(tr, `Missing ${lang} translation for self-assessment question ${q.id}`);
      assert.ok(tr.question.length > 5);
      assert.ok(tr.recommendation.length > 5);
    }

    const coreQuizIds = ['q1', 'q2', 'q5', 'q6', 'q9', 'q10', 'q31', 'q32', 'q41', 'q42', 'q51', 'q52'];
    for (const id of coreQuizIds) {
      const qt = QUIZ_QUESTION_TRANSLATIONS[lang]?.[id];
      assert.ok(qt, `Missing ${lang} translation for quiz question ${id}`);
      assert.ok(qt.question.length > 5);
      assert.equal(qt.options.length, 4);
      assert.ok(qt.explanation.length > 5);
    }
  }
});


