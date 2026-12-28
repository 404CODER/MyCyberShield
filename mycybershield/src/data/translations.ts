import type { QuizCategory, RouteId, SelfAssessmentLevel } from '../types/cybershield';

export type SupportedLanguage = 'en' | 'kn' | 'hi';

export type FontSizeScale = 'normal' | 'large' | 'xlarge';

export const LANGUAGE_META: Record<
  SupportedLanguage,
  { code: SupportedLanguage; label: string; nativeLabel: string; speechLang: string }
> = {
  en: { code: 'en', label: 'English', nativeLabel: 'English', speechLang: 'en-IN' },
  kn: { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speechLang: 'kn-IN' },
  hi: { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', speechLang: 'hi-IN' },
};

export interface UiDictionary {
  skipToContent: string;
  threatCheck: string;
  openMenu: string;
  closeMenu: string;
  signIn: string;
  createAccount: string;
  userProfile: string;
  navGroups: {
    overview: string;
    labs: string;
    tools: string;
    workspace: string;
  };
  navItems: Record<RouteId, string>;
  routeTitles: Record<RouteId, string>;
  a11y: {
    buttonLabel: string;
    dialogTitle: string;
    languageLabel: string;
    fontSizeLabel: string;
    fontNormal: string;
    fontLarge: string;
    fontXLarge: string;
    highContrastLabel: string;
    highContrastDesc: string;
    readPage: string;
    stopReading: string;
    readAloudShort: string;
    stopShort: string;
    resetDefaults: string;
    on: string;
    off: string;
    speechUnsupported: string;
    close: string;
  };
  footer: {
    tagline: string;
    platform: string;
    orgLegal: string;
    officialResources: string;
    emergencyCenter: string;
    about: string;
    contact: string;
    privacy: string;
    terms: string;
    copyright: string;
    otpWarning: string;
  };
  home: {
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    exploreThreats: string;
    checkSafety: string;
    trust1: string;
    trust2: string;
    trust3: string;
    pillarsKicker: string;
    pillarsTitle: string;
    pillarsDesc: string;
    phishingTitle: string;
    phishingDesc: string;
    phishingCta: string;
    arrestTitle: string;
    arrestDesc: string;
    arrestCta: string;
    appsTitle: string;
    appsDesc: string;
    appsCta: string;
  };
  common: {
    yes: string;
    no: string;
    next: string;
    previous: string;
    back: string;
    save: string;
    cancel: string;
    delete: string;
    retake: string;
    downloadReport: string;
    start: string;
    close: string;
  };
  reporting: {
    heroTitle: string;
    heroDesc: string;
    emergencyCallLabel: string;
    emergencyNote: string;
    officialPortalCta: string;
    neverShareWarning: string;
  };
  quiz: {
    heroKicker: string;
    heroTitle: string;
    heroDesc: string;
    startQuiz: string;
    mixedTrack: string;
    practiceMode: string;
    timedMode: string;
    submitAnswer: string;
    nextQuestion: string;
    seeResults: string;
    retakeQuiz: string;
    categories: Record<
      QuizCategory,
      { title: string; shortTitle: string; description: string; recommendedLabel: string }
    >;
  };
  selfAssessment: {
    heroKicker: string;
    heroTitle: string;
    heroDesc: string;
    startBtn: string;
    tryQuizBtn: string;
    card1Label: string;
    card1Title: string;
    card1Desc: string;
    card2Label: string;
    card2Title: string;
    card2Desc: string;
    card3Label: string;
    card3Title: string;
    card3Desc: string;
    classificationTitle: string;
    backOverview: string;
    questionOf: string;
    yesSub: string;
    noSub: string;
    goodHabit: string;
    needsAttention: string;
    nextQuestion: string;
    seeResults: string;
    scoreHeading: string;
    strongHabits: string;
    weakPractices: string;
    consentTitle: string;
    consentDesc: string;
    consentCheckbox: string;
    saveAccount: string;
    saveDevice: string;
    savedHistoryTitle: string;
    byAreaTitle: string;
    byAreaDesc: string;
    weakSectionTitle: string;
    weakSectionDesc: string;
    allGoodTitle: string;
    allGoodDesc: string;
    highPriority: string;
    recommended: string;
    whyItMatters: string;
    nextStep: string;
    emergencyPrompt: string;
    emergencyDetail: string;
    reportDownloaded: string;
    levels: Record<SelfAssessmentLevel, { label: string; summary: string }>;
    domains: Record<string, string>;
    questions: Record<
      string,
      {
        question: string;
        helperContext: string;
        whyItMatters: string;
        recommendation: string;
      }
    >;
  };
  learningHub: {
    heroKicker: string;
    heroTitle: string;
    heroDesc: string;
    tipOfDay: string;
    searchPlaceholder: string;
    allCategories: string;
    savedLabel: string;
    allLevels: string;
    categories: Record<string, string>;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, UiDictionary> = {
  en: {
    skipToContent: 'Skip to main content',
    threatCheck: 'Threat Check',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    signIn: 'Sign In',
    createAccount: 'Create Account',
    userProfile: 'User Profile',
    navGroups: {
      overview: 'Overview',
      labs: 'Awareness Labs',
      tools: 'Tools & Training',
      workspace: 'Workspace',
    },
    navItems: {
      home: 'Home',
      phishing: 'Phishing Awareness',
      'digital-arrest': 'Digital Arrest Scams',
      'malicious-apps': 'Malicious Apps',
      'ai-detector': 'AI Threat Detector',
      quiz: 'Safety Quiz',
      'self-assessment': 'Self-Assessment',
      'learning-hub': 'Learning Hub',
      reporting: 'Report & Help',
      dashboard: 'My Dashboard',
      profile: 'User Profile',
      login: 'Sign In',
      register: 'Create Account',
      'forgot-password': 'Forgot Password',
      'reset-password': 'Reset Password',
      admin: 'Admin Dashboard',
    },
    routeTitles: {
      home: 'CyberShield',
      phishing: 'Phishing Awareness',
      'digital-arrest': 'Digital Arrest Scam Awareness',
      'malicious-apps': 'Malicious Application Awareness',
      'ai-detector': 'AI Cyber Threat Detector',
      quiz: 'Cyber Safety Quiz',
      'self-assessment': 'Cyber Safety Self-Assessment',
      reporting: 'Report Cybercrime & Emergency Help',
      'learning-hub': 'Cybersecurity Learning Hub',
      dashboard: 'My Dashboard',
      profile: 'User Profile',
      login: 'Sign In',
      register: 'Create Account',
      'forgot-password': 'Forgot Password',
      'reset-password': 'Reset Password',
      admin: 'Admin Dashboard',
    },
    a11y: {
      buttonLabel: 'Accessibility & Language',
      dialogTitle: 'Language & Accessibility',
      languageLabel: 'Display Language',
      fontSizeLabel: 'Text Size',
      fontNormal: 'Standard',
      fontLarge: 'Large',
      fontXLarge: 'Extra Large',
      highContrastLabel: 'High-Contrast Mode',
      highContrastDesc: 'Stronger borders, brighter text, and pure dark background for easier reading.',
      readPage: 'Read This Page Aloud',
      stopReading: 'Stop Reading',
      readAloudShort: 'Read Aloud',
      stopShort: 'Stop',
      resetDefaults: 'Reset Settings',
      on: 'On',
      off: 'Off',
      speechUnsupported: 'Read-aloud is not supported in this browser.',
      close: 'Close',
    },
    footer: {
      tagline:
        'Citizen cybersecurity awareness platform for fake messages, digital arrest scams, and unsafe mobile apps. Guidance is educational and advisory.',
      platform: 'Platform',
      orgLegal: 'Organization & Legal',
      officialResources: 'Official Reporting Resources',
      emergencyCenter: 'Emergency Help Center',
      about: 'About',
      contact: 'Contact',
      privacy: 'Privacy Policy',
      terms: 'Terms',
      copyright: 'CyberShield. Educational awareness platform.',
      otpWarning: 'Never share OTPs, passwords, or banking PINs anywhere on this site.',
    },
    home: {
      kicker: 'CyberShield Awareness Platform · Citizen Digital Defense',
      heroTitle: 'Your Digital World. Your Responsibility. Your Security.',
      heroSubtitle:
        'Learn to identify fake messages, digital arrest scams, and unsafe mobile apps before they become a threat.',
      exploreThreats: 'Explore Cyber Threats',
      checkSafety: 'Check Your Cyber Safety',
      trust1: 'No OTPs or passwords requested',
      trust2: 'Links never opened automatically',
      trust3: 'Clear, simple guidance',
      pillarsKicker: 'Core Awareness Pillars',
      pillarsTitle: 'Understand the three threats targeting everyday citizens',
      pillarsDesc:
        'Hands-on fictional practice labs built to sharpen your instincts before scammers reach your phone or inbox.',
      phishingTitle: 'Phishing Awareness',
      phishingDesc: 'Identify fake emails, suspicious links, and misleading messages.',
      phishingCta: 'Explore Phishing Lab',
      arrestTitle: 'Digital Arrest Scams',
      arrestDesc: 'Recognize fake police threats, video-call pressure, and impersonation scams.',
      arrestCta: 'Start Call Simulation',
      appsTitle: 'Malicious Applications',
      appsDesc: 'Spot harmful APK files, unnecessary phone permissions, and fake app listings.',
      appsCta: 'Open App Safety Lab',
    },
    common: {
      yes: 'Yes',
      no: 'No',
      next: 'Next',
      previous: 'Previous',
      back: 'Back',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      retake: 'Retake',
      downloadReport: 'Download Report',
      start: 'Start',
      close: 'Close',
    },
    reporting: {
      heroTitle: 'Report Cybercrime. Take Action. Stay Protected.',
      heroDesc:
        'Clear step-by-step guidance for Indian citizens to respond quickly to online fraud, fake calls, and identity theft using official government channels.',
      emergencyCallLabel: 'Call 1930 Immediately',
      emergencyNote:
        'For financial cyber fraud, call 1930 right away. Quick reporting improves the chance of stopping stolen money.',
      officialPortalCta: 'Visit Official Portal (cybercrime.gov.in)',
      neverShareWarning:
        'Important warning: Never share OTPs, ATM PINs, CVVs, or banking passwords when reporting or speaking to anyone.',
    },
    quiz: {
      heroKicker: 'Interactive Knowledge Check',
      heroTitle: 'Cyber Safety Quiz',
      heroDesc:
        'Test your everyday awareness across phishing, digital arrest scams, app safety, passwords, and online payments — with simple explanations after every question.',
      startQuiz: 'Start Quiz',
      mixedTrack: 'Mixed Challenge (All 6 Topics)',
      practiceMode: 'Practice Mode (Instant explanations)',
      timedMode: 'Timed Mode',
      submitAnswer: 'Submit Answer',
      nextQuestion: 'Next Question',
      seeResults: 'See My Score',
      retakeQuiz: 'Retake Quiz',
      categories: {
        phishing: {
          title: 'Phishing Awareness',
          shortTitle: 'Phishing',
          description: 'Fake emails, SMS lures, suspicious links, and QR code tricks.',
          recommendedLabel: 'Open Phishing Lab',
        },
        digital_arrest: {
          title: 'Digital Arrest Scams',
          shortTitle: 'Digital Arrest',
          description: 'Fake officials, forged notices, video intimidation, and calm exits.',
          recommendedLabel: 'Try Call Simulation',
        },
        malicious_apps: {
          title: 'Malicious Applications',
          shortTitle: 'Malicious Apps',
          description: 'Harmful APK files, spyware signs, and unsafe app permissions.',
          recommendedLabel: 'Audit App Permissions',
        },
        password_security: {
          title: 'Password & Account Security',
          shortTitle: 'Passwords & 2FA',
          description: 'Strong passphrases, extra login codes, and keeping accounts locked.',
          recommendedLabel: 'Read Security Guides',
        },
        payment_safety: {
          title: 'Online Payment Safety',
          shortTitle: 'Payment Safety',
          description: 'UPI PIN myths, fake refund QR scams, and safe banking habits.',
          recommendedLabel: 'Review Fraud Response',
        },
        general_awareness: {
          title: 'General Cybersecurity Awareness',
          shortTitle: 'General Safety',
          description: 'Phone updates, backups, public Wi-Fi, and everyday privacy.',
          recommendedLabel: 'Browse Learning Hub',
        },
      },
    },
    selfAssessment: {
      heroKicker: 'Personal Security Check-Up',
      heroTitle: 'Cyber Safety Self-Assessment',
      heroDesc:
        'Answer 10 quick Yes or No questions about your everyday online habits to measure your safety level, spot weak practices, and download a personalized action plan.',
      startBtn: 'Start Self-Assessment',
      tryQuizBtn: 'Try Knowledge Quiz',
      card1Label: '10 Questions',
      card1Title: 'One habit at a time',
      card1Desc:
        'Simple Yes or No checks covering passwords, extra sign-in protection, links, apps, OTP safety, and payments.',
      card2Label: 'Actionable Report',
      card2Title: 'Downloadable summary',
      card2Desc:
        'See your percentage score, safety level, area breakdown, and download a plain-text report for offline use.',
      card3Label: 'Private by Default',
      card3Title: 'Saved only with consent',
      card3Desc:
        'Your answers stay private in this tab unless you explicitly choose to save a summary.',
      classificationTitle: 'How Your Score Is Classified',
      backOverview: 'Back to overview',
      questionOf: 'Question',
      yesSub: 'I do this regularly',
      noSub: 'Not consistently yet',
      goodHabit: 'Strong habit confirmed',
      needsAttention: 'Good catch — we will include a quick fix in your report',
      nextQuestion: 'Next Question',
      seeResults: 'See My Results',
      scoreHeading: 'Your Cyber Safety Score',
      strongHabits: 'Strong Habits',
      weakPractices: 'weak practices',
      consentTitle: 'Save Results (Optional & Consent-Only)',
      consentDesc:
        'CyberShield does not store your self-assessment automatically. Your answers stay private unless you check the box below and choose to save.',
      consentCheckbox:
        'I give consent to store my cyber safety score, performance level, and weak habit areas',
      saveAccount: 'Save to My Account',
      saveDevice: 'Save on This Device',
      savedHistoryTitle: 'Your Saved Assessments',
      byAreaTitle: 'Protection by Habit Area',
      byAreaDesc: 'Percentage of safe practices you currently follow in each area.',
      weakSectionTitle: 'Weak Security Practices & Personalized Recommendations',
      weakSectionDesc: 'Priority action steps based on the questions you answered No.',
      allGoodTitle: 'All Core Habits Confirmed',
      allGoodDesc: 'Great work — keep these habits active and review device settings regularly.',
      highPriority: 'High priority',
      recommended: 'Recommended',
      whyItMatters: 'Why it matters:',
      nextStep: 'Next step:',
      emergencyPrompt: 'Already experienced a scam or lost money online?',
      emergencyDetail:
        'Call India’s financial cyber fraud helpline 1930 immediately and report at the official portal.',
      reportDownloaded: 'Your plain-text Cyber Safety Report has been downloaded.',
      levels: {
        'Needs Improvement': {
          label: 'Needs Improvement',
          summary:
            'Several everyday security gaps leave your accounts and payments exposed. Start with the high-priority habits listed below to strengthen your defense quickly.',
        },
        'Moderate Protection': {
          label: 'Moderate Protection',
          summary:
            'You already practice core online safety habits, with a few important gaps remaining. Closing the weak areas below will sharply reduce your scam risk.',
        },
        'Strong Cyber Awareness': {
          label: 'Strong Cyber Awareness',
          summary:
            'Your daily habits show strong awareness against fake messages, impersonation, and unsafe apps. Keep reviewing these habits regularly as scams change.',
        },
      },
      domains: {
        'Passwords & Accounts': 'Passwords & Accounts',
        'Phishing & Links': 'Phishing & Links',
        'Mobile Safety': 'Mobile Safety',
        'Banking & Payments': 'Banking & Payments',
        'Scam Awareness': 'Scam Awareness',
        'Device Hygiene': 'Device Hygiene',
        'Privacy & Calls': 'Privacy & Calls',
      },
      questions: {},
    },
    learningHub: {
      heroKicker: 'Citizen Knowledge Library',
      heroTitle: 'Cybersecurity Learning Hub',
      heroDesc:
        'Simple, practical articles, daily safety tips, and curated official video guides designed for everyday citizens — no technical background needed.',
      tipOfDay: 'Cyber Tip of the Day',
      searchPlaceholder: 'Search topics, scams, UPI, passwords, or checklists...',
      allCategories: 'All Categories',
      savedLabel: 'Saved',
      allLevels: 'All Levels',
      categories: {
        'Phishing Awareness': 'Phishing Awareness',
        'Digital Arrest Scam Prevention': 'Digital Arrest Scam Prevention',
        'Mobile Application Security': 'Mobile Application Security',
        'Online Banking Safety': 'Online Banking Safety',
        'Password Protection': 'Password Protection',
        'Social Media Security': 'Social Media Security',
        'Identity Theft Prevention': 'Identity Theft Prevention',
        'Safe Internet Practices': 'Safe Internet Practices',
      },
    },
  },

  kn: {
    skipToContent: 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ನೇರವಾಗಿ ಹೋಗಿ',
    threatCheck: 'ಬೆದರಿಕೆ ಪರಿಶೀಲನೆ',
    openMenu: 'ಮೆನು ತೆರೆಯಿರಿ',
    closeMenu: 'ಮೆನು ಮುಚ್ಚಿರಿ',
    signIn: 'ಸೈನ್ ಇನ್',
    createAccount: 'ಖಾತೆ ತೆರೆಯಿರಿ',
    userProfile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    navGroups: {
      overview: 'ಅವಲೋಕನ',
      labs: 'ಜಾಗೃತಿ ಅಭ್ಯಾಸಗಳು',
      tools: 'ಪರಿಕರಗಳು ಮತ್ತು ತರಬೇತಿ',
      workspace: 'ನನ್ನ ವಿಭಾಗ',
    },
    navItems: {
      home: 'ಮುಖಪುಟ',
      phishing: 'ನಕಲಿ ಸಂದೇಶಗಳ ಜಾಗೃತಿ',
      'digital-arrest': 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ವಂಚನೆಗಳು',
      'malicious-apps': 'ಅಪಾಯಕಾರಿ ಆ್ಯಪ್‌ಗಳು',
      'ai-detector': 'AI ಬೆದರಿಕೆ ಪರಿಶೀಲಕ',
      quiz: 'ಸುರಕ್ಷತಾ ರಸಪ್ರಶ್ನೆ',
      'self-assessment': 'ಸ್ವಯಂ-ಮೌಲ್ಯಮಾಪನ',
      'learning-hub': 'ಕಲಿಕಾ ಕೇಂದ್ರ',
      reporting: 'ದೂರು ಮತ್ತು ಸಹಾಯ',
      dashboard: 'ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
      login: 'ಸೈನ್ ಇನ್',
      register: 'ಖಾತೆ ತೆರೆಯಿರಿ',
      'forgot-password': 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೀರಾ',
      'reset-password': 'ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ',
      admin: 'ಆಡಳಿತ ವಿಭಾಗ',
    },
    routeTitles: {
      home: 'CyberShield',
      phishing: 'ನಕಲಿ ಸಂದೇಶಗಳ (ಫಿಶಿಂಗ್) ಜಾಗೃತಿ',
      'digital-arrest': 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ವಂಚನೆ ಜಾಗೃತಿ',
      'malicious-apps': 'ಅಪಾಯಕಾರಿ ಮೊಬೈಲ್ ಆ್ಯಪ್‌ಗಳ ಜಾಗೃತಿ',
      'ai-detector': 'AI ಸೈಬರ್ ಬೆದರಿಕೆ ಪರಿಶೀಲಕ',
      quiz: 'ಸೈಬರ್ ಸುರಕ್ಷತಾ ರಸಪ್ರಶ್ನೆ',
      'self-assessment': 'ಸೈಬರ್ ಸುರಕ್ಷತಾ ಸ್ವಯಂ-ಮೌಲ್ಯಮಾಪನ',
      reporting: 'ಸೈಬರ್ ಅಪರಾಧ ದೂರು ಮತ್ತು ತುರ್ತು ಸಹಾಯ',
      'learning-hub': 'ಸೈಬರ್ ಸುರಕ್ಷತಾ ಕಲಿಕಾ ಕೇಂದ್ರ',
      dashboard: 'ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      profile: 'ಬಳಕೆದಾರರ ಪ್ರೊಫೈಲ್',
      login: 'ಸೈನ್ ಇನ್ ಮಾಡಿ',
      register: 'ಹೊಸ ಖಾತೆ ತೆರೆಯಿರಿ',
      'forgot-password': 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೀರಾ?',
      'reset-password': 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ',
      admin: 'ಆಡಳಿತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    },
    a11y: {
      buttonLabel: 'ಭಾಷೆ ಮತ್ತು ಸುಲಭ ಬಳಕೆ',
      dialogTitle: 'ಭಾಷೆ ಮತ್ತು ಸುಲಭ ಬಳಕೆ',
      languageLabel: 'ಪ್ರದರ್ಶನ ಭಾಷೆ',
      fontSizeLabel: 'ಅಕ್ಷರದ ಗಾತ್ರ',
      fontNormal: 'ಸಾಮಾನ್ಯ',
      fontLarge: 'ದೊಡ್ಡದು',
      fontXLarge: 'ಅತಿ ದೊಡ್ಡದು',
      highContrastLabel: 'ಹೆಚ್ಚಿನ ಸ್ಪಷ್ಟತೆಯ ನೋಟ',
      highContrastDesc: 'ಸುಲಭವಾಗಿ ಓದಲು ಸ್ಪಷ್ಟವಾದ ಗಡಿಗಳು, ಪ್ರಕಾಶಮಾನವಾದ ಅಕ್ಷರಗಳು ಮತ್ತು ಗಾಢ ಕಪ್ಪು ಹಿನ್ನೆಲೆ.',
      readPage: 'ಈ ಪುಟವನ್ನು ಓದಿ ಕೇಳಿಸಿ',
      stopReading: 'ಓದುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
      readAloudShort: 'ಓದಿ ಕೇಳಿಸಿ',
      stopShort: 'ನಿಲ್ಲಿಸಿ',
      resetDefaults: 'ಮೂಲ ಸ್ಥಿತಿಗೆ ಮರಳಿಸಿ',
      on: 'ಚಾಲೂ',
      off: 'ಬಂದ್',
      speechUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಓದಿ ಕೇಳಿಸುವ ಸೌಲಭ್ಯ ಲಭ್ಯವಿಲ್ಲ.',
      close: 'ಮುಚ್ಚಿರಿ',
    },
    footer: {
      tagline:
        'ನಕಲಿ ಸಂದೇಶಗಳು, ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ಬೆದರಿಕೆಗಳು ಮತ್ತು ಅಪಾಯಕಾರಿ ಆ್ಯಪ್‌ಗಳ ಬಗ್ಗೆ ನಾಗರಿಕರಿಗೆ ಸರಳ ಸೈಬರ್ ಸುರಕ್ಷತಾ ಜಾಗೃತಿ ವೇದಿಕೆ.',
      platform: 'ವೇದಿಕೆ',
      orgLegal: 'ಸಂಸ್ಥೆ ಮತ್ತು ನಿಯಮಗಳು',
      officialResources: 'ಅಧಿಕೃತ ದೂರು ಸಂಪನ್ಮೂಲಗಳು',
      emergencyCenter: 'ತುರ್ತು ಸಹಾಯ ಕೇಂದ್ರ',
      about: 'ನಮ್ಮ ಬಗ್ಗೆ',
      contact: 'ಸಂಪರ್ಕಿಸಿ',
      privacy: 'ಗೌಪ್ಯತಾ ನೀತಿ',
      terms: 'ಬಳಕೆಯ ನಿಯಮಗಳು',
      copyright: 'CyberShield. ಶೈಕ್ಷಣಿಕ ಜಾಗೃತಿ ವೇದಿಕೆ.',
      otpWarning: 'ಈ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಯಾವುದೇ ಕಾರಣಕ್ಕೂ OTP, ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ ಬ್ಯಾಂಕ್ PIN ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
    },
    home: {
      kicker: 'CyberShield ಜಾಗೃತಿ ವೇದಿಕೆ · ನಾಗರಿಕರ ಡಿಜಿಟಲ್ ರಕ್ಷಣೆ',
      heroTitle: 'ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಜಗತ್ತು. ನಿಮ್ಮ ಜವಾಬ್ದಾರಿ. ನಿಮ್ಮ ಸುರಕ್ಷತೆ.',
      heroSubtitle:
        'ನಕಲಿ ಸಂದೇಶಗಳು, ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ವಂಚನೆಗಳು ಮತ್ತು ಅಪಾಯಕಾರಿ ಮೊಬೈಲ್ ಆ್ಯಪ್‌ಗಳನ್ನು ಮೋಸವಾಗುವ ಮುನ್ನವೇ ಗುರುತಿಸುವುದನ್ನು ಕಲಿಯಿರಿ.',
      exploreThreats: 'ಸೈಬರ್ ಅಪಾಯಗಳನ್ನು ತಿಳಿಯಿರಿ',
      checkSafety: 'ನಿಮ್ಮ ಸುರಕ್ಷತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ',
      trust1: 'OTP ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದಿಲ್ಲ',
      trust2: 'ಲಿಂಕ್‌ಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ತೆರೆಯುವುದಿಲ್ಲ',
      trust3: 'ಸರಳ ಮತ್ತು ಸ್ಪಷ್ಟ ಮಾರ್ಗದರ್ಶನ',
      pillarsKicker: 'ಪ್ರಮುಖ ಜಾಗೃತಿ ವಿಭಾಗಗಳು',
      pillarsTitle: 'ಸಾಮಾನ್ಯ ಜನರನ್ನು ಗುರಿಯಾಗಿಸುವ ಮೂರು ಪ್ರಮುಖ ವಂಚನೆಗಳು',
      pillarsDesc:
        'ವಂಚಕರು ನಿಮ್ಮ ಫೋನ್ ಅಥವಾ ಇಮೇಲ್ ತಲುಪುವ ಮುನ್ನವೇ ಎಚ್ಚರಿಕೆಯಿಂದ ಇರುವುದನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ.',
      phishingTitle: 'ನಕಲಿ ಸಂದೇಶಗಳ (ಫಿಶಿಂಗ್) ಜಾಗೃತಿ',
      phishingDesc: 'ನಕಲಿ ಇಮೇಲ್, ಸಂಶಯಾಸ್ಪದ ಲಿಂಕ್ ಮತ್ತು ಮೋಸದ ಸಂದೇಶಗಳನ್ನು ಗುರುತಿಸಿ.',
      phishingCta: 'ಅಭ್ಯಾಸ ಪ್ರಾರಂಭಿಸಿ',
      arrestTitle: 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ವಂಚನೆಗಳು',
      arrestDesc: 'ನಕಲಿ ಪೊಲೀಸ್ ಕರೆಗಳು, ವೀಡಿಯೋ ಬೆದರಿಕೆಗಳು ಮತ್ತು ಹಣ ವಸೂಲಿ ತಂತ್ರಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.',
      arrestCta: 'ಕರೆ ಅಭ್ಯಾಸ ನೋಡಿ',
      appsTitle: 'ಅಪಾಯಕಾರಿ ಆ್ಯಪ್‌ಗಳು',
      appsDesc: 'ನಕಲಿ APK ಫೈಲ್‌ಗಳು ಮತ್ತು ಅನಗತ್ಯ ಫೋನ್ ಅನುಮತಿಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ.',
      appsCta: 'ಆ್ಯಪ್ ಸುರಕ್ಷತಾ ವಿಭಾಗ',
    },
    common: {
      yes: 'ಹೌದು',
      no: 'ಇಲ್ಲ',
      next: 'ಮುಂದೆ',
      previous: 'ಹಿಂದೆ',
      back: 'ಹಿಂದಕ್ಕೆ',
      save: 'ಉಳಿಸಿ',
      cancel: 'ರದ್ದುಮಾಡಿ',
      delete: 'ಅಳಿಸಿ',
      retake: 'ಮತ್ತೆ ಮಾಡಿ',
      downloadReport: 'ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
      start: 'ಪ್ರಾರಂಭಿಸಿ',
      close: 'ಮುಚ್ಚಿರಿ',
    },
    reporting: {
      heroTitle: 'ಸೈಬರ್ ಅಪರಾಧವನ್ನು ವರದಿ ಮಾಡಿ. ಕ್ರಮ ಕೈಗೊಳ್ಳಿ. ಸುರಕ್ಷಿತವಾಗಿರಿ.',
      heroDesc:
        'ಆನ್‌ಲೈನ್ ಹಣಕಾಸು ವಂಚನೆ, ನಕಲಿ ಕರೆಗಳು ಮತ್ತು ಮಾಹಿತಿ ಕಳ್ಳತನಕ್ಕೆ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಮಾರ್ಗಗಳ ಮೂಲಕ ತಕ್ಷಣ ಪ್ರತಿಕ್ರಿಯಿಸುವ ಸರಳ ಮಾರ್ಗದರ್ಶನ.',
      emergencyCallLabel: 'ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ',
      emergencyNote:
        'ಆನ್‌ಲೈನ್ ಹಣಕಾಸು ವಂಚನೆಯಾದರೆ ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ. ಬೇಗ ದೂರು ನೀಡಿದರೆ ಹಣವನ್ನು ತಡೆಯುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚುತ್ತದೆ.',
      officialPortalCta: 'ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್‌ಗೆ ಹೋಗಿ (cybercrime.gov.in)',
      neverShareWarning:
        'ಮುಖ್ಯ ಎಚ್ಚರಿಕೆ: ದೂರು ನೀಡುವಾಗ ಅಥವಾ ಯಾರೊಂದಿಗೂ ಮಾತನಾಡುವಾಗ OTP, ATM PIN, CVV ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
    },
    quiz: {
      heroKicker: 'ಸರಳ ಜ್ಞಾನ ಪರೀಕ್ಷೆ',
      heroTitle: 'ಸೈಬರ್ ಸುರಕ್ಷತಾ ರಸಪ್ರಶ್ನೆ',
      heroDesc:
        'ನಕಲಿ ಸಂದೇಶಗಳು, ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್, ಆ್ಯಪ್ ಸುರಕ್ಷತೆ, ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು ಆನ್‌ಲೈನ್ ಪಾವತಿಗಳ ಬಗ್ಗೆ ನಿಮ್ಮ ತಿಳುವಳಿಕೆಯನ್ನು ಪರೀಕ್ಷಿಸಿ.',
      startQuiz: 'ರಸಪ್ರಶ್ನೆ ಪ್ರಾರಂಭಿಸಿ',
      mixedTrack: 'ಮಿಶ್ರ ಪರೀಕ್ಷೆ (ಎಲ್ಲಾ 6 ವಿಷಯಗಳು)',
      practiceMode: 'ಅಭ್ಯಾಸ ವಿಧಾನ (ತಕ್ಷಣ ವಿವರಣೆ)',
      timedMode: 'ಸಮಯದ ಮಿತಿ ವಿಧಾನ',
      submitAnswer: 'ಉತ್ತರ ಸಲ್ಲಿಸಿ',
      nextQuestion: 'ಮುಂದಿನ ಪ್ರಶ್ನೆ',
      seeResults: 'ನನ್ನ ಫಲಿತಾಂಶ ನೋಡಿ',
      retakeQuiz: 'ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ',
      categories: {
        phishing: {
          title: 'ನಕಲಿ ಸಂದೇಶಗಳ ಜಾಗೃತಿ',
          shortTitle: 'ಫಿಶಿಂಗ್',
          description: 'ನಕಲಿ ಇಮೇಲ್, SMS, ಸಂಶಯಾಸ್ಪದ ಲಿಂಕ್ ಮತ್ತು QR ವಂಚನೆಗಳು.',
          recommendedLabel: 'ಫಿಶಿಂಗ್ ವಿಭಾಗ ತೆರೆಯಿರಿ',
        },
        digital_arrest: {
          title: 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ವಂಚನೆಗಳು',
          shortTitle: 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್',
          description: 'ನಕಲಿ ಅಧಿಕಾರಿಗಳು, ಸುಳ್ಳು ನೋಟೀಸ್ ಮತ್ತು ವೀಡಿಯೋ ಕರೆ ಬೆದರಿಕೆಗಳು.',
          recommendedLabel: 'ಕರೆ ಅಭ್ಯಾಸ ಮಾಡಿ',
        },
        malicious_apps: {
          title: 'ಅಪಾಯಕಾರಿ ಆ್ಯಪ್‌ಗಳು',
          shortTitle: 'ಆ್ಯಪ್ ಸುರಕ್ಷತೆ',
          description: 'ನಕಲಿ APK ಫೈಲ್‌ಗಳು ಮತ್ತು ಅನಗತ್ಯ ಫೋನ್ ಅನುಮತಿಗಳು.',
          recommendedLabel: 'ಆ್ಯಪ್ ಅನುಮತಿ ಪರಿಶೀಲಿಸಿ',
        },
        password_security: {
          title: 'ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು ಖಾತೆ ಸುರಕ್ಷತೆ',
          shortTitle: 'ಪಾಸ್‌ವರ್ಡ್ & 2FA',
          description: 'ಬಲವಾದ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು ಹೆಚ್ಚುವರಿ ಲಾಗಿನ್ ರಕ್ಷಣೆ.',
          recommendedLabel: 'ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಿ ಓದಿ',
        },
        payment_safety: {
          title: 'ಆನ್‌ಲೈನ್ ಪಾವತಿ ಸುರಕ್ಷತೆ',
          shortTitle: 'ಪಾವತಿ ಸುರಕ್ಷತೆ',
          description: 'UPI PIN ನಿಯಮಗಳು, QR ವಂಚನೆ ಮತ್ತು ಸುರಕ್ಷಿತ ಬ್ಯಾಂಕಿಂಗ್.',
          recommendedLabel: 'ದೂರು ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ',
        },
        general_awareness: {
          title: 'ಸಾಮಾನ್ಯ ಸೈಬರ್ ಸುರಕ್ಷತೆ',
          shortTitle: 'ಸಾಮಾನ್ಯ ಸುರಕ್ಷತೆ',
          description: 'ಫೋನ್ ಅಪ್‌ಡೇಟ್, ಬ್ಯಾಕಪ್ ಮತ್ತು ಸುರಕ್ಷಿತ ಇಂಟರ್ನೆಟ್ ಬಳಕೆ.',
          recommendedLabel: 'ಕಲಿಕಾ ಕೇಂದ್ರ ನೋಡಿ',
        },
      },
    },
    selfAssessment: {
      heroKicker: 'ವೈಯಕ್ತಿಕ ಸುರಕ್ಷತಾ ತಪಾಸಣೆ',
      heroTitle: 'ಸೈಬರ್ ಸುರಕ್ಷತಾ ಸ್ವಯಂ-ಮೌಲ್ಯಮಾಪನ',
      heroDesc:
        'ನಿಮ್ಮ ದೈನಂದಿನ ಆನ್‌ಲೈನ್ ಅಭ್ಯಾಸಗಳ ಬಗ್ಗೆ 10 ಸರಳ ಹೌದು ಅಥವಾ ಇಲ್ಲ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ ನಿಮ್ಮ ಸುರಕ್ಷತಾ ಮಟ್ಟವನ್ನು ತಿಳಿಯಿರಿ ಮತ್ತು ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.',
      startBtn: 'ಸ್ವಯಂ-ಮೌಲ್ಯಮಾಪನ ಪ್ರಾರಂಭಿಸಿ',
      tryQuizBtn: 'ರಸಪ್ರಶ್ನೆ ಪ್ರಯತ್ನಿಸಿ',
      card1Label: '10 ಪ್ರಶ್ನೆಗಳು',
      card1Title: 'ಒಂದೊಂದೇ ಅಭ್ಯಾಸ',
      card1Desc:
        'ಪಾಸ್‌ವರ್ಡ್, ಹೆಚ್ಚುವರಿ ರಕ್ಷಣೆ, ಲಿಂಕ್‌ಗಳು, ಆ್ಯಪ್‌ಗಳು, OTP ಸುರಕ್ಷತೆ ಮತ್ತು ಪಾವತಿಗಳ ಬಗ್ಗೆ ಸರಳ ಪರಿಶೀಲನೆ.',
      card2Label: 'ಉಪಯುಕ್ತ ವರದಿ',
      card2Title: 'ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದಾದ ಸಾರಾಂಶ',
      card2Desc:
        'ನಿಮ್ಮ ಶೇಕಡಾವಾರು ಅಂಕ, ಸುರಕ್ಷತಾ ಮಟ್ಟ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸಲಹೆಗಳ ವರದಿಯನ್ನು ಉಳಿಸಿ.',
      card3Label: 'ಮೂಲತಃ ಗೌಪ್ಯ',
      card3Title: 'ಒಪ್ಪಿಗೆಯಿದ್ದರೆ ಮಾತ್ರ ಉಳಿಕೆ',
      card3Desc:
        'ನೀವು ಸ್ಪಷ್ಟವಾಗಿ ಒಪ್ಪಿಗೆ ನೀಡದ ಹೊರತು ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಎಲ್ಲಿಯೂ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.',
      classificationTitle: 'ನಿಮ್ಮ ಅಂಕಗಳನ್ನು ಹೇಗೆ ವರ್ಗೀಕರಿಸಲಾಗುತ್ತದೆ',
      backOverview: 'ಮೂಲ ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ',
      questionOf: 'ಪ್ರಶ್ನೆ',
      yesSub: 'ನಾನು ಇದನ್ನು ನಿಯಮಿತವಾಗಿ ಮಾಡುತ್ತೇನೆ',
      noSub: 'ಇನ್ನೂ ನಿಯಮಿತವಾಗಿ ಮಾಡುತ್ತಿಲ್ಲ',
      goodHabit: 'ಉತ್ತಮ ಸುರಕ್ಷತಾ ಅಭ್ಯಾಸ',
      needsAttention: 'ಒಳ್ಳೆಯ ಗಮನ — ನಿಮ್ಮ ವರದಿಯಲ್ಲಿ ಸರಳ ಪರಿಹಾರ ನೀಡಲಾಗುತ್ತದೆ',
      nextQuestion: 'ಮುಂದಿನ ಪ್ರಶ್ನೆ',
      seeResults: 'ನನ್ನ ಫಲಿತಾಂಶ ನೋಡಿ',
      scoreHeading: 'ನಿಮ್ಮ ಸೈಬರ್ ಸುರಕ್ಷತಾ ಅಂಕ',
      strongHabits: 'ಬಲವಾದ ಅಭ್ಯಾಸಗಳು',
      weakPractices: 'ಸುಧಾರಿಸಬೇಕಾದ ಅಭ್ಯಾಸಗಳು',
      consentTitle: 'ಫಲಿತಾಂಶಗಳನ್ನು ಉಳಿಸಿ (ಐಚ್ಛಿಕ ಮತ್ತು ಒಪ್ಪಿಗೆಯಿಂದ ಮಾತ್ರ)',
      consentDesc:
        'CyberShield ನಿಮ್ಮ ಸ್ವಯಂ-ಮೌಲ್ಯಮಾಪನವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಸುವುದಿಲ್ಲ. ನೀವು ಕೆಳಗಿನ ಪೆಟ್ಟಿಗೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ಉಳಿಸಲು ಒಪ್ಪಿದರೆ ಮಾತ್ರ ಸಾರಾಂಶವನ್ನು ಉಳಿಸಲಾಗುತ್ತದೆ.',
      consentCheckbox:
        'ನನ್ನ ಸೈಬರ್ ಸುರಕ್ಷತಾ ಅಂಕ, ಮಟ್ಟ ಮತ್ತು ಸುಧಾರಿಸಬೇಕಾದ ವಿಭಾಗಗಳನ್ನು ಉಳಿಸಲು ನಾನು ಒಪ್ಪಿಗೆ ನೀಡುತ್ತೇನೆ',
      saveAccount: 'ನನ್ನ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಿ',
      saveDevice: 'ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಿ',
      savedHistoryTitle: 'ನೀವು ಉಳಿಸಿದ ಮೌಲ್ಯಮಾಪನಗಳು',
      byAreaTitle: 'ವಿಭಾಗವಾರು ಸುರಕ್ಷತೆ',
      byAreaDesc: 'ಪ್ರತಿ ವಿಭಾಗದಲ್ಲಿ ನೀವು ಅನುಸರಿಸುತ್ತಿರುವ ಸುರಕ್ಷಿತ ಅಭ್ಯಾಸಗಳ ಶೇಕಡಾವಾರು.',
      weakSectionTitle: 'ದುರ್ಬಲ ಸುರಕ್ಷತಾ ಅಭ್ಯಾಸಗಳು ಮತ್ತು ವೈಯಕ್ತಿಕ ಸಲಹೆಗಳು',
      weakSectionDesc: 'ನೀವು ಇಲ್ಲ ಎಂದು ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳ ಆಧಾರದ ಮೇಲೆ ಪ್ರಮುಖ ಕ್ರಮಗಳು.',
      allGoodTitle: 'ಎಲ್ಲಾ ಮುಖ್ಯ ಅಭ್ಯಾಸಗಳು ಉತ್ತಮವಾಗಿವೆ',
      allGoodDesc: 'ಉತ್ತಮ ಕೆಲಸ — ಈ ಅಭ್ಯಾಸಗಳನ್ನು ಮುಂದುವರಿಸಿ ಮತ್ತು ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ.',
      highPriority: 'ಹೆಚ್ಚಿನ ಆದ್ಯತೆ',
      recommended: 'ಸಲಹೆ',
      whyItMatters: 'ಇದು ಏಕೆ ಮುಖ್ಯ:',
      nextStep: 'ಮುಂದಿನ ಕ್ರಮ:',
      emergencyPrompt: 'ಈಗಾಗಲೇ ಮೋಸವಾಗಿದೆ ಅಥವಾ ಹಣ ಕಳೆದುಕೊಂಡಿದ್ದೀರಾ?',
      emergencyDetail:
        'ತಕ್ಷಣ ಭಾರತದ ಸೈಬರ್ ವಂಚನೆ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ ಮತ್ತು ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ದೂರು ನೀಡಿ.',
      reportDownloaded: 'ನಿಮ್ಮ ಸೈಬರ್ ಸುರಕ್ಷತಾ ವರದಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ.',
      levels: {
        'Needs Improvement': {
          label: 'ಸುಧಾರಣೆ ಅಗತ್ಯವಿದೆ',
          summary:
            'ಕೆಲವು ದೈನಂದಿನ ಸುರಕ್ಷತಾ ಕೊರತೆಗಳಿಂದ ನಿಮ್ಮ ಖಾತೆಗಳು ಮತ್ತು ಹಣಕ್ಕೆ ಅಪಾಯವಿರಬಹುದು. ಕೆಳಗಿನ ಹೆಚ್ಚಿನ ಆದ್ಯತೆಯ ಅಭ್ಯಾಸಗಳಿಂದ ಪ್ರಾರಂಭಿಸಿ.',
        },
        'Moderate Protection': {
          label: 'ಮಧ್ಯಮ ರಕ್ಷಣೆ',
          summary:
            'ನೀವು ಈಗಾಗಲೇ ಹಲವು ಒಳ್ಳೆಯ ಅಭ್ಯಾಸಗಳನ್ನು ಪಾಲಿಸುತ್ತಿದ್ದೀರಿ. ಕೆಳಗಿನ ಕೆಲವು ಕೊರತೆಗಳನ್ನು ಸರಿಪಡಿಸಿದರೆ ವಂಚನೆ ಅಪಾಯ ಬಹಳ ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
        },
        'Strong Cyber Awareness': {
          label: 'ಬಲವಾದ ಸೈಬರ್ ಜಾಗೃತಿ',
          summary:
            'ನಕಲಿ ಸಂದೇಶಗಳು, ಮೋಸದ ಕರೆಗಳು ಮತ್ತು ಅಪಾಯಕಾರಿ ಆ್ಯಪ್‌ಗಳ ವಿರುದ್ಧ ನಿಮ್ಮ ದೈನಂದಿನ ಅಭ್ಯಾಸಗಳು ಬಲವಾಗಿವೆ. ಇದೇ ಜಾಗೃತಿಯನ್ನು ಮುಂದುವರಿಸಿ.',
        },
      },
      domains: {
        'Passwords & Accounts': 'ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು ಖಾತೆಗಳು',
        'Phishing & Links': 'ನಕಲಿ ಸಂದೇಶ ಮತ್ತು ಲಿಂಕ್‌ಗಳು',
        'Mobile Safety': 'ಮೊಬೈಲ್ ಸುರಕ್ಷತೆ',
        'Banking & Payments': 'ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ಪಾವತಿಗಳು',
        'Scam Awareness': 'ವಂಚನೆ ಜಾಗೃತಿ',
        'Device Hygiene': 'ಸಾಧನದ ಸುರಕ್ಷತೆ',
        'Privacy & Calls': 'ಗೌಪ್ಯತೆ ಮತ್ತು ಕರೆಗಳು',
      },
      questions: {
        'unique-passwords': {
          question: 'ಪ್ರಮುಖ ಖಾತೆಗಳಿಗೆ ನೀವು ಬೇರೆ ಬೇರೆ ಪಾಸ್‌ವರ್ಡ್‌ಗಳನ್ನು ಬಳಸುತ್ತೀರಾ?',
          helperContext: 'ಇಮೇಲ್, ಬ್ಯಾಂಕ್, ಪಾವತಿ ಆ್ಯಪ್ ಮತ್ತು ಸರ್ಕಾರಿ ಖಾತೆಗಳಿಗೆ ಪ್ರತ್ಯೇಕ ಪಾಸ್‌ವರ್ಡ್ ಇರಬೇಕು.',
          whyItMatters: 'ಒಂದು ವೆಬ್‌ಸೈಟ್‌ನ ಪಾಸ್‌ವರ್ಡ್ ಸೋರಿಕೆಯಾದರೆ ವಂಚಕರು ನಿಮ್ಮ ಇತರ ಎಲ್ಲಾ ಖಾತೆಗಳನ್ನು ತೆರೆಯಬಹುದು.',
          recommendation: 'ನಿಮ್ಮ ಇಮೇಲ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆಗಳಿಗೆ ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳ ಪ್ರತ್ಯೇಕ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ.',
        },
        'two-factor-auth': {
          question: 'ನೀವು ಎರಡು-ಹಂತದ ರಕ್ಷಣೆ (Two-Factor Authentication) ಚಾಲೂ ಮಾಡಿದ್ದೀರಾ?',
          helperContext: 'ಪಾಸ್‌ವರ್ಡ್ ಜೊತೆಗೆ ಹೆಚ್ಚುವರಿ ದೃಢೀಕರಣ ಕೋಡ್ ಬಳಸುವುದು.',
          whyItMatters: 'ಯಾರಾದರೂ ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ತಿಳಿದುಕೊಂಡರೂ ಹೆಚ್ಚುವರಿ ಕೋಡ್ ಇಲ್ಲದೆ ಖಾತೆ ತೆರೆಯಲು ಆಗುವುದಿಲ್ಲ.',
          recommendation: 'ಇಮೇಲ್, ಬ್ಯಾಂಕಿಂಗ್, WhatsApp ಮತ್ತು ಸಾಮಾಜಿಕ ಮಾಧ್ಯಮ ಖಾತೆಗಳಲ್ಲಿ ಎರಡು-ಹಂತದ ರಕ್ಷಣೆ ಚಾಲೂ ಮಾಡಿ.',
        },
        'verify-links': {
          question: 'ಯಾವುದೇ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡುವ ಮುನ್ನ ಅದನ್ನು ಪರಿಶೀಲಿಸುತ್ತೀರಾ?',
          helperContext: 'SMS, ಇಮೇಲ್ ಅಥವಾ WhatsApp ನಲ್ಲಿ ಬಂದ ಅನಿರೀಕ್ಷಿತ ಲಿಂಕ್‌ಗಳ ವಿಳಾಸವನ್ನು ಗಮನಿಸಿ.',
          whyItMatters: 'ವಂಚಕರು ಅಸಲಿ ವೆಬ್‌ಸೈಟ್‌ನಂತೆ ಕಾಣುವ ನಕಲಿ ಲಿಂಕ್‌ಗಳನ್ನು ಕಳುಹಿಸಿ ಮಾಹಿತಿ ಕದಿಯುತ್ತಾರೆ.',
          recommendation: 'ಸಂದೇಶದಲ್ಲಿನ ಲಿಂಕ್ ಒತ್ತುವ ಬದಲು ನೇರವಾಗಿ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ತೆರೆಯಿರಿ.',
        },
        'trusted-app-sources': {
          question: 'ನೀವು ವಿಶ್ವಾಸಾರ್ಹ ಸ್ಟೋರ್‌ಗಳಿಂದ ಮಾತ್ರ ಆ್ಯಪ್‌ಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡುತ್ತೀರಾ?',
          helperContext: 'ಚಾಟ್ ಅಥವಾ SMS ನಲ್ಲಿ ಬಂದ APK ಫೈಲ್‌ಗಳ ಬದಲು ಅಧಿಕೃತ Play Store / App Store ಬಳಸುವುದು.',
          whyItMatters: 'ಅಪರಿಚಿತ ಮೂಲದಿಂದ ಬಂದ APK ಫೈಲ್‌ಗಳಲ್ಲಿ ಫೋನ್ ಮಾಹಿತಿ ಕದಿಯುವ ವೈರಸ್ ಇರಬಹುದು.',
          recommendation: 'ಅಧಿಕೃತ ಸ್ಟೋರ್‌ಗಳಿಂದ ಮಾತ್ರ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ ಮತ್ತು ಚಾಟ್‌ನಲ್ಲಿ ಬಂದ APK ತೆರೆಯಬೇಡಿ.',
        },
        'review-app-permissions': {
          question: 'ಆ್ಯಪ್‌ಗಳು ಕೇಳುವ ಅನುಮತಿಗಳನ್ನು (Permissions) ನೀವು ಪರಿಶೀಲಿಸುತ್ತೀರಾ?',
          helperContext: 'ಸರಳ ಆ್ಯಪ್‌ಗಳು SMS, ಸಂಪರ್ಕ ಸಂಖ್ಯೆ ಅಥವಾ ಸ್ಕ್ರೀನ್ ನಿಯಂತ್ರಣ ಕೇಳಿದಾಗ ಗಮನಿಸಿ.',
          whyItMatters: 'ಅನಗತ್ಯ ಅನುಮತಿಗಳು ನಿಮ್ಮ ಬ್ಯಾಂಕ್ OTP ಮತ್ತು ವೈಯಕ್ತಿಕ ಫೋಟೋಗಳನ್ನು ಓದಲು ದಾರಿ ಮಾಡಿಕೊಡಬಹುದು.',
          recommendation: 'ತಿಂಗಳಿಗೊಮ್ಮೆ ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅನಗತ್ಯ SMS ಅಥವಾ ಸಂಪರ್ಕ ಅನುಮತಿಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.',
        },
        'avoid-sharing-otps': {
          question: 'ಯಾರೊಂದಿಗೂ OTP ಹಂಚಿಕೊಳ್ಳುವುದನ್ನು ನೀವು ತಪ್ಪಿಸುತ್ತೀರಾ?',
          helperContext: 'ಬ್ಯಾಂಕ್ ಸಿಬ್ಬಂದಿ ಎಂದು ಹೇಳಿಕೊಂಡು ಕರೆ ಮಾಡಿದರೂ OTP ಅಥವಾ UPI PIN ನೀಡಬಾರದು.',
          whyItMatters: 'OTP ಎಂದರೆ ನಿಮ್ಮ ಹಣದ ಬೀಗದ ಕೈ. ಅಸಲಿ ಬ್ಯಾಂಕ್ ಅಥವಾ ಸರ್ಕಾರಿ ಅಧಿಕಾರಿಗಳು OTP ಕೇಳುವುದಿಲ್ಲ.',
          recommendation: 'OTP, CVV ಅಥವಾ UPI PIN ಕೇಳುವ ಯಾವುದೇ ಕರೆಯನ್ನು ತಕ್ಷಣ ಕಟ್ ಮಾಡಿ.',
        },
        'verify-gov-calls': {
          question: 'ಸರ್ಕಾರಿ ಅಧಿಕಾರಿಗಳೆಂದು ಹೇಳಿ ಬರುವ ಅನಿರೀಕ್ಷಿತ ಕರೆಗಳನ್ನು ನೀವು ಪರಿಶೀಲಿಸುತ್ತೀರಾ?',
          helperContext: 'ಪೊಲೀಸ್, ಕಸ್ಟಮ್ಸ್ ಅಥವಾ "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್" ಎಂದು ಹೆದರಿಸುವ ಕರೆಗಳ ಬಗ್ಗೆ ಎಚ್ಚರವಿರಿ.',
          whyItMatters: 'ಯಾವುದೇ ನಿಜವಾದ ಅಧಿಕಾರಿಗಳು ವೀಡಿಯೋ ಕರೆಯಲ್ಲಿ ಬಂಧಿಸುವುದಿಲ್ಲ ಅಥವಾ ಹಣ ವರ್ಗಾಯಿಸಲು ಹೇಳುವುದಿಲ್ಲ.',
          recommendation: 'ಕರೆ ಕಟ್ ಮಾಡಿ ಮತ್ತು ಅಧಿಕೃತ ನಂಬರ್ ಅಥವಾ cybercrime.gov.in ಮೂಲಕ ಪರಿಶೀಲಿಸಿ.',
        },
        'update-smartphone': {
          question: 'ನಿಮ್ಮ ಸ್ಮಾರ್ಟ್‌ಫೋನ್ ಅನ್ನು ನಿಯಮಿತವಾಗಿ ಅಪ್‌ಡೇಟ್ ಮಾಡುತ್ತೀರಾ?',
          helperContext: 'ಸುರಕ್ಷತಾ ಅಪ್‌ಡೇಟ್‌ಗಳನ್ನು ತಕ್ಷಣ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುವುದು.',
          whyItMatters: 'ಹಳೆಯ ಸಾಫ್ಟ್‌ವೇರ್‌ನಲ್ಲಿರುವ ದೋಷಗಳನ್ನು ಬಳಸಿ ವಂಚಕರು ಫೋನ್‌ಗೆ ಅಪಾಯ ಉಂಟುಮಾಡಬಹುದು.',
          recommendation: 'ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಸ್ವಯಂಚಾಲಿತ (Automatic) ಅಪ್‌ಡೇಟ್ ಚಾಲೂ ಮಾಡಿ.',
        },
        'check-payment-urls': {
          question: 'ಆನ್‌ಲೈನ್ ಪಾವತಿ ಮಾಡುವ ಮುನ್ನ ವೆಬ್‌ಸೈಟ್ ವಿಳಾಸವನ್ನು ಪರಿಶೀಲಿಸುತ್ತೀರಾ?',
          helperContext: 'ಕಾರ್ಡ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರ ನೀಡುವ ಮುನ್ನ HTTPS ಮತ್ತು ಸರಿಯಾದ ಹೆಸರನ್ನು ನೋಡಿ.',
          whyItMatters: 'ನಕಲಿ ಪೇಮೆಂಟ್ ಪುಟಗಳು ನಿಮ್ಮ ಕಾರ್ಡ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯಬಹುದು.',
          recommendation: 'ಅಧಿಕೃತ ಶಾಪಿಂಗ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ವೆಬ್‌ಸೈಟ್‌ಗಳನ್ನು ಬುಕ್‌ಮಾರ್ಕ್ ಮಾಡಿ ಬಳಸಿ.',
        },
        'protect-personal-info': {
          question: 'ಅಪರಿಚಿತ ಕರೆ ಮಾಡುವವರಿಗೆ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ನೀಡುವುದನ್ನು ನೀವು ತಪ್ಪಿಸುತ್ತೀರಾ?',
          helperContext: 'ಗುರುತಿನ ಸಂಖ್ಯೆ, ಜನ್ಮದಿನಾಂಕ, ಬ್ಯಾಂಕ್ ವಿವರ ಅಥವಾ ವಿಳಾಸವನ್ನು ಅಪರಿಚಿತರಿಗೆ ಹೇಳಬೇಡಿ.',
          whyItMatters: 'ಸಣ್ಣ ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಸೇರಿಸಿ ವಂಚಕರು ನಿಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಮೋಸ ಮಾಡಬಹುದು.',
          recommendation: 'ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಕೇಳಿದರೆ ನಯವಾಗಿ ನಿರಾಕರಿಸಿ ಮತ್ತು ಅಧಿಕೃತ ಸಂಸ್ಥೆಯನ್ನು ನೀವೇ ಸಂಪರ್ಕಿಸಿ.',
        },
      },
    },
    learningHub: {
      heroKicker: 'ನಾಗರಿಕ ಜ್ಞಾನ ಗ್ರಂಥಾಲಯ',
      heroTitle: 'ಸೈಬರ್ ಸುರಕ್ಷತಾ ಕಲಿಕಾ ಕೇಂದ್ರ',
      heroDesc:
        'ತಾಂತ್ರಿಕ ಜ್ಞಾನ ಇಲ್ಲದವರೂ ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವ ಸರಳ ಲೇಖನಗಳು, ದಿನದ ಸಲಹೆಗಳು ಮತ್ತು ಅಧಿಕೃತ ವೀಡಿಯೋ ಮಾರ್ಗದರ್ಶಿಗಳು.',
      tipOfDay: 'ಇಂದಿನ ಸೈಬರ್ ಸುರಕ್ಷತಾ ಸಲಹೆ',
      searchPlaceholder: 'ವಿಷಯಗಳು, ವಂಚನೆಗಳು, UPI, ಪಾಸ್‌ವರ್ಡ್ ಹುಡುಕಿ...',
      allCategories: 'ಎಲ್ಲಾ ವಿಭಾಗಗಳು',
      savedLabel: 'ಉಳಿಸಿದವು',
      allLevels: 'ಎಲ್ಲಾ ಮಟ್ಟಗಳು',
      categories: {
        'Phishing Awareness': 'ನಕಲಿ ಸಂದೇಶಗಳ ಜಾಗೃತಿ',
        'Digital Arrest Scam Prevention': 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ತಡೆಗಟ್ಟುವಿಕೆ',
        'Mobile Application Security': 'ಮೊಬೈಲ್ ಆ್ಯಪ್ ಸುರಕ್ಷತೆ',
        'Online Banking Safety': 'ಆನ್‌ಲೈನ್ ಬ್ಯಾಂಕಿಂಗ್ ಸುರಕ್ಷತೆ',
        'Password Protection': 'ಪಾಸ್‌ವರ್ಡ್ ರಕ್ಷಣೆ',
        'Social Media Security': 'ಸಾಮಾಜಿಕ ಮಾಧ್ಯಮ ಸುರಕ್ಷತೆ',
        'Identity Theft Prevention': 'ಗುರುತು ಕಳ್ಳತನ ತಡೆಗಟ್ಟುವಿಕೆ',
        'Safe Internet Practices': 'ಸುರಕ್ಷಿತ ಇಂಟರ್ನೆಟ್ ಬಳಕೆ',
      },
    },
  },

  hi: {
    skipToContent: 'मुख्य सामग्री पर जाएं',
    threatCheck: 'खतरा जांचें',
    openMenu: 'मेनू खोलें',
    closeMenu: 'मेनू बंद करें',
    signIn: 'साइन इन',
    createAccount: 'खाता बनाएं',
    userProfile: 'मेरी प्रोफ़ाइल',
    navGroups: {
      overview: 'मुख्य झलक',
      labs: 'जागरूकता अभ्यास',
      tools: 'उपकरण और प्रशिक्षण',
      workspace: 'मेरा स्थान',
    },
    navItems: {
      home: 'होम',
      phishing: 'फर्जी संदेशों से बचाव',
      'digital-arrest': 'डिजिटल अरेस्ट ठगी',
      'malicious-apps': 'खतरनाक मोबाइल ऐप',
      'ai-detector': 'AI खतरा जांच',
      quiz: 'सुरक्षा प्रश्नोत्तरी',
      'self-assessment': 'स्व-मूल्यांकन',
      'learning-hub': 'सीखने का केंद्र',
      reporting: 'शिकायत और मदद',
      dashboard: 'मेरा डैशबोर्ड',
      profile: 'मेरी प्रोफ़ाइल',
      login: 'साइन इन',
      register: 'खाता बनाएं',
      'forgot-password': 'पासवर्ड भूल गए',
      'reset-password': 'पासवर्ड बदलें',
      admin: 'प्रशासन डैशबोर्ड',
    },
    routeTitles: {
      home: 'CyberShield',
      phishing: 'फर्जी संदेशों (फिशिंग) से बचाव',
      'digital-arrest': 'डिजिटल अरेस्ट ठगी जागरूकता',
      'malicious-apps': 'खतरनाक मोबाइल ऐप जागरूकता',
      'ai-detector': 'AI साइबर खतरा जांच',
      quiz: 'साइबर सुरक्षा प्रश्नोत्तरी',
      'self-assessment': 'साइबर सुरक्षा स्व-मूल्यांकन',
      reporting: 'साइबर अपराध की रिपोर्ट और आपातकालीन मदद',
      'learning-hub': 'साइबर सुरक्षा शिक्षण केंद्र',
      dashboard: 'मेरा डैशबोर्ड',
      profile: 'उपयोगकर्ता प्रोफ़ाइल',
      login: 'साइन इन करें',
      register: 'नया खाता बनाएं',
      'forgot-password': 'पासवर्ड भूल गए?',
      'reset-password': 'पासवर्ड रीसेट करें',
      admin: 'प्रशासन डैशबोर्ड',
    },
    a11y: {
      buttonLabel: 'भाषा और सुगम उपयोग',
      dialogTitle: 'भाषा और सुगम उपयोग',
      languageLabel: 'दिखाने की भाषा',
      fontSizeLabel: 'अक्षर का आकार',
      fontNormal: 'सामान्य',
      fontLarge: 'बड़ा',
      fontXLarge: 'बहुत बड़ा',
      highContrastLabel: 'हाई-कंट्रास्ट मोड',
      highContrastDesc: 'आसानी से पढ़ने के लिए साफ़ बॉर्डर, चमकदार अक्षर और गहरा काला बैकग्राउंड।',
      readPage: 'यह पृष्ठ सुनें',
      stopReading: 'पढ़ना रोकें',
      readAloudShort: 'सुनें',
      stopShort: 'रोकें',
      resetDefaults: 'डिफ़ॉल्ट पर वापस जाएं',
      on: 'चालू',
      off: 'बंद',
      speechUnsupported: 'इस ब्राउज़र में पढ़कर सुनाने की सुविधा उपलब्ध नहीं है।',
      close: 'बंद करें',
    },
    footer: {
      tagline:
        'फर्जी संदेशों, डिजिटल अरेस्ट धमकियों और खतरनाक मोबाइल ऐप से बचने के लिए नागरिकों का सरल साइबर सुरक्षा मंच।',
      platform: 'मंच',
      orgLegal: 'संस्था और नियम',
      officialResources: 'आधिकारिक शिकायत संसाधन',
      emergencyCenter: 'आपातकालीन सहायता केंद्र',
      about: 'हमारे बारे में',
      contact: 'संपर्क करें',
      privacy: 'गोपनीयता नीति',
      terms: 'उपयोग की शर्तें',
      copyright: 'CyberShield। शैक्षणिक जागरूकता मंच।',
      otpWarning: 'इस वेबसाइट पर कभी भी OTP, पासवर्ड या बैंक PIN साझा न करें।',
    },
    home: {
      kicker: 'CyberShield जागरूकता मंच · नागरिक डिजिटल सुरक्षा',
      heroTitle: 'आपकी डिजिटल दुनिया। आपकी जिम्मेदारी। आपकी सुरक्षा।',
      heroSubtitle:
        'फर्जी संदेशों, डिजिटल अरेस्ट ठगी और खतरनाक मोबाइल ऐप को नुकसान पहुंचने से पहले पहचानना सीखें।',
      exploreThreats: 'साइबर खतरे जानें',
      checkSafety: 'अपनी सुरक्षा जांचें',
      trust1: 'OTP या पासवर्ड नहीं मांगा जाता',
      trust2: 'लिंक अपने आप कभी नहीं खुलते',
      trust3: 'सरल और साफ मार्गदर्शन',
      pillarsKicker: 'मुख्य जागरूकता स्तंभ',
      pillarsTitle: 'आम नागरिकों को निशाना बनाने वाले तीन बड़े खतरे',
      pillarsDesc:
        'काल्पनिक अभ्यास लैब जो ठगों का फोन या संदेश आने से पहले आपकी सावधानी मजबूत करती हैं।',
      phishingTitle: 'फर्जी संदेशों से बचाव',
      phishingDesc: 'नकली ईमेल, संदिग्ध लिंक और धोखाधड़ी वाले संदेशों को पहचानें।',
      phishingCta: 'अभ्यास शुरू करें',
      arrestTitle: 'डिजिटल अरेस्ट ठगी',
      arrestDesc: 'नकली पुलिस कॉल, वीडियो-कॉल दबाव और डराकर पैसे वसूलने के तरीकों को समझें।',
      arrestCta: 'कॉल अभ्यास देखें',
      appsTitle: 'खतरनाक मोबाइल ऐप',
      appsDesc: 'फर्जी APK फ़ाइलों और गैर-जरूरी फोन अनुमतियों को तुरंत पहचानें।',
      appsCta: 'ऐप सुरक्षा लैब खोलें',
    },
    common: {
      yes: 'हाँ',
      no: 'नहीं',
      next: 'आगे',
      previous: 'पीछे',
      back: 'वापस',
      save: 'सहेजें',
      cancel: 'रद्द करें',
      delete: 'हटाएं',
      retake: 'फिर से करें',
      downloadReport: 'रिपोर्ट डाउनलोड करें',
      start: 'शुरू करें',
      close: 'बंद करें',
    },
    reporting: {
      heroTitle: 'साइबर अपराध की रिपोर्ट करें। कदम उठाएं। सुरक्षित रहें।',
      heroDesc:
        'ऑनलाइन ठगी, फर्जी कॉल और पहचान की चोरी के खिलाफ आधिकारिक सरकारी माध्यमों से तुरंत कार्रवाई करने की सरल मार्गदर्शिका।',
      emergencyCallLabel: 'तुरंत 1930 पर कॉल करें',
      emergencyNote:
        'ऑनलाइन आर्थिक ठगी होने पर तुरंत 1930 पर कॉल करें। जल्दी रिपोर्ट करने से पैसे रोकने की संभावना बढ़ जाती है।',
      officialPortalCta: 'आधिकारिक पोर्टल पर जाएं (cybercrime.gov.in)',
      neverShareWarning:
        'जरूरी चेतावनी: शिकायत करते समय या किसी से बात करते समय OTP, ATM PIN, CVV या पासवर्ड कभी साझा न करें।',
    },
    quiz: {
      heroKicker: 'सरल ज्ञान जांच',
      heroTitle: 'साइबर सुरक्षा प्रश्नोत्तरी',
      heroDesc:
        'फर्जी संदेश, डिजिटल अरेस्ट, ऐप सुरक्षा, पासवर्ड और ऑनलाइन भुगतान के बारे में अपनी समझ परखें और हर उत्तर के बाद सरल व्याख्या पढ़ें।',
      startQuiz: 'प्रश्नोत्तरी शुरू करें',
      mixedTrack: 'मिश्रित अभ्यास (सभी 6 विषय)',
      practiceMode: 'अभ्यास मोड (तुरंत व्याख्या)',
      timedMode: 'समय सीमा मोड',
      submitAnswer: 'उत्तर जमा करें',
      nextQuestion: 'अगला प्रश्न',
      seeResults: 'मेरा स्कोर देखें',
      retakeQuiz: 'दोबारा कोशिश करें',
      categories: {
        phishing: {
          title: 'फर्जी संदेशों से बचाव',
          shortTitle: 'फिशिंग',
          description: 'नकली ईमेल, SMS, संदिग्ध लिंक और QR कोड ठगी।',
          recommendedLabel: 'फिशिंग लैब खोलें',
        },
        digital_arrest: {
          title: 'डिजिटल अरेस्ट ठगी',
          shortTitle: 'डिजिटल अरेस्ट',
          description: 'नकली अधिकारी, फर्जी नोटिस और वीडियो कॉल की धमकियां।',
          recommendedLabel: 'कॉल अभ्यास करें',
        },
        malicious_apps: {
          title: 'खतरनाक मोबाइल ऐप',
          shortTitle: 'ऐप सुरक्षा',
          description: 'नकली APK फ़ाइलें और गैर-जरूरी फोन अनुमतियां।',
          recommendedLabel: 'ऐप अनुमति जांचें',
        },
        password_security: {
          title: 'पासवर्ड और खाता सुरक्षा',
          shortTitle: 'पासवर्ड व 2FA',
          description: 'मजबूत पासवर्ड और अतिरिक्त लॉगिन सुरक्षा कोड।',
          recommendedLabel: 'सुरक्षा गाइड पढ़ें',
        },
        payment_safety: {
          title: 'ऑनलाइन भुगतान सुरक्षा',
          shortTitle: 'भुगतान सुरक्षा',
          description: 'UPI PIN के नियम, फर्जी रिफंड QR ठगी और सुरक्षित बैंकिंग।',
          recommendedLabel: 'बचाव कदम देखें',
        },
        general_awareness: {
          title: 'सामान्य साइबर सुरक्षा',
          shortTitle: 'सामान्य सुरक्षा',
          description: 'फोन अपडेट, बैकअप और सुरक्षित इंटरनेट आदतें।',
          recommendedLabel: 'सीखने का केंद्र देखें',
        },
      },
    },
    selfAssessment: {
      heroKicker: 'व्यक्तिगत सुरक्षा जांच',
      heroTitle: 'साइबर सुरक्षा स्व-मूल्यांकन',
      heroDesc:
        'अपनी रोजमर्रा की ऑनलाइन आदतों के बारे में 10 सरल हाँ या नहीं प्रश्नों के उत्तर दें, अपना सुरक्षा स्तर जानें और निजी रिपोर्ट डाउनलोड करें।',
      startBtn: 'स्व-मूल्यांकन शुरू करें',
      tryQuizBtn: 'प्रश्नोत्तरी आज़माएं',
      card1Label: '10 प्रश्न',
      card1Title: 'एक बार में एक आदत',
      card1Desc:
        'पासवर्ड, दोहरी सुरक्षा, लिंक, ऐप, OTP सुरक्षा और ऑनलाइन भुगतान की सरल जांच।',
      card2Label: 'उपयोगी रिपोर्ट',
      card2Title: 'डाउनलोड करने योग्य सारांश',
      card2Desc:
        'अपना प्रतिशत स्कोर, सुरक्षा स्तर और व्यक्तिगत सुझावों की रिपोर्ट ऑफ़लाइन सहेजें।',
      card3Label: 'पूरी गोपनीयता',
      card3Title: 'केवल आपकी सहमति से सहेजें',
      card3Desc:
        'जब तक आप खुद सहमति नहीं देते, आपके उत्तर कहीं भी सहेजे नहीं जाते।',
      classificationTitle: 'आपका स्कोर कैसे वर्गीकृत होता है',
      backOverview: 'मुख्य जानकारी पर वापस जाएं',
      questionOf: 'प्रश्न',
      yesSub: 'मैं नियमित रूप से ऐसा करता/करती हूं',
      noSub: 'अभी लगातार नहीं करता/करती',
      goodHabit: 'अच्छी सुरक्षा आदत पक्की है',
      needsAttention: 'अच्छा ध्यान — हम आपकी रिपोर्ट में सरल समाधान जोड़ेंगे',
      nextQuestion: 'अगला प्रश्न',
      seeResults: 'मेरा परिणाम देखें',
      scoreHeading: 'आपका साइबर सुरक्षा स्कोर',
      strongHabits: 'मजबूत आदतें',
      weakPractices: 'कमजोर आदतें',
      consentTitle: 'परिणाम सहेजें (वैकल्पिक और केवल सहमति से)',
      consentDesc:
        'CyberShield आपका स्व-मूल्यांकन अपने आप सहेजता नहीं है। जब तक आप नीचे सहमति बॉक्स पर टिक करके सहेजें नहीं दबाते, यह केवल इसी टैब में रहता है।',
      consentCheckbox:
        'मैं अपना साइबर सुरक्षा स्कोर, स्तर और सुधार वाले क्षेत्र सहेजने की सहमति देता/देती हूं',
      saveAccount: 'मेरे खाते में सहेजें',
      saveDevice: 'इस डिवाइस पर सहेजें',
      savedHistoryTitle: 'आपके सहेजे गए मूल्यांकन',
      byAreaTitle: 'क्षेत्र के अनुसार सुरक्षा',
      byAreaDesc: 'हर सुरक्षा क्षेत्र में आप कितने प्रतिशत सुरक्षित आदतें अपना रहे हैं।',
      weakSectionTitle: 'कमजोर सुरक्षा आदतें और व्यक्तिगत सुझाव',
      weakSectionDesc: 'जिन प्रश्नों का उत्तर आपने नहीं दिया, उनके लिए प्राथमिकता वाले कदम।',
      allGoodTitle: 'सभी मुख्य आदतें मजबूत हैं',
      allGoodDesc: 'शानदार — इन आदतों को जारी रखें और समय-समय पर फोन सेटिंग जांचते रहें।',
      highPriority: 'उच्च प्राथमिकता',
      recommended: 'सुझाव',
      whyItMatters: 'यह क्यों ज़रूरी है:',
      nextStep: 'अगला कदम:',
      emergencyPrompt: 'क्या पहले से ठगी हो चुकी है या पैसा कट गया है?',
      emergencyDetail:
        'तुरंत भारत की साइबर वित्तीय धोखाधड़ी हेल्पलाइन 1930 पर कॉल करें और आधिकारिक पोर्टल पर रिपोर्ट करें।',
      reportDownloaded: 'आपकी साइबर सुरक्षा रिपोर्ट डाउनलोड हो गई है।',
      levels: {
        'Needs Improvement': {
          label: 'सुधार की आवश्यकता',
          summary:
            'कई रोजमर्रा की सुरक्षा कमियों के कारण आपके खाते और पैसे खतरे में हो सकते हैं। नीचे दिए गए उच्च प्राथमिकता वाले कदमों से शुरुआत करें।',
        },
        'Moderate Protection': {
          label: 'मध्यम सुरक्षा',
          summary:
            'आप पहले से कई सही सुरक्षा आदतें अपनाते हैं, बस कुछ जरूरी कमियां बाकी हैं। नीचे दिए गए सुझाव अपनाने से जोखिम काफी घट जाएगा।',
        },
        'Strong Cyber Awareness': {
          label: 'मजबूत साइबर जागरूकता',
          summary:
            'फर्जी संदेशों, नकली कॉल और खतरनाक ऐप के प्रति आपकी रोजमर्रा की समझ बहुत मजबूत है। समय के साथ इन आदतों को यूं ही बनाए रखें।',
        },
      },
      domains: {
        'Passwords & Accounts': 'पासवर्ड और खाते',
        'Phishing & Links': 'फर्जी संदेश और लिंक',
        'Mobile Safety': 'मोबाइल सुरक्षा',
        'Banking & Payments': 'बैंकिंग और भुगतान',
        'Scam Awareness': 'ठगी जागरूकता',
        'Device Hygiene': 'डिवाइस सुरक्षा',
        'Privacy & Calls': 'गोपनीयता और कॉल',
      },
      questions: {
        'unique-passwords': {
          question: 'क्या आप ज़रूरी खातों के लिए अलग-अलग पासवर्ड का उपयोग करते हैं?',
          helperContext: 'ईमेल, बैंक, भुगतान ऐप और सरकारी पोर्टल के लिए हर खाते का अपना अलग पासवर्ड होना चाहिए।',
          whyItMatters: 'यदि एक वेबसाइट से पासवर्ड लीक हो जाए, तो ठग उसी से आपके दूसरे खाते भी खोल सकते हैं।',
          recommendation: 'ईमेल और बैंक खातों के लिए कम से कम 12 अक्षरों के अलग-अलग पासवर्ड रखें।',
        },
        'two-factor-auth': {
          question: 'क्या आपने टू-फैक्टर ऑथेंटिकेशन (दोहरी लॉगिन सुरक्षा) चालू किया है?',
          helperContext: 'पासवर्ड के साथ एक अतिरिक्त सुरक्षा कोड या ऐप पुष्टि का उपयोग।',
          whyItMatters: 'किसी को आपका पासवर्ड पता चल जाए तब भी अतिरिक्त कोड के बिना वह लॉगिन नहीं कर सकता।',
          recommendation: 'ईमेल, बैंकिंग, WhatsApp और सोशल मीडिया खातों में दोहरी सुरक्षा तुरंत चालू करें।',
        },
        'verify-links': {
          question: 'क्या आप क्लिक करने से पहले किसी भी लिंक की जांच करते हैं?',
          helperContext: 'अनजान SMS, ईमेल या WhatsApp संदेश में आए लिंक का असली पता देखना।',
          whyItMatters: 'ठग असली दिखने वाले नकली लिंक भेजकर फर्जी लॉगिन या भुगतान पेज पर ले जाते हैं।',
          recommendation: 'संदेश के लिंक पर क्लिक करने के बजाय सीधे आधिकारिक बैंक ऐप खोलें।',
        },
        'trusted-app-sources': {
          question: 'क्या आप केवल भरोसेमंद ऐप स्टोर से ही ऐप डाउनलोड करते हैं?',
          helperContext: 'चैट या SMS में भेजी गई APK फ़ाइलों के बजाय आधिकारिक Play Store / App Store का उपयोग।',
          whyItMatters: 'अनजान स्रोत से आई APK फ़ाइलों में डेटा चुराने वाले खतरनाक सॉफ्टवेयर हो सकते हैं।',
          recommendation: 'केवल आधिकारिक ऐप स्टोर से ऐप डाउनलोड करें और चैट में आई APK फ़ाइल कभी न खोलें।',
        },
        'review-app-permissions': {
          question: 'क्या आप ऐप द्वारा मांगी गई अनुमतियों (Permissions) की जांच करते हैं?',
          helperContext: 'यह देखना कि किसी साधारण ऐप को SMS, कॉन्टैक्ट्स या स्क्रीन एक्सेस क्यों चाहिए।',
          whyItMatters: 'गैर-जरूरी अनुमतियां ऐप को आपके OTP और निजी फ़ाइलें पढ़ने का रास्ता दे सकती हैं।',
          recommendation: 'हर महीने फोन सेटिंग्स में गैर-जरूरी SMS या कॉन्टैक्ट अनुमति बंद करें।',
        },
        'avoid-sharing-otps': {
          question: 'क्या आप किसी के साथ भी OTP साझा करने से बचते हैं?',
          helperContext: 'कोई बैंक कर्मचारी या अधिकारी बनकर भी मांगे तो OTP या UPI PIN न बताएं।',
          whyItMatters: 'OTP आपके पैसे की अंतिम चाबी है। असली बैंक या सरकार कभी भी OTP या PIN नहीं मांगते।',
          recommendation: 'OTP, CVV या UPI PIN मांगने वाली किसी भी कॉल को तुरंत काट दें।',
        },
        'verify-gov-calls': {
          question: 'क्या आप सरकारी अधिकारी बनकर आने वाली अनजान कॉल की पुष्टि करते हैं?',
          helperContext: 'पुलिस, कस्टम या "डिजिटल अरेस्ट" के नाम पर डराने वाली कॉल से सतर्क रहें।',
          whyItMatters: 'कोई भी असली एजेंसी वीडियो कॉल पर गिरफ्तार नहीं करती या पैसे जमा करने को नहीं कहती।',
          recommendation: 'कॉल तुरंत काटें और आधिकारिक नंबर या cybercrime.gov.in पर खुद जांच करें।',
        },
        'update-smartphone': {
          question: 'क्या आप अपना स्मार्टफोन नियमित रूप से अपडेट करते हैं?',
          helperContext: 'सिस्टम और ब्राउज़र के सुरक्षा अपडेट को टालने के बजाय समय पर इंस्टॉल करना।',
          whyItMatters: 'पुराने सॉफ्टवेयर की कमजोरियों का फायदा उठाकर हैकर फोन को निशाना बनाते हैं।',
          recommendation: 'फोन सेटिंग्स में ऑटोमैटिक अपडेट चालू रखें।',
        },
        'check-payment-urls': {
          question: 'क्या आप भुगतान करने से पहले वेबसाइट का पता जांचते हैं?',
          helperContext: 'कार्ड या बैंक जानकारी भरने से पहले HTTPS और सही स्पेलिंग देखना।',
          whyItMatters: 'नकली पेमेंट पेज आपके कार्ड नंबर और बैंकिंग पासवर्ड चुरा सकते हैं।',
          recommendation: 'अपनी भरोसेमंद बैंक और शॉपिंग वेबसाइटों को बुकमार्क करके ही खोलें।',
        },
        'protect-personal-info': {
          question: 'क्या आप अनजान कॉल करने वालों को निजी जानकारी देने से बचते हैं?',
          helperContext: 'पहचान संख्या, जन्मतिथि, बैंक विवरण या घर का पता अनजान लोगों को न बताएं।',
          whyItMatters: 'छोटी-छोटी निजी जानकारियां जोड़कर ठग आपके नाम से धोखाधड़ी कर सकते हैं।',
          recommendation: 'अनजान कॉल पर निजी जानकारी देने से मना करें और आधिकारिक वेबसाइट से खुद संपर्क करें।',
        },
      },
    },
    learningHub: {
      heroKicker: 'नागरिक ज्ञान पुस्तकालय',
      heroTitle: 'साइबर सुरक्षा शिक्षण केंद्र',
      heroDesc:
        'बिना किसी तकनीकी जानकारी के आसानी से समझ आने वाले सरल लेख, रोज के सुरक्षा सुझाव और आधिकारिक वीडियो गाइड।',
      tipOfDay: 'आज का साइबर सुरक्षा सुझाव',
      searchPlaceholder: 'विषय, ठगी, UPI, पासवर्ड या चेकलिस्ट खोजें...',
      allCategories: 'सभी श्रेणियां',
      savedLabel: 'सहेजे गए',
      allLevels: 'सभी स्तर',
      categories: {
        'Phishing Awareness': 'फर्जी संदेशों से बचाव',
        'Digital Arrest Scam Prevention': 'डिजिटल अरेस्ट से बचाव',
        'Mobile Application Security': 'मोबाइल ऐप सुरक्षा',
        'Online Banking Safety': 'ऑनलाइन बैंकिंग सुरक्षा',
        'Password Protection': 'पासवर्ड सुरक्षा',
        'Social Media Security': 'सोशल मीडिया सुरक्षा',
        'Identity Theft Prevention': 'पहचान की चोरी से बचाव',
        'Safe Internet Practices': 'सुरक्षित इंटरनेट आदतें',
      },
    },
  },
};
