import type { SelfAssessmentQuestion } from '../types/cybershield';

export const SELF_ASSESSMENT_QUESTIONS: SelfAssessmentQuestion[] = [
  {
    id: 'unique-passwords',
    domain: 'Passwords & Accounts',
    question: 'Do you use unique passwords for important accounts?',
    helperContext: 'Email, banking, payment apps, and government portals each have their own distinct password.',
    whyItMatters:
      'If one website suffers a data breach, reused passwords let attackers unlock your email and financial accounts automatically.',
    recommendation:
      'Switch your email, bank, and primary social accounts to separate 12+ character passphrases stored in a trusted password manager.',
    priority: 'high',
    relatedRoute: 'learning-hub',
    relatedLabel: 'Password Protection Guides',
  },
  {
    id: 'two-factor-auth',
    domain: 'Passwords & Accounts',
    question: 'Do you enable two-factor authentication?',
    helperContext: 'Using an authenticator app, passkey, or extra verification code on top of your password.',
    whyItMatters:
      'Two-factor authentication blocks most unauthorized sign-ins even when someone discovers your password.',
    recommendation:
      'Turn on two-factor authentication for email, banking, WhatsApp, and social media — prefer an authenticator app or passkey where available.',
    priority: 'high',
    relatedRoute: 'learning-hub',
    relatedLabel: 'Account Security Guides',
  },
  {
    id: 'verify-links',
    domain: 'Phishing & Links',
    question: 'Do you verify links before clicking?',
    helperContext: 'Checking the real website domain in unexpected SMS, email, or WhatsApp messages before tapping.',
    whyItMatters:
      'Phishing links use lookalike spellings or shortened addresses to lead directly to fake login and payment pages.',
    recommendation:
      'Hover or long-press links to inspect the root domain, avoid shortened URLs from strangers, and open official apps directly instead of tapping message links.',
    priority: 'high',
    relatedRoute: 'phishing',
    relatedLabel: 'Practice Phishing Lab',
  },
  {
    id: 'trusted-app-sources',
    domain: 'Mobile Safety',
    question: 'Do you download apps only from trusted sources?',
    helperContext: 'Using official app stores rather than APK files sent over chat, SMS, or unknown websites.',
    whyItMatters:
      'Sideloaded APK files frequently contain hidden spyware or banking trojans disguised as courier, KYC, or utility apps.',
    recommendation:
      'Disable installing apps from unknown sources and download apps exclusively from the official Google Play Store or Apple App Store after checking the developer name.',
    priority: 'high',
    relatedRoute: 'malicious-apps',
    relatedLabel: 'Malicious App Lab',
  },
  {
    id: 'review-app-permissions',
    domain: 'Mobile Safety',
    question: 'Do you review application permissions?',
    helperContext: 'Checking why an app asks for SMS, contacts, camera, microphone, or Accessibility access.',
    whyItMatters:
      'Over-privileged apps can silently read incoming OTP messages, harvest contacts, or control your screen through Accessibility Services.',
    recommendation:
      'Audit phone permissions monthly: revoke SMS, contacts, or Accessibility access from any app that does not strictly need it, and delete unused apps.',
    priority: 'medium',
    relatedRoute: 'malicious-apps',
    relatedLabel: 'Permission Risk Analyzer',
  },
  {
    id: 'avoid-sharing-otps',
    domain: 'Banking & Payments',
    question: 'Do you avoid sharing OTPs?',
    helperContext: 'Keeping one-time passwords and UPI PINs strictly private — even from callers claiming to be bank staff.',
    whyItMatters:
      'An OTP or UPI PIN acts as your final approval key. No genuine bank, courier, or government official ever asks you to read it aloud or enter it to receive money.',
    recommendation:
      'End any call requesting an OTP, CVV, or UPI PIN immediately. Remember: you never enter a UPI PIN to receive a refund or prize.',
    priority: 'high',
    relatedRoute: 'reporting',
    relatedLabel: 'Banking Fraud Help',
  },
  {
    id: 'verify-gov-calls',
    domain: 'Scam Awareness',
    question: 'Do you verify unexpected calls claiming to be government officials?',
    helperContext: 'Hanging up and verifying independently when callers mention police, customs, courts, or "digital arrest".',
    whyItMatters:
      'Scammers stage fake video-call stations and arrest warrants to panic citizens into transferring money into "verification accounts".',
    recommendation:
      'Real agencies never conduct arrests or collect bail over WhatsApp or video calls. Disconnect calmly and verify using official public numbers or cybercrime.gov.in.',
    priority: 'high',
    relatedRoute: 'digital-arrest',
    relatedLabel: 'Digital Arrest Simulator',
  },
  {
    id: 'update-smartphone',
    domain: 'Device Hygiene',
    question: 'Do you regularly update your smartphone?',
    helperContext: 'Installing operating system and browser security patches promptly instead of postponing them.',
    whyItMatters:
      'Outdated phones and browsers leave known security holes open that malware and malicious web pages actively exploit.',
    recommendation:
      'Turn on automatic OS, browser, and app updates in your phone settings so critical security patches install as soon as they are released.',
    priority: 'medium',
    relatedRoute: 'learning-hub',
    relatedLabel: 'Safe Internet Guides',
  },
  {
    id: 'check-payment-urls',
    domain: 'Banking & Payments',
    question: 'Do you check website addresses before making payments?',
    helperContext: 'Confirming HTTPS and the exact official domain spelling before entering card or banking details.',
    whyItMatters:
      'Fake checkout pages mimic well-known stores and payment gateways to steal card numbers, CVVs, and login credentials.',
    recommendation:
      'Bookmark official banking and shopping websites, verify the padlock and exact root domain before paying, and avoid paying over public Wi-Fi.',
    priority: 'high',
    relatedRoute: 'ai-detector',
    relatedLabel: 'Check a Suspicious URL',
  },
  {
    id: 'protect-personal-info',
    domain: 'Privacy & Calls',
    question: 'Do you avoid sharing personal information with unknown callers?',
    helperContext: 'Declining unsolicited requests for ID numbers, bank details, birth dates, or home addresses.',
    whyItMatters:
      'Small personal details combined together help fraudsters impersonate you, reset accounts, or craft believable follow-up scams.',
    recommendation:
      'Politely decline to share personal or identity details on incoming calls. Ask for a reference number and contact the organization through its official website.',
    priority: 'medium',
    relatedRoute: 'reporting',
    relatedLabel: 'Scam Response Checklist',
  },
];

export const SELF_ASSESSMENT_LEVEL_META = {
  'Needs Improvement': {
    range: '0% – 49%',
    summary:
      'Several everyday security gaps leave your accounts and payments exposed. Start with the high-priority habits listed below to strengthen your defense quickly.',
  },
  'Moderate Protection': {
    range: '50% – 79%',
    summary:
      'You already practice core online safety habits, with a few important gaps remaining. Closing the weak areas below will sharply reduce your scam risk.',
  },
  'Strong Cyber Awareness': {
    range: '80% – 100%',
    summary:
      'Your daily digital hygiene shows strong awareness against phishing, impersonation, and mobile threats. Keep reviewing these habits regularly as scams evolve.',
  },
} as const;
