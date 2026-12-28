import type {
  AppBehaviorStep,
  AppCategoryKey,
  AppPermissionKey,
  BadgeDefinition,
  DigitalArrestBranchNode,
  DigitalArrestTimelineStage,
  DigitalArrestWarningCard,
  EmailComparisonItem,
  FakeAppRound,
  LeaderboardEntry,
  LearningArticle,
  MaliciousAppCase,
  MaliciousAppTypeInfo,
  MobileChecklistItem,
  PhishingExercise,
  PhishingIndicatorKey,
  PhishingTypeInfo,
  QuizCategory,
  QuizQuestion,
  RouteId,
  ScamReportRecord,
} from '../types/cybershield';

import { HUB_ASSETS, LEARNING_HUB_ARTICLES } from './learningHubData';

export const ASSETS = {
  hero: '/src/assets/images/cybercrime_dept_hero_1798375254413.jpg',
  shield3d: '/src/assets/images/cybercrime_dept_hero_1798375254413.jpg',
  phishing: '/src/assets/images/cybercrime_phishing_lab_1798375255250.jpg',
  phishingVectors: '/src/assets/images/cybercrime_phishing_lab_1798375255250.jpg',
  phishingCompare: '/src/assets/images/cybercrime_phishing_lab_1798375255250.jpg',
  digitalArrest: '/src/assets/images/cybercrime_arrest_scam_1798375254617.jpg',
  digitalArrestGuide: '/src/assets/images/cybercrime_arrest_scam_1798375254617.jpg',
  maliciousApp: '/src/assets/images/cybercrime_mobile_forensics_1798375255010.jpg',
  maliciousAppAnatomy: '/src/assets/images/cybercrime_mobile_forensics_1798375255010.jpg',
  fakeAppVsReal: '/src/assets/images/cybercrime_mobile_forensics_1798375255010.jpg',
  learningHub: '/src/assets/images/cybercrime_briefing_hub_1798375256352.jpg',
  onlineBanking: HUB_ASSETS.onlineBanking,
  passwordVault: HUB_ASSETS.passwordVault,
  socialMedia: HUB_ASSETS.socialMedia,
  identityTheft: HUB_ASSETS.identityTheft,
  safeInternet: HUB_ASSETS.safeInternet,
  selfAssessment: '/src/assets/images/cybercrime_security_audit_1798375253135.jpg',
} as const;

export const PHISHING_INDICATOR_OPTIONS: Array<{
  key: PhishingIndicatorKey;
  label: string;
  hint: string;
}> = [
  {
    key: 'suspicious_link',
    label: 'Suspicious link',
    hint: 'Mismatched, shortened, HTTP, or lookalike URL.',
  },
  {
    key: 'urgent_language',
    label: 'Urgent language',
    hint: 'Countdown deadlines, threats, or panic triggers.',
  },
  {
    key: 'unknown_sender',
    label: 'Unknown sender',
    hint: 'Spoofed domain, personal email, or random number.',
  },
  {
    key: 'otp_or_password',
    label: 'Request for OTP or password',
    hint: 'Asks for sign-in credentials, PINs, or codes.',
  },
  {
    key: 'suspicious_attachment',
    label: 'Suspicious attachment',
    hint: 'Unexpected .apk, .zip, .exe, or macro file.',
  },
];

export const PHISHING_TYPES: PhishingTypeInfo[] = [
  {
    id: 'type-email',
    title: 'Email Phishing',
    subtitle: 'Fake inbox notices',
    summary:
      'Scammers imitate banks, employers, or delivery companies using lookalike sender addresses, urgent subjects, and spoofed login links or risky attachments.',
    exampleChannel: 'Email',
    exampleSnippet: '“Your mailbox storage is full — verify your password within 2 hours or lose access.”',
    keyWarning: 'Check the real sender domain after @, not just the friendly display name.',
    iconKey: 'mail',
    accent: 'cyan',
  },
  {
    id: 'type-smishing',
    title: 'SMS Phishing (Smishing)',
    subtitle: 'Deceptive text lures',
    summary:
      'Short text messages claim a parcel is held, electricity will be cut, or a reward is waiting — pushing you to tap a shortened or misspelled link right on your phone.',
    exampleChannel: 'SMS',
    exampleSnippet: '“SwiftPost Alert: Unpaid $1.85 customs fee. Pay before 6 PM: swiftp0st-fee.click”',
    keyWarning: 'Small screens hide full web addresses; open official apps directly instead.',
    iconKey: 'sms',
    accent: 'blue',
  },
  {
    id: 'type-vishing',
    title: 'Voice Phishing (Vishing)',
    subtitle: 'Pressure phone calls',
    summary:
      'Callers pose as bank fraud desks, telecom staff, or government officers, using urgency or fear to extract OTPs, card numbers, or remote screen-sharing access.',
    exampleChannel: 'Voice Call',
    exampleSnippet: '“We detected a suspicious transfer — read back the 6-digit code we just sent to stop it.”',
    keyWarning: 'Legitimate staff never ask you to read out an OTP or PIN over a phone call.',
    iconKey: 'voice',
    accent: 'purple',
  },
  {
    id: 'type-social',
    title: 'Social Media Phishing',
    subtitle: 'DMs, clones & job bait',
    summary:
      'Attackers clone friends’ profiles, run fake giveaway posts, or send unsolicited remote-job DMs containing credential-stealing forms or registration fee links.',
    exampleChannel: 'Social Media DM',
    exampleSnippet: '“Hey! I’m voting in a design contest — can you log in with your account to help me?”',
    keyWarning: 'Confirm unusual DMs from friends using a separate trusted phone call or text.',
    iconKey: 'social',
    accent: 'cyan',
  },
  {
    id: 'type-qr',
    title: 'QR Code Phishing (Quishing)',
    subtitle: 'Tampered scan codes',
    summary:
      'Fake QR stickers placed over parking meters, restaurant menus, or emailed PDFs redirect phones straight to phishing sites or trick victims into approving outgoing payments.',
    exampleChannel: 'Printed / Emailed QR',
    exampleSnippet: '“Scan this QR code and enter your UPI PIN to receive your marketplace refund.”',
    keyWarning: 'You never scan a payment QR code or enter a PIN to receive money.',
    iconKey: 'qr',
    accent: 'purple',
  },
  {
    id: 'type-payment',
    title: 'Fake Banking & Payment Messages',
    subtitle: 'KYC & debit alerts',
    summary:
      'Fabricated debit alerts, expired KYC warnings, or instant refund notices exploit panic around lost savings to steer victims toward fake banking portals or helpline numbers.',
    exampleChannel: 'Email / SMS / Chat',
    exampleSnippet: '“$840 debited from your card! If this wasn’t you, call our urgent desk & share your OTP.”',
    keyWarning: 'Never call phone numbers inside an alert; dial the number printed on your card.',
    iconKey: 'payment',
    accent: 'emerald',
  },
];

export const PHISHING_EXERCISES: PhishingExercise[] = [
  {
    id: 'phish-bank-suspension',
    channel: 'Email',
    categoryLabel: 'Bank Suspension',
    title: 'Fake Bank Account Suspension Notice',
    difficulty: 'Beginner',
    senderName: 'Meridian National Bank Security',
    senderAddress: 'security@meridian-alert-desk.xyz',
    subject: 'URGENT: Checking account suspended in 2 hours',
    timestamp: 'Today, 09:14 AM',
    body: 'Dear Valued Customer,\n\nOur automated audit detected suspicious activity on your savings account. Your debit card and online transfers will be permanently suspended within 2 hours.\n\nUse the verification link below and enter your online banking password and 6-digit OTP code immediately to keep your account open.',
    linkDisplayText: 'https://www.meridianbank.example/reactivate',
    linkActualUrl: 'http://meridian-alert-desk.xyz/auth/login.php',
    isPhishing: true,
    expectedIndicators: ['suspicious_link', 'urgent_language', 'unknown_sender', 'otp_or_password'],
    indicatorExplanations: {
      suspicious_link:
        'The visible text imitates the bank, but the real destination is an unencrypted HTTP .xyz website.',
      urgent_language:
        '“Permanently suspended within 2 hours” uses artificial panic to stop you from verifying calmly.',
      unknown_sender:
        'Comes from meridian-alert-desk.xyz instead of an official verified bank domain.',
      otp_or_password:
        'Real banks never ask you to submit your password and OTP through an emailed link.',
    },
    verdictExplanation:
      'This message combines four classic phishing indicators: a spoofed sender domain, countdown urgency, a mismatched HTTP link, and an explicit request for your password and OTP.',
    safeAction: 'Close the message without clicking. Check your account only inside your official bank app.',
    redFlags: [
      {
        id: 'sender-domain',
        label: 'Spoofed sender domain',
        snippet: 'meridian-alert-desk.xyz',
        explanation: 'Uses an unrelated .xyz domain rather than the bank’s official domain.',
      },
      {
        id: 'deadline-threat',
        label: 'Artificial countdown urgency',
        snippet: 'permanently suspended within 2 hours',
        explanation: 'Threatens immediate account loss to rush your decision.',
      },
      {
        id: 'otp-request',
        label: 'Requests password & OTP',
        snippet: 'enter your online banking password and 6-digit OTP',
        explanation: 'No bank requests passwords and one-time codes together from an email link.',
      },
      {
        id: 'link-mismatch',
        label: 'Mismatched destination URL',
        snippet: 'http://meridian-alert-desk.xyz/auth/login.php',
        explanation: 'Hides an unencrypted HTTP login page behind trusted-looking display text.',
      },
    ],
  },
  {
    id: 'phish-parcel-delivery',
    channel: 'SMS',
    categoryLabel: 'Parcel Delivery',
    title: 'Fake Parcel Delivery Notification',
    difficulty: 'Beginner',
    senderName: 'VM-POSTDL',
    senderAddress: '+91-90000-00142 (Unknown Number)',
    timestamp: 'Today, 11:42 AM',
    body: 'SwiftPost Notice: Parcel #SP49201 is held due to an incomplete address and $1.85 customs fee. Confirm details immediately before automatic return at 6:00 PM today or pay a $25 penalty.\n\nTrack & release: http://swiftp0st-fee.click/pay?id=991',
    linkDisplayText: 'http://swiftp0st-fee.click/pay?id=991',
    linkActualUrl: 'http://swiftp0st-fee.click/pay?id=991',
    isPhishing: true,
    expectedIndicators: ['suspicious_link', 'urgent_language', 'unknown_sender'],
    indicatorExplanations: {
      suspicious_link:
        'Replaces “o” with digit “0” (swiftp0st-fee.click), uses plain HTTP, and ends in .click.',
      urgent_language:
        'Uses a 6:00 PM return deadline and a $25 penalty warning to rush you into paying.',
      unknown_sender:
        'Arrives from an unfamiliar personal-style mobile number instead of a verified courier channel.',
    },
    verdictExplanation:
      'Small-fee delivery smishing lures feel low-risk ($1.85), tricking readers into typing full card details onto a fake checkout page.',
    safeAction: 'Never pay customs fees from SMS links. Look up your tracking number directly on the courier’s official website.',
    redFlags: [
      {
        id: 'typosquat',
        label: 'Lookalike typo domain',
        snippet: 'swiftp0st-fee.click',
        explanation: 'Uses 0 instead of o and a high-abuse .click extension.',
      },
      {
        id: 'micro-fee',
        label: 'Low-fee card harvest lure',
        snippet: '$1.85 customs fee',
        explanation: 'A tiny fee lowers skepticism so victims willingly enter full card credentials.',
      },
      {
        id: 'unencrypted-http',
        label: 'Insecure HTTP protocol',
        snippet: 'http://',
        explanation: 'Genuine checkout portals enforce HTTPS encryption.',
      },
    ],
  },
  {
    id: 'phish-kyc-update',
    channel: 'Messaging App',
    categoryLabel: 'KYC Update',
    title: 'Fake KYC Update Request',
    difficulty: 'Intermediate',
    senderName: 'Customer Verification Desk',
    senderAddress: '+1-555-0194 (Unsaved Contact)',
    timestamp: 'Yesterday, 03:20 PM',
    body: 'FINAL REMINDER: Your digital wallet KYC expired today. Complete verification immediately to avoid permanent balance freeze.\n\n1. Install the attached KYC updater (Wallet_KYC_Verify.apk)\n2. Enter your wallet login PIN and confirm the OTP sent to your phone.',
    attachmentName: 'Wallet_KYC_Verify.apk (4.8 MB)',
    isPhishing: true,
    expectedIndicators: ['urgent_language', 'unknown_sender', 'otp_or_password', 'suspicious_attachment'],
    indicatorExplanations: {
      urgent_language:
        '“FINAL REMINDER” and “permanent balance freeze” exploit fear of losing wallet funds.',
      unknown_sender:
        'Sent from an unsaved chat number rather than an official verified business account.',
      otp_or_password:
        'Asks for your wallet PIN and incoming OTP — which allows attackers to take over your account.',
      suspicious_attachment:
        'Real KYC verification never distributes an .apk installer file over chat.',
    },
    verdictExplanation:
      'Attackers pair fake KYC panic with a malicious Android installer (.apk) that harvests SMS OTPs and captures wallet PINs.',
    safeAction: 'Delete the message and block the number. Never install .apk files received via chat.',
    redFlags: [
      {
        id: 'apk-disguise',
        label: 'Executable APK attachment',
        snippet: 'Wallet_KYC_Verify.apk',
        explanation: 'Financial institutions perform KYC inside their official app or in person, never via chat .apk files.',
      },
      {
        id: 'pin-otp',
        label: 'PIN and OTP demand',
        snippet: 'Enter your wallet login PIN and confirm the OTP',
        explanation: 'Sharing a PIN or OTP hands full control of your wallet to the scammer.',
      },
    ],
  },
  {
    id: 'phish-lottery-win',
    channel: 'Email',
    categoryLabel: 'Lottery Win',
    title: 'Fake International Lottery Prize',
    difficulty: 'Intermediate',
    senderName: 'Global Lucky Draw Committee',
    senderAddress: 'claims@prize-award-2026.top',
    subject: 'CONGRATULATIONS! Claim $50,000 Prize #GLD-882 before midnight',
    timestamp: '2 days ago',
    body: 'Congratulations Winner!\n\nYour email address was randomly selected in our annual appreciation draw for a $50,000 grand prize.\n\nClaim your transfer ticket before midnight tonight by opening the claim form below or reviewing the attached certificate (Winner_Claim_Form.zip).',
    linkDisplayText: 'https://bit.ly/claim-50k-award',
    linkActualUrl: 'https://bit.ly/claim-50k-award',
    attachmentName: 'Winner_Claim_Form.zip (1.2 MB)',
    isPhishing: true,
    expectedIndicators: ['suspicious_link', 'urgent_language', 'unknown_sender', 'suspicious_attachment'],
    indicatorExplanations: {
      suspicious_link:
        'Uses a shortened bit.ly link to conceal where the claim form actually leads.',
      urgent_language:
        '“Claim before midnight tonight” pressures winners not to pause and verify.',
      unknown_sender:
        'Comes from an unrelated .top domain claiming you won a draw you never entered.',
      suspicious_attachment:
        'Bundles an unexpected .zip archive often used to hide malicious scripts or executables.',
    },
    verdictExplanation:
      'Unexpected lottery windfalls cannot be legitimate if you never bought a ticket. Scammers combine shortened links and .zip attachments to steal data or deploy malware.',
    safeAction: 'Delete unsolicited prize notices and never open unexpected .zip attachments.',
    redFlags: [
      {
        id: 'short-url',
        label: 'Hidden shortened URL',
        snippet: 'https://bit.ly/claim-50k-award',
        explanation: 'Shortened links mask the true destination server.',
      },
      {
        id: 'zip-file',
        label: 'Unexpected ZIP archive',
        snippet: 'Winner_Claim_Form.zip',
        explanation: 'Compressed archives bypass basic email filters and frequently conceal malware.',
      },
    ],
  },
  {
    id: 'phish-job-offer',
    channel: 'Email',
    categoryLabel: 'Job Offer',
    title: 'Fake Remote Job Offer & Payroll Form',
    difficulty: 'Advanced',
    senderName: 'NorthStar Talent Acquisition',
    senderAddress: 'hr-onboarding@northstar-careers-team.work',
    subject: 'Immediate Offer: Remote Analyst ($4,200/month) — Sign Today',
    timestamp: '3 days ago',
    body: 'Hello Candidate,\n\nWe reviewed your public profile and are pleased to offer you a remote position starting immediately with zero interview required!\n\nTo secure your slot before 5 PM today, download our onboarding toolkit (Offer_Toolkit_Setup.exe.pdf), open the payroll portal below, and confirm your email password to activate your company mailbox.',
    linkDisplayText: 'https://careers.northstar.example/payroll',
    linkActualUrl: 'https://northstar.example@northstar-careers-team.work/activate',
    attachmentName: 'Offer_Toolkit_Setup.exe.pdf (2.4 MB)',
    isPhishing: true,
    expectedIndicators: [
      'suspicious_link',
      'urgent_language',
      'unknown_sender',
      'otp_or_password',
      'suspicious_attachment',
    ],
    indicatorExplanations: {
      suspicious_link:
        'Contains a deceptive @ sign (northstar.example@northstar-careers-team.work) so browsers load the .work domain.',
      urgent_language:
        '“Zero interview required” paired with “secure your slot before 5 PM today” rushes applicants.',
      unknown_sender:
        'Uses an unofficial .work domain with hyphenated branding instead of the employer’s main domain.',
      otp_or_password:
        'Asks you to enter your personal email password to “activate” a work mailbox.',
      suspicious_attachment:
        'Double extension (.exe.pdf) tries to disguise an executable program as a harmless PDF document.',
    },
    verdictExplanation:
      'High-paying, no-interview job offers are a fast-growing phishing vector. This sample hits all five major red flags — spoofed @ link, urgency, unofficial domain, password request, and a double-extension attachment.',
    safeAction: 'Verify every job opening directly on the company’s official careers website before sharing any details or downloading files.',
    redFlags: [
      {
        id: 'at-trick',
        label: 'Deceptive @ URL redirect',
        snippet: 'northstar.example@northstar-careers-team.work',
        explanation: 'Everything before @ is ignored by the browser as decoy text.',
      },
      {
        id: 'double-ext',
        label: 'Double file extension',
        snippet: 'Offer_Toolkit_Setup.exe.pdf',
        explanation: 'Double extensions mimic PDF documents to trick users into opening risky installers.',
      },
      {
        id: 'pwd-ask',
        label: 'Requests email password',
        snippet: 'confirm your email password',
        explanation: 'No legitimate employer asks for your existing personal email password.',
      },
    ],
  },
];

export const EMAIL_COMPARISON_DATA = {
  real: {
    badge: 'Legitimate Educational Email',
    senderName: 'Northside Community College',
    senderAddress: 'registrar@northsidecollege.edu',
    subject: 'Course Registration Confirmation — Fall Term',
    timestamp: 'Mon, Oct 12 · 10:15 AM',
    greeting: 'Hello Maya Patel,',
    body: 'This confirms your registration for "Intro to Digital Privacy (CS-104)" for the upcoming Fall Term.\n\nNo payment or login is required from this email. If you want to review your schedule or textbook list, sign in directly through the student portal bookmark or visit the campus registrar office.',
    linkLabel: 'https://portal.northsidecollege.edu/schedule',
    linkDestination: 'https://portal.northsidecollege.edu/schedule',
    attachment: 'None — no files attached',
    footer: 'Northside Community College · Verified Student Services',
  },
  fake: {
    badge: 'Fictional Phishing Email',
    senderName: 'Northside College Admin Desk',
    senderAddress: 'alerts@norths1de-college-verify.xyz',
    subject: 'FINAL NOTICE: Registration cancelled in 2 hours!!',
    timestamp: 'Mon, Oct 12 · 02:47 AM',
    greeting: 'Dear Student,',
    body: 'Our system flagged a billing discrepancy on your Fall Term seat. If you do not re-verify immediately, your enrollment will be cancelled within 2 hours and a $150 late fee applied.\n\nOpen the attached invoice and sign in with your student password and OTP code right now.',
    linkLabel: 'https://portal.northsidecollege.edu/verify',
    linkDestination: 'http://norths1de-college-verify.xyz/steal-login',
    attachment: 'Enrollment_Invoice_2026.apk (3.1 MB)',
    footer: 'Urgent Billing Compliance · Reply not monitored',
  },
  annotations: [
    {
      id: 'cmp-sender',
      number: 1,
      area: 'sender',
      label: 'Sender Name & Tone',
      safeNote: 'Uses the exact, familiar name of the school office with no alarmist wording.',
      fakeNote: 'Adds generic pressure wording (“Admin Desk”) to appear intimidating.',
    },
    {
      id: 'cmp-address',
      number: 2,
      area: 'address',
      label: 'Sender Domain Address',
      safeNote: 'Official verified .edu institution domain spelled accurately.',
      fakeNote: 'Swaps i with 1 (norths1de) and uses a freshly registered .xyz domain.',
    },
    {
      id: 'cmp-subject',
      number: 3,
      area: 'subject',
      label: 'Subject Line & Urgency',
      safeNote: 'Calm, informational confirmation with zero countdown deadlines.',
      fakeNote: 'Uses ALL CAPS, double exclamation marks, and a 2-hour cancellation threat.',
    },
    {
      id: 'cmp-greeting',
      number: 4,
      area: 'greeting',
      label: 'Personalization',
      safeNote: 'Greets the student by their real registered full name (“Hello Maya Patel”).',
      fakeNote: 'Mass-sent generic greeting (“Dear Student”) with no course code mentioned.',
    },
    {
      id: 'cmp-link',
      number: 5,
      area: 'link',
      label: 'Visible Link vs. Real Destination',
      safeNote: 'Display text matches the exact HTTPS .edu portal address.',
      fakeNote: 'Display text hides an unencrypted HTTP link pointing to norths1de-college-verify.xyz.',
    },
    {
      id: 'cmp-attachment',
      number: 6,
      area: 'attachment',
      label: 'Attachment & Credential Request',
      safeNote: 'Attaches nothing and explicitly reminds you no login or payment is needed.',
      fakeNote: 'Pushes a dangerous .apk file and asks for your password and OTP.',
    },
  ] as EmailComparisonItem[],
};

export const PHISHING_URL_SAMPLES = [
  {
    id: 'url-typo',
    label: 'Misspelled Domain',
    url: 'https://swiftp0st-delivery.example/track',
    note: 'Replaces “o” with digit “0”',
  },
  {
    id: 'url-subdomain',
    label: 'Unusual Subdomain',
    url: 'https://bank.secure.login.account-verify.click/auth',
    note: 'Trusted words placed as decoy subdomains',
  },
  {
    id: 'url-tld',
    label: 'Misleading Extension',
    url: 'http://national-tax-refund.xyz/claim',
    note: 'Uses unencrypted HTTP + .xyz',
  },
  {
    id: 'url-shortener',
    label: 'URL Shortener',
    url: 'https://bit.ly/urgent-kyc-update',
    note: 'Conceals true destination host',
  },
  {
    id: 'url-chars',
    label: 'Suspicious @ / Punycode',
    url: 'https://trusted.bank.example@xn--pypal-4ve.work/signin',
    note: 'Combines @ decoy and punycode',
  },
  {
    id: 'url-clean',
    label: 'Clean Official Example',
    url: 'https://cybercrime.gov.in/Webform/Accept.aspx',
    note: 'Official HTTPS .gov.in portal',
  },
];

export const PHISHING_PREVENTION_TIPS = [
  {
    id: 'tip-verify',
    title: 'Pause & Verify the Sender Independently',
    detail:
      'Display names and phone caller IDs are easy to spoof. If a message mentions your bank, employer, or a courier, open the official app or call the number printed on your card — never the contact inside the message.',
    habit: 'Wait 60 seconds before acting on any urgent notice.',
    accent: 'cyan' as const,
  },
  {
    id: 'tip-links',
    title: 'Read Links Right-to-Left Before Tapping',
    detail:
      'Ignore decoy words on the left side of a URL or before @. The real owner is always the domain immediately before the first single slash /. Hover on desktop or long-press on mobile to preview destinations.',
    habit: 'Type trusted addresses yourself or use saved bookmarks.',
    accent: 'blue' as const,
  },
  {
    id: 'tip-otp',
    title: 'Guard OTPs, Passwords & PINs Strictly',
    detail:
      'No bank, police officer, support agent, or prize team ever asks you to share a password, OTP, CVV, or UPI PIN. Remember: receiving money or verifying innocence never requires entering a code.',
    habit: 'Turn on app-based multi-factor authentication (MFA) everywhere.',
    accent: 'purple' as const,
  },
  {
    id: 'tip-attach',
    title: 'Never Open Unexpected Attachments or APKs',
    detail:
      'Bills, salary sheets, wedding invites, and KYC forms never arrive as .apk, .exe, or password-protected .zip files in chat apps or cold emails. Watch carefully for double extensions like .exe.pdf.',
    habit: 'Keep “Install unknown apps” turned off on your phone.',
    accent: 'emerald' as const,
  },
  {
    id: 'tip-qr',
    title: 'Inspect QR Codes Before Scanning or Paying',
    detail:
      'Check public QR stickers for pasted-over tampering. When a phone camera previews a URL from a QR code, check the domain spelling before opening it, and decline any payment request meant to “receive” funds.',
    habit: 'Use your banking app’s official payee lookup when unsure.',
    accent: 'cyan' as const,
  },
  {
    id: 'tip-updates',
    title: 'Keep Software & Transaction Alerts Active',
    detail:
      'Browser and phone updates patch newly exploited links automatically. Enabling instant SMS/email alerts for every bank debit ensures you spot unauthorized activity within seconds.',
    habit: 'Report suspicious messages and set daily card spending caps.',
    accent: 'blue' as const,
  },
];

export const PHISHING_KNOWLEDGE_TEST: QuizQuestion[] = [
  {
    id: 'pkt-1',
    category: 'phishing',
    difficulty: 'Beginner',
    question: 'An SMS claims your parcel is held for a $1.50 fee and gives a link to swiftp0st-fee.click. What makes it suspicious?',
    options: [
      'It arrives during the afternoon',
      'It uses digit 0 instead of o, a .click extension, and a tiny urgency fee lure',
      'It mentions a parcel tracking code',
      'It asks you to check the courier name',
    ],
    correctIndex: 1,
    explanation: 'Typosquatting (0 for o), high-abuse extensions like .click, and low-fee payment requests are classic smishing indicators.',
  },
  {
    id: 'pkt-2',
    category: 'phishing',
    difficulty: 'Beginner',
    question: 'Which email detail reveals the true sender even when the display name says “Meridian National Bank”?',
    options: [
      'The font color inside the footer',
      'The actual domain name following @ in the sender email address',
      'The presence of a bank logo image',
      'The time the email arrived',
    ],
    correctIndex: 1,
    explanation: 'Display names and logos can be typed or copied by anyone. Always inspect the domain after @ to confirm who sent the message.',
  },
  {
    id: 'pkt-3',
    category: 'phishing',
    difficulty: 'Intermediate',
    question: 'In https://bank.example@evil-portal.xyz/login, which website will your browser actually connect to?',
    options: [
      'bank.example',
      'evil-portal.xyz',
      'Both domains in sequence',
      'A built-in browser safety mirror',
    ],
    correctIndex: 1,
    explanation: 'Everything before the @ symbol is treated as decoy user information; the browser opens evil-portal.xyz.',
  },
  {
    id: 'pkt-4',
    category: 'phishing',
    difficulty: 'Intermediate',
    question: 'Someone sends a file named Salary_Revision_2026.apk in a messaging app claiming it is a spreadsheet. What should you do?',
    options: [
      'Install it briefly to view the numbers, then delete it',
      'Forward it to a colleague to test first',
      'Do not download or install it — .apk files are Android app installers, not spreadsheets',
      'Disable Wi-Fi after installing it',
    ],
    correctIndex: 2,
    explanation: 'Spreadsheets and documents use formats like .xlsx or .pdf, never .apk app installers.',
  },
  {
    id: 'pkt-5',
    category: 'phishing',
    difficulty: 'Intermediate',
    question: 'What is “QR code phishing” (Quishing)?',
    options: [
      'Sending encrypted Wi-Fi passwords to coworkers',
      'Using tampered or deceptive QR codes to direct victims to fake sites or outgoing payment approvals',
      'Scanning a barcode inside a retail checkout line',
      'Saving a boarding pass on your phone screen',
    ],
    correctIndex: 1,
    explanation: 'Quishing hides malicious URLs or payment requests inside QR codes so users bypass visually reading the web address.',
  },
  {
    id: 'pkt-6',
    category: 'phishing',
    difficulty: 'Advanced',
    question: 'You accidentally clicked a suspicious phishing link and entered your password on a lookalike bank page. What is the single best immediate action?',
    options: [
      'Wait until tomorrow’s bank statement arrives',
      'Clear your browser history and hope nothing happens',
      'Immediately change your password via the official app/site, contact your bank’s fraud desk, and revoke active sessions',
      'Reply to the phishing email asking them to delete your details',
    ],
    correctIndex: 2,
    explanation: 'Fast credential resets, active-session revocation, and alerting your bank’s fraud desk minimize the window for unauthorized transfers.',
  },
];

export const DIGITAL_ARREST_TOPICS: Array<{
  id: string;
  title: string;
  summary: string;
  keyPoint: string;
  iconKey: 'info' | 'badge' | 'file' | 'video' | 'bank' | 'scale';
}> = [
  {
    id: 'topic-what-is',
    title: 'What Is a Digital Arrest Scam?',
    summary:
      'A digital arrest scam is a psychological extortion fraud where callers falsely claim you are involved in a crime and tell you that you are under arrest online until you transfer money. There is no such legal procedure anywhere.',
    keyPoint: 'No citizen can be arrested through a phone call, text message, or video app.',
    iconKey: 'info',
  },
  {
    id: 'topic-impersonation',
    title: 'Impersonating Government Officials',
    summary:
      'Fraudsters pretend to be police officers, CBI, ED, TRAI, customs officers, or court officials. They read formal-sounding scripts, use spoofed caller IDs, and transfer you between accomplices posing as senior supervisors.',
    keyPoint: 'A convincing voice or official title on caller ID never proves someone’s identity.',
    iconKey: 'badge',
  },
  {
    id: 'topic-fake-notices',
    title: 'Using Fake Legal Notices',
    summary:
      'Scammers send doctored PDF arrest warrants, summons, or asset-freeze orders over messaging apps. These documents copy public logos, add random case numbers, and rely on fear so victims stop questioning details.',
    keyPoint: 'Real legal notices are delivered through verifiable official channels, never as rushed chat attachments.',
    iconKey: 'file',
  },
  {
    id: 'topic-video-calls',
    title: 'Intimidating Video Calls',
    summary:
      'Victims are ordered to move onto a continuous video call against a staged office backdrop. Callers demand that you stay visible on camera, keep your microphone on, and do not contact family, friends, or a lawyer.',
    keyPoint: 'Secrecy and isolation are deliberate pressure tactics, not investigation rules.',
    iconKey: 'video',
  },
  {
    id: 'topic-money-threats',
    title: 'Demanding Money Through Threats',
    summary:
      'Once fear takes hold, callers threaten immediate jail time, public humiliation, or frozen accounts unless you send a temporary or refundable verification transfer to an account they control.',
    keyPoint: 'Any demand to transfer funds to prove your innocence is always a scam.',
    iconKey: 'bank',
  },
  {
    id: 'topic-real-law',
    title: 'Why Legitimate Authorities Never Do This',
    summary:
      'Real law enforcement and courts follow strict written procedures. They never conduct interrogations or arrests over consumer video apps, never ask for OTPs or banking credentials, and never demand money to cancel an arrest.',
    keyPoint: 'Ending the call and checking independently with an official office is your legal right.',
    iconKey: 'scale',
  },
];

export const DIGITAL_ARREST_AGENCIES: Array<{
  agency: string;
  commonScamClaim: string;
  officialReality: string;
}> = [
  {
    agency: 'Local Police / Cyber Cell',
    commonScamClaim: 'Calls unexpectedly claiming a warrant is active and orders you to remain on a webcam for arrest.',
    officialReality: 'Police follow formal written procedures and never conduct arrests or take bail money over video calls.',
  },
  {
    agency: 'CBI (Central Bureau of Investigation)',
    commonScamClaim: 'Transfers you to a self-styled officer accusing you of a confidential national case and forbidding family contact.',
    officialReality: 'Investigative agencies issue formal verifiable summons and never collect clearance payments into personal or mule accounts.',
  },
  {
    agency: 'ED (Enforcement Directorate)',
    commonScamClaim: 'Sends a chat PDF alleging money laundering and demands you move savings to a verification account.',
    officialReality: 'Financial regulators never ask ordinary citizens to transfer funds online to prove their bank balance is legitimate.',
  },
  {
    agency: 'TRAI (Telecom Regulator)',
    commonScamClaim: 'Automated message warns your mobile number will be disconnected in two hours due to misuse.',
    officialReality: 'Telecom regulators do not call individuals directly to threaten disconnection or connect them to police investigations.',
  },
  {
    agency: 'Customs & Courier Authorities',
    commonScamClaim: 'Claims a parcel in your name containing illegal items was seized and pressures you to press 1 for an officer.',
    officialReality: 'Customs offices send official written notices for disputes and do not threaten arrest via automated robocalls.',
  },
];

export const DIGITAL_ARREST_TIMELINE: DigitalArrestTimelineStage[] = [
  {
    stage: 1,
    title: 'Unexpected Phone Call',
    durationHint: 'First 30 seconds',
    description:
      'You receive an unsolicited voice call or automated message claiming a problem with your mobile number, courier parcel, or bank identity.',
    scammerGoal: 'Trigger immediate surprise so you stay on the line instead of hanging up.',
    pressureLevel: 20,
    breakTheChain: 'Disconnect unexpected automated threats and look up the official support number independently.',
    exampleLine: 'Press 1 immediately to speak with our compliance desk before your line is suspended.',
  },
  {
    stage: 2,
    title: 'Scammer Impersonates an Official',
    durationHint: 'Minutes 1 to 3',
    description:
      'The call is forwarded to an accomplice pretending to be a police, CBI, ED, TRAI, or customs official using formal phrasing and calm authority.',
    scammerGoal: 'Build false credibility and make questioning feel disrespectful or risky.',
    pressureLevel: 40,
    breakTheChain: 'Ask for the agency name, hang up, and call back only through a verified government directory.',
    exampleLine: 'You are now speaking with the Senior Enforcement Desk. State your full name for the case log.',
  },
  {
    stage: 3,
    title: 'Fabricated Legal Case Is Introduced',
    durationHint: 'Minutes 3 to 8',
    description:
      'The caller claims your identity documents are linked to a serious crime such as money laundering or illegal shipments, sometimes sending a forged PDF notice.',
    scammerGoal: 'Shift you from skepticism into anxiety about your reputation and record.',
    pressureLevel: 58,
    breakTheChain: 'Never trust PDF notices or ID cards shared over messaging apps during an unscheduled call.',
    exampleLine: 'Your ID appears on an account flagged in a multi-city investigation. Check the notice I just sent.',
  },
  {
    stage: 4,
    title: 'Threats and Intimidation Escalate',
    durationHint: 'Minutes 8 to 20',
    description:
      'You may be pressured onto a video call, ordered not to hang up, warned not to tell family members, and threatened with immediate arrest or action against loved ones.',
    scammerGoal: 'Isolate you from trusted advice so panic replaces clear judgment.',
    pressureLevel: 76,
    breakTheChain: 'Secrecy demands are a major red flag. Hang up immediately and speak with a family member or trusted friend.',
    exampleLine: 'Remain visible on camera and do not inform anyone at home, or local officers will arrive.',
  },
  {
    stage: 5,
    title: 'Scammer Demands Money',
    durationHint: 'Minutes 20 to 40',
    description:
      'To avoid arrest or clear your name, the caller invents a fee, bond, or temporary verification transfer that they falsely promise will be refunded quickly.',
    scammerGoal: 'Disguise outright theft as an official safety check.',
    pressureLevel: 90,
    breakTheChain: 'Stop every conversation the moment money, bank balances, or OTPs are mentioned.',
    exampleLine: 'Move your available balance into the verification account so the court can clear your funds.',
  },
  {
    stage: 6,
    title: 'Victim Is Pressured to Transfer Funds',
    durationHint: 'Urgent countdown',
    description:
      'Callers impose tight deadlines, dictate exact transfer steps, and stay on the line while you open banking apps to prevent pause or second thoughts.',
    scammerGoal: 'Complete an irreversible payment before you can verify the claim or call your bank.',
    pressureLevel: 100,
    breakTheChain: 'Lock your phone, refuse every transfer, preserve screenshots, and contact your bank and official cyber helpline.',
    exampleLine: 'You have fifteen minutes left before the clearance window closes. Confirm once the transfer is sent.',
  },
];

export const DIGITAL_ARREST_BRANCHES: Record<string, DigitalArrestBranchNode> = {
  call_1: {
    id: 'call_1',
    stepLabel: 'Scenario 1 of 3 · Initial Contact',
    callerLabel: 'Unknown Number · Fictional Scenario',
    channel: 'Voice Call',
    fictionalQuote:
      'Your identity has been linked to a suspicious financial transaction. You must cooperate with our investigation.',
    contextNote:
      'The caller speaks formally and urges you not to disconnect while claiming they represent a federal compliance desk.',
    tacticHighlighted: 'Sudden accusation paired with authoritative urgency',
    choices: [
      {
        key: 'A',
        label: "Follow the caller's instructions.",
        subtext: 'Stay on the line and agree to move to the next step they request.',
        verdict: 'unsafe',
        explanation:
          'Following instructions keeps you inside the scammer’s script. Once a caller sees you complying out of worry, they escalate into impersonation, fake video calls, and secrecy threats.',
        nextNodeId: 'video_2',
        scoreValue: 30,
      },
      {
        key: 'B',
        label: 'Share personal details to prove innocence.',
        subtext: 'Read out your ID number or date of birth so they can clear your record.',
        verdict: 'unsafe',
        explanation:
          'Sharing personal details never clears a fake case. Scammers immediately use your real name or ID to sound even more convincing and may try targeting your bank accounts or requesting OTPs.',
        nextNodeId: 'details_2',
        scoreValue: 25,
      },
      {
        key: 'C',
        label: 'Disconnect the call and independently verify the claim through official channels.',
        subtext: 'End the conversation calmly and check via verified government or bank contact details.',
        verdict: 'safe',
        explanation:
          'This is the safest response. Legitimate investigators do not demand immediate cooperation on an unsolicited call. Disconnecting breaks the pressure cycle immediately and keeps your information and savings protected.',
        nextNodeId: null,
        scoreValue: 100,
      },
    ],
  },
  video_2: {
    id: 'video_2',
    stepLabel: 'Scenario 2 of 3 · Video Escalation',
    callerLabel: 'Messaging Video Request · Fictional Scenario',
    channel: 'Video Call',
    fictionalQuote:
      'Join a video call immediately for your verification statement. Do not tell anyone in your family or leave the camera frame.',
    contextNote:
      'The caller claims a confidential notice will be shown on screen and warns that telling others will complicate your case.',
    tacticHighlighted: 'Isolation order and fake digital arrest intimidation',
    choices: [
      {
        key: 'A',
        label: 'Join the video call and keep it secret from family.',
        subtext: 'Comply with the secrecy rule hoping to resolve the matter quietly.',
        verdict: 'unsafe',
        explanation:
          'Joining a private video call removes your calm perspective and sets up staged intimidation using fake backdrops or forged PDF notices.',
        nextNodeId: 'extortion_3',
        scoreValue: 20,
      },
      {
        key: 'B',
        label: 'Stay on voice call and ask how to clear the notice quickly.',
        subtext: 'Decline the camera but keep negotiating with the caller to close the issue.',
        verdict: 'caution',
        explanation:
          'Refusing the camera avoids one intimidation tool, but staying on the line still lets the scammer pivot toward forged notices and payment demands.',
        nextNodeId: 'extortion_3',
        scoreValue: 45,
      },
      {
        key: 'C',
        label: 'End the call, speak with someone you trust, and contact an official helpline.',
        subtext: 'Refuse secrecy orders and check the claim independently.',
        verdict: 'safe',
        explanation:
          'Well handled. Real authorities never arrest citizens over video calls or ban you from talking to family or legal counsel. Reaching out to a trusted person restores calm right away.',
        nextNodeId: null,
        scoreValue: 90,
      },
    ],
  },
  details_2: {
    id: 'details_2',
    stepLabel: 'Scenario 2 of 3 · Credential Pressure',
    callerLabel: 'Follow-Up Message · Fictional Scenario',
    channel: 'Messaging Notice',
    fictionalQuote:
      'Your details confirm an alert on your linked account. Send us the verification code arriving on your phone to prevent an immediate account freeze.',
    contextNote:
      'Because basic details were shared earlier, the caller now uses your name to push for banking codes and urgent compliance.',
    tacticHighlighted: 'Exploiting disclosed details to steal account access',
    choices: [
      {
        key: 'A',
        label: 'Share the one-time code to stop the supposed freeze.',
        subtext: 'Pass along the SMS code thinking it only checks account ownership.',
        verdict: 'unsafe',
        explanation:
          'One-time passwords authorize logins or outgoing payments. No government officer or genuine bank desk ever asks you to read or forward an OTP.',
        nextNodeId: 'extortion_3',
        scoreValue: 10,
      },
      {
        key: 'B',
        label: 'Refuse the OTP but ask for an official document explaining next steps.',
        subtext: 'Hold back the code while continuing to engage with the caller.',
        verdict: 'caution',
        explanation:
          'Protecting the OTP is smart, yet staying engaged invites scammers to send forged documents and escalate straight to money demands.',
        nextNodeId: 'extortion_3',
        scoreValue: 40,
      },
      {
        key: 'C',
        label: 'Stop responding, hang up, and call your bank directly using its official number.',
        subtext: 'Alert the bank’s fraud desk immediately if any personal details were shared.',
        verdict: 'safe',
        explanation:
          'Good recovery. Cutting off contact and verifying straight with your bank’s official customer service stops further misuse of the details you disclosed.',
        nextNodeId: null,
        scoreValue: 85,
      },
    ],
  },
  extortion_3: {
    id: 'extortion_3',
    stepLabel: 'Scenario 3 of 3 · Payment Demand',
    callerLabel: 'Escalated Threat · Fictional Scenario',
    channel: 'Video Call',
    fictionalQuote:
      'A temporary refundable deposit must be transferred to our verification account within 20 minutes to suspend the warrant. Stay on the line until complete.',
    contextNote:
      'The caller threatens immediate arrest or family disruption unless a payment receipt is shared right away.',
    tacticHighlighted: 'Countdown deadline paired with fake refundable deposit demand',
    choices: [
      {
        key: 'A',
        label: 'Transfer the requested verification deposit to end the call.',
        subtext: 'Send the funds believing they will be returned after checks finish.',
        verdict: 'unsafe',
        explanation:
          'Critical lesson: Verification deposits are never refunded. Transferring money directly funds criminals and often triggers repeated demands for even larger sums.',
        nextNodeId: null,
        scoreValue: 10,
      },
      {
        key: 'B',
        label: 'Offer a smaller partial transfer to buy more time.',
        subtext: 'Attempt to negotiate a reduced payment to keep the caller calm.',
        verdict: 'unsafe',
        explanation:
          'Any payment — even a small one — confirms willingness to comply and causes immediate losses. Scammers do not pause threats after receiving partial funds.',
        nextNodeId: null,
        scoreValue: 20,
      },
      {
        key: 'C',
        label: 'Refuse all payments, disconnect, save screenshots, and report officially.',
        subtext: 'Block the caller, alert your bank if any data was shared, and file a cybercrime report.',
        verdict: 'safe',
        explanation:
          'Strong finish. You broke the scam before losing money. Preserving numbers, screenshots, and message logs also helps official cybercrime units track repeat offenders.',
        nextNodeId: null,
        scoreValue: 75,
      },
    ],
  },
};

export const DIGITAL_ARREST_WARNING_CARDS: DigitalArrestWarningCard[] = [
  {
    id: 'warn-arrest',
    title: 'Threats of Immediate Arrest',
    scamLine: 'An arrest warrant is active right now unless you comply within the hour.',
    whyFake: 'Real arrest warrants are never announced with countdown deadlines over unsolicited calls.',
    calmAction: 'Pause, breathe, hang up, and verify independently through an official police station or portal.',
    severity: 'high',
  },
  {
    id: 'warn-money',
    title: 'Demands for Money',
    scamLine: 'Send a refundable security or verification deposit to clear your bank balance.',
    whyFake: 'No court, police department, or regulator collects verification transfers to prove innocence.',
    calmAction: 'Never transfer money, purchase gift cards, or move funds into unknown accounts.',
    severity: 'critical',
  },
  {
    id: 'warn-otp',
    title: 'Requests for OTP or Bank Information',
    scamLine: 'Share your card digits, PIN, or the SMS code we sent to confirm your identity.',
    whyFake: 'OTPs and passwords are private banking keys, never identity checks for authorities.',
    calmAction: 'Keep all OTPs, PINs, and passwords strictly private and hang up immediately.',
    severity: 'critical',
  },
  {
    id: 'warn-video',
    title: 'Instructions to Remain on Video Calls',
    scamLine: 'Keep your camera open and stay seated in front of the screen until cleared.',
    whyFake: 'Digital arrest is not a real legal process; continuous webcam monitoring is pure intimidation.',
    calmAction: 'Close the video app immediately and speak with someone you trust in person.',
    severity: 'high',
  },
  {
    id: 'warn-family',
    title: 'Threats Against Family Members',
    scamLine: 'If you tell your spouse, parents, or lawyer, we will implicate them in the case.',
    whyFake: 'Scammers forbid family contact only because another calm voice quickly exposes the fraud.',
    calmAction: 'Tell a trusted family member or friend right away before taking any action.',
    severity: 'high',
  },
  {
    id: 'warn-docs',
    title: 'Fake Identity Cards and Legal Documents',
    scamLine: 'Look at the stamped PDF summons and ID card I just sent in this chat.',
    whyFake: 'Public logos and templates are easy to forge; messaging-app PDFs are not verified legal proof.',
    calmAction: 'Do not rely on chat screenshots or PDFs; confirm through official published channels.',
    severity: 'medium',
  },
];

export const DIGITAL_ARREST_EMERGENCY_CHECKLIST: Array<{
  id: string;
  title: string;
  detail: string;
  priority: 'Immediate' | 'Next Step';
}> = [
  {
    id: 'emerg-stop',
    title: 'Stop communicating with the suspicious caller',
    detail: 'Hang up immediately, leave any video call, and block the unknown number or messaging account.',
    priority: 'Immediate',
  },
  {
    id: 'emerg-money',
    title: 'Do not transfer money',
    detail: 'Ignore claims about refundable verification deposits, bail transfers, or temporary holding accounts.',
    priority: 'Immediate',
  },
  {
    id: 'emerg-otp',
    title: 'Do not share OTPs or passwords',
    detail: 'Never disclose one-time codes, banking PINs, card numbers, or remote screen-sharing permissions.',
    priority: 'Immediate',
  },
  {
    id: 'emerg-evidence',
    title: 'Preserve screenshots and transaction evidence',
    detail: 'Save caller phone numbers, chat messages, fake PDF notices, email headers, and payment reference IDs.',
    priority: 'Next Step',
  },
  {
    id: 'emerg-bank',
    title: 'Contact your bank if money or financial information was compromised',
    detail: 'Use the official number on the back of your card or banking app to freeze cards, reset passwords, and flag fraudulent transfers quickly.',
    priority: 'Immediate',
  },
  {
    id: 'emerg-report',
    title: 'Report the incident through official cybercrime reporting channels',
    detail: 'File an official report using your national cybercrime portal or helpline (such as 1930 / cybercrime.gov.in in India, IC3/FTC in the US, Action Fraud in the UK, or Europol resources in the EU).',
    priority: 'Next Step',
  },
];

export const DIGITAL_ARREST_QUIZ: QuizQuestion[] = [
  {
    id: 'daq-1',
    category: 'digital_arrest',
    difficulty: 'Beginner',
    question: 'A caller claiming to be from a national police cyber unit orders you to stay on a video call until your case is cleared. What is legally true?',
    options: [
      'Digital arrest over video call is a mandatory step in urgent cases.',
      'Legitimate authorities do not arrest citizens or hold interrogations via consumer video calls.',
      'You must obey as long as the caller displays an identity card on camera.',
      'Only seniors can opt out of a digital arrest video call.',
    ],
    correctIndex: 1,
    explanation: 'There is no legal concept called digital arrest. Law enforcement never arrests citizens or conducts webcam detentions over phone or messaging apps.',
  },
  {
    id: 'daq-2',
    category: 'digital_arrest',
    difficulty: 'Beginner',
    question: 'An unknown caller says your identity is linked to a suspicious financial transaction and asks you to cooperate immediately. What is the safest first step?',
    options: [
      'Share your ID number quickly to prove you are innocent.',
      'Stay on the call for 30 minutes to gather every allegation.',
      'Disconnect the call and verify the claim independently using official channels.',
      'Move a small deposit aside just in case the officer requests proof.',
    ],
    correctIndex: 2,
    explanation: 'Hanging up and checking through independently verified official contacts stops fear-based coercion before scammers can collect details or money.',
  },
  {
    id: 'daq-3',
    category: 'digital_arrest',
    difficulty: 'Intermediate',
    question: 'Why do digital arrest scammers warn victims not to tell family members, friends, or a lawyer?',
    options: [
      'Because privacy laws ban telling family about bank errors.',
      'To isolate victims emotionally so no calm outside voice exposes the scam.',
      'So the case settles faster over the phone.',
      'Because video calls drop if another person enters the room.',
    ],
    correctIndex: 1,
    explanation: 'Isolation is a deliberate manipulation tactic. Sharing the situation with a trusted friend or family member almost always breaks the illusion quickly.',
  },
  {
    id: 'daq-4',
    category: 'digital_arrest',
    difficulty: 'Intermediate',
    question: 'A caller sends a stamped PDF arrest warrant through a messaging app and offers to pause the case if you send a refundable verification transfer. What does that indicate?',
    options: [
      'A routine court deposit that will bounce back within an hour.',
      'A strong sign of an active extortion scam using forged documents.',
      'Standard customs procedure for missing parcels.',
      'A harmless reminder that requires only half the requested amount.',
    ],
    correctIndex: 1,
    explanation: 'Real agencies never accept temporary verification transfers to stop an arrest. Stamped PDFs sent over chat apps are easily fabricated.',
  },
  {
    id: 'daq-5',
    category: 'digital_arrest',
    difficulty: 'Intermediate',
    question: 'An automated message claims to represent TRAI or Customs and warns that your phone number will be disconnected unless you press 1 to speak with an investigator. What should you do?',
    options: [
      'Press 1 and follow every transfer prompt.',
      'Read back your banking OTP so the operator confirms you own the SIM.',
      'Ignore and end the call, and check directly with your official telecom carrier if unsure.',
      'Share photos of your passport to prevent suspension.',
    ],
    correctIndex: 2,
    explanation: 'Automated press-1 warnings threatening sudden disconnection or seized parcels are classic entry points used to pass victims to fake officials.',
  },
  {
    id: 'daq-6',
    category: 'digital_arrest',
    difficulty: 'Advanced',
    question: 'Suppose someone realized they already transferred money or shared an OTP during a fake official call. Which sequence is most effective?',
    options: [
      'Keep calling the scammer back to politely request a refund.',
      'Delete all chat history immediately so no one sees the embarrassment.',
      'Stop contact, save all screenshots and transaction IDs, notify your bank immediately, and file an official cybercrime report.',
      'Wait two weeks to see whether the deposit automatically returns.',
    ],
    correctIndex: 2,
    explanation: 'Acting quickly with saved evidence gives your bank and official cybercrime teams the best chance to freeze compromised accounts and trace fraudulent transfers.',
  },
];

export const MALICIOUS_APP_CASES: MaliciousAppCase[] = [
  {
    id: 'app-torch-pro',
    appName: 'SuperBright Torch HD',
    category: 'Utility',
    source: 'Direct APK download from chat link',
    packageName: 'com.bright.torch.helper.free',
    developerClaim: 'Simple flashlight with SOS strobe mode',
    installCount: 'Unlisted on official store',
    ratingNote: 'No verified developer history',
    verdict: 'malicious',
    summary:
      'A flashlight only needs camera flash access. Requesting SMS reading, accessibility control, and contact exports exposes banking OTPs and enables hidden remote taps.',
    permissions: [
      {
        name: 'Camera / Flashlight',
        technicalKey: 'CAMERA',
        risk: 'low',
        whyRequestedClaim: 'Turn on rear LED light',
        actualRisk: 'Reasonable only if no background recording occurs.',
        neededForAppType: true,
      },
      {
        name: 'Read SMS Messages',
        technicalKey: 'READ_SMS',
        risk: 'critical',
        whyRequestedClaim: 'Display flash alerts on new texts',
        actualRisk: 'Can silently steal banking OTP codes and forward them to attackers.',
        neededForAppType: false,
      },
      {
        name: 'Accessibility Service',
        technicalKey: 'BIND_ACCESSIBILITY_SERVICE',
        risk: 'critical',
        whyRequestedClaim: 'Enable shake-to-toggle shortcut',
        actualRisk: 'Can read screen content, capture passwords, and tap buttons inside banking apps.',
        neededForAppType: false,
      },
      {
        name: 'Read Contacts',
        technicalKey: 'READ_CONTACTS',
        risk: 'high',
        whyRequestedClaim: 'Quick-dial emergency SOS',
        actualRisk: 'Harvests your entire contact graph to spread phishing SMS links.',
        neededForAppType: false,
      },
    ],
    warningSigns: [
      'Distributed as an external .apk file outside official app stores.',
      'Accessibility permission lets malware control your screen.',
      'Requests SMS and contact data unrelated to lighting.',
    ],
    saferAlternative: 'Use the built-in flashlight toggle inside your phone’s quick settings tray.',
  },
  {
    id: 'app-fast-cash',
    appName: 'InstantCash Minute Loan',
    category: 'Finance',
    source: 'Social media ad link (sideloaded)',
    packageName: 'org.quickrupee.cashfast26',
    developerClaim: 'Paperless micro-loans approved in 3 minutes',
    installCount: 'Mirrored across 4 clone domains',
    ratingNote: 'Fictional high-risk predatory app example',
    verdict: 'malicious',
    summary:
      'Predatory loan apps harvest your photo gallery, call logs, and contacts to threaten or blackmail borrowers with fabricated messages if payments are disputed.',
    permissions: [
      {
        name: 'Full Photo & Media Gallery',
        technicalKey: 'READ_MEDIA_IMAGES',
        risk: 'critical',
        whyRequestedClaim: 'Upload ID selfie quickly',
        actualRisk: 'Bulk-copies private photos to external servers for coercion.',
        neededForAppType: false,
      },
      {
        name: 'Call Log Access',
        technicalKey: 'READ_CALL_LOG',
        risk: 'high',
        whyRequestedClaim: 'Automated credit trust scoring',
        actualRisk: 'Identifies frequent family contacts to harass during debt extortion.',
        neededForAppType: false,
      },
      {
        name: 'Precise Background Location',
        technicalKey: 'ACCESS_BACKGROUND_LOCATION',
        risk: 'high',
        whyRequestedClaim: 'Verify city eligibility',
        actualRisk: 'Continuously tracks daily home and workplace routines.',
        neededForAppType: false,
      },
    ],
    warningSigns: [
      'Not registered with any licensed bank or regulated financial institution.',
      'Demands full gallery and contact book before showing loan terms.',
    ],
    saferAlternative: 'Borrow only through regulated banks or verified financial institutions on official stores.',
  },
  {
    id: 'app-pdf-viewer-clone',
    appName: 'DocEase Quick PDF Reader',
    category: 'Productivity',
    source: 'Third-party APK mirror site',
    packageName: 'net.docease.viewer.lite',
    developerClaim: 'Lightweight offline viewer for PDF receipts',
    installCount: '42K downloads on mirror',
    ratingNote: 'Suspicious permission creep',
    verdict: 'suspicious',
    summary:
      'While an offline PDF viewer needs basic file selection, asking to draw over other apps and install unknown packages creates severe phishing overlay risk.',
    permissions: [
      {
        name: 'Display Over Other Apps',
        technicalKey: 'SYSTEM_ALERT_WINDOW',
        risk: 'high',
        whyRequestedClaim: 'Floating reading bubble',
        actualRisk: 'Allows fake login screens to appear directly over real banking apps.',
        neededForAppType: false,
      },
      {
        name: 'Install Unknown Packages',
        technicalKey: 'REQUEST_INSTALL_PACKAGES',
        risk: 'critical',
        whyRequestedClaim: 'In-app PDF font updates',
        actualRisk: 'Can quietly prompt installation of secondary spyware payloads.',
        neededForAppType: false,
      },
      {
        name: 'Document Picker',
        technicalKey: 'OPEN_DOCUMENT',
        risk: 'low',
        whyRequestedClaim: 'Open selected PDF files',
        actualRisk: 'Standard scoped access when triggered by the user.',
        neededForAppType: true,
      },
    ],
    warningSigns: [
      'Requests permission to install additional apps.',
      'Requests screen-overlay permission unnecessary for reading documents.',
    ],
    saferAlternative: 'Use your device’s built-in document viewer or verified store-listed readers.',
  },
  {
    id: 'app-metro-guide',
    appName: 'CityLine Transit Timetable',
    category: 'Travel',
    source: 'Official App Store (Verified Publisher)',
    packageName: 'gov.cityline.transit.example',
    developerClaim: 'Live metro arrival times and fare estimator',
    installCount: '500K+ verified installs',
    ratingNote: 'Minimal least-privilege design (Contrast Case)',
    verdict: 'safe',
    summary:
      'This example illustrates healthy least-privilege app design: optional location while using the app, no SMS/contacts/accessibility access, and clear privacy notes.',
    permissions: [
      {
        name: 'Approximate Location (While Using)',
        technicalKey: 'ACCESS_COARSE_LOCATION',
        risk: 'low',
        whyRequestedClaim: 'Highlight the nearest station',
        actualRisk: 'Minimal risk when scoped strictly to foreground usage and optional.',
        neededForAppType: true,
      },
      {
        name: 'Notifications (Optional)',
        technicalKey: 'POST_NOTIFICATIONS',
        risk: 'low',
        whyRequestedClaim: 'Send delay alerts on saved lines',
        actualRisk: 'Safe convenience permission you can toggle off anytime.',
        neededForAppType: false,
      },
    ],
    warningSigns: [],
    saferAlternative: 'Keep automatic store security scans enabled and review app permissions every few months.',
  },
];

export const MALICIOUS_APP_TYPES: MaliciousAppTypeInfo[] = [
  {
    id: 'type-spyware',
    title: 'Spyware',
    tagline: 'Silent data collection',
    summary:
      'Runs quietly in the background to gather messages, call logs, photos, location history, or microphone recordings and send them to remote servers without clear consent.',
    commonDisguise: 'Battery savers, cleaner tools, or unofficial messaging mods.',
    keyWarning: 'Unexplained battery drain, overheating, or sudden spikes in mobile data.',
    severity: 'high',
    iconKey: 'eye',
  },
  {
    id: 'type-ransomware',
    title: 'Ransomware',
    tagline: 'Locks your files or screen',
    summary:
      'Blocks access to your phone screen or encrypts photos and documents, then displays an urgent message demanding payment to unlock your data.',
    commonDisguise: 'Pirated games, fake video players, or bogus system update popups.',
    keyWarning: 'Demands to pay money or gift cards to restore normal device access.',
    severity: 'critical',
    iconKey: 'lock',
  },
  {
    id: 'type-banking-trojan',
    title: 'Banking Trojans',
    tagline: 'Targets OTPs & bank logins',
    summary:
      'Poses as an everyday utility until you open a banking or payment app. It can read incoming SMS OTPs, abuse Accessibility Services, and place fake login screens over real apps.',
    commonDisguise: 'Fake courier tracking apps, tax notices, or PDF viewers.',
    keyWarning: 'Requests both SMS access and Accessibility Services right after install.',
    severity: 'critical',
    iconKey: 'landmark',
  },
  {
    id: 'type-adware',
    title: 'Adware',
    tagline: 'Floods your screen with popups',
    summary:
      'Displays aggressive full-screen ads even outside the app, opens browser redirects unexpectedly, and sometimes hides its home-screen icon so it is harder to uninstall.',
    commonDisguise: 'Free wallpaper packs, selfie filters, or barcode scanners.',
    keyWarning: 'Ads suddenly appear on your lock screen or over unrelated apps.',
    severity: 'medium',
    iconKey: 'megaphone',
  },
  {
    id: 'type-fake-apps',
    title: 'Fake Applications',
    tagline: 'Clones of trusted brands',
    summary:
      'Imitates popular banks, wallets, shopping apps, or government services with lookalike icons and misspelled names to steal logins, card details, or registration fees.',
    commonDisguise: 'Slight spelling changes, copied logos, and unknown developer names.',
    keyWarning: 'Developer name or package ID does not match the official organization.',
    severity: 'high',
    iconKey: 'copy',
  },
  {
    id: 'type-stalkerware',
    title: 'Stalkerware',
    tagline: 'Covert personal tracking',
    summary:
      'Software designed to monitor another person’s location, chats, or calls secretly — typically installed with physical access to an unlocked phone.',
    commonDisguise: 'Hidden “device backup” or “system helper” entries.',
    keyWarning: 'Unfamiliar device-admin apps or someone knowing private real-time details.',
    severity: 'high',
    iconKey: 'radar',
  },
  {
    id: 'type-suspicious-apk',
    title: 'Suspicious APK Files',
    tagline: 'Unverified direct installs',
    summary:
      'Android installation packages sent over chat apps, SMS links, or mirror sites bypass official store security scans and often carry banking trojans or spyware inside.',
    commonDisguise: 'Wedding invitations, traffic fines, KYC update files, or free movie apps.',
    keyWarning: 'Any message telling you to enable “Install unknown apps” to view a document.',
    severity: 'critical',
    iconKey: 'package',
  },
];

export const APP_BEHAVIOR_STEPS: AppBehaviorStep[] = [
  {
    id: 'beh-steal-info',
    step: 1,
    title: 'Steal Personal Information',
    shortLabel: 'Steal Data',
    summary:
      'Malicious apps collect device IDs, saved photos, downloaded documents, email addresses, and account details silently after gaining broad storage permissions.',
    exampleScenario:
      'A fictional coupon app asks for full file access claiming to save receipts, then uploads copies of ID photos in the background.',
    whatIsAtRisk: 'Identity documents, private photos, and personal profile data.',
    howToBlock: 'Use scoped photo pickers and deny broad “all files” access to simple apps.',
    dataFlowLabel: 'Storage Granted → Background Copy → External Upload',
    iconKey: 'file',
  },
  {
    id: 'beh-read-sms',
    step: 2,
    title: 'Read SMS Messages',
    shortLabel: 'Read SMS',
    summary:
      'Once granted SMS permission, harmful apps scan incoming text messages for six-digit one-time passwords (OTPs) and transaction alerts.',
    exampleScenario:
      'A fictional flashlight app requests SMS permission for “flash alerts,” then silently forwards incoming banking OTP texts.',
    whatIsAtRisk: 'Two-factor verification codes, banking OTPs, and private messages.',
    howToBlock: 'Never grant SMS access to utilities, games, calculators, or flashlight apps.',
    dataFlowLabel: 'Incoming OTP → Silent SMS Read → Account Takeover Risk',
    iconKey: 'sms',
  },
  {
    id: 'beh-accessibility',
    step: 3,
    title: 'Misuse Accessibility Permissions',
    shortLabel: 'Accessibility',
    summary:
      'Accessibility Services are built to assist users with disabilities. Trojans abuse this powerful feature to read screen content, capture typed PINs, and press confirmation buttons automatically.',
    exampleScenario:
      'A fake parcel app insists you toggle on an Accessibility helper; once enabled, it can block its own uninstall button.',
    whatIsAtRisk: 'Full screen visibility, typed passwords, and automated unintended taps.',
    howToBlock: 'Keep Accessibility Services restricted to genuine accessibility tools you trust.',
    dataFlowLabel: 'Service Enabled → Screen Reading → Automated Input Abuse',
    iconKey: 'accessibility',
  },
  {
    id: 'beh-contacts',
    step: 4,
    title: 'Access Contacts',
    shortLabel: 'Contacts',
    summary:
      'Harvesting your address book lets scammers send convincing phishing links disguised as messages from you, or pressure family members during loan scams.',
    exampleScenario:
      'A fictional instant loan app uploads every family and coworker phone number before even showing loan terms.',
    whatIsAtRisk: 'Privacy of family, friends, and coworkers, plus spam propagation.',
    howToBlock: 'Only allow contacts access for apps whose core job is calling or messaging.',
    dataFlowLabel: 'Contacts Granted → List Export → Secondary Scam Targeting',
    iconKey: 'contacts',
  },
  {
    id: 'beh-location',
    step: 5,
    title: 'Track Location',
    shortLabel: 'Location',
    summary:
      'Always-on background location reveals where you live, work, bank, and travel throughout the day — far beyond what occasional lookup apps require.',
    exampleScenario:
      'A fictional offline wallpaper app asks for “precise location all the time” to suggest local colors.',
    whatIsAtRisk: 'Personal movement patterns, home address, and daily routines.',
    howToBlock: 'Select “While using the app” or “Approximate location” whenever possible.',
    dataFlowLabel: 'Always-On GPS → Routine Mapping → Privacy Exposure',
    iconKey: 'location',
  },
  {
    id: 'beh-overlay',
    step: 6,
    title: 'Display Fraudulent Overlays',
    shortLabel: 'Fake Overlays',
    summary:
      'Using “Display over other apps,” banking trojans detect when you open a legitimate bank app and instantly draw an identical fake login screen on top of it.',
    exampleScenario:
      'You tap your real banking app, but a visually cloned popup asks you to re-enter your PIN and password.',
    whatIsAtRisk: 'Direct theft of banking usernames, passwords, and payment PINs.',
    howToBlock: 'Deny “Display over other apps” for untrusted apps and close unexpected double login prompts.',
    dataFlowLabel: 'Bank App Opened → Fake Layer Drawn → Credentials Captured',
    iconKey: 'overlay',
  },
  {
    id: 'beh-capture',
    step: 7,
    title: 'Capture Sensitive Information',
    shortLabel: 'Key / Screen Capture',
    summary:
      'Combining notification reading, screen recording, or keystroke logging lets malicious apps piece together passwords, card numbers, and private chats.',
    exampleScenario:
      'A fictional screen-recorder tool stays active after installation and reads password fields displayed inside notification banners.',
    whatIsAtRisk: 'Cards, banking passwords, private chats, and sensitive work files.',
    howToBlock: 'Turn off notification previews on lock screens and revoke Notification Access from unknown apps.',
    dataFlowLabel: 'Typed Input / Alert → Hidden Capture → External Exfiltration',
    iconKey: 'capture',
  },
];

export const APP_ANALYSER_CATEGORIES: Array<{
  key: AppCategoryKey;
  label: string;
  description: string;
}> = [
  { key: 'calculator', label: 'Calculator', description: 'Basic math and unit conversions' },
  { key: 'flashlight', label: 'Flashlight', description: 'Turns on the rear LED torch' },
  { key: 'navigation', label: 'Navigation', description: 'Maps and live turn-by-turn directions' },
  { key: 'messaging', label: 'Messaging', description: 'Chats, contacts, and optional calls' },
  { key: 'photo_editor', label: 'Photo Editor', description: 'Crops, filters, and saves chosen images' },
  { key: 'banking', label: 'Banking App', description: 'Official account checks and QR payments' },
];

export const APP_ANALYSER_PRESETS: Array<{
  id: string;
  label: string;
  category: AppCategoryKey;
  permissions: AppPermissionKey[];
  note: string;
}> = [
  {
    id: 'preset-calc-contacts',
    label: 'Calculator + Contacts',
    category: 'calculator',
    permissions: ['contacts'],
    note: 'Classic unnecessary permission request.',
  },
  {
    id: 'preset-torch-sms',
    label: 'Flashlight + SMS',
    category: 'flashlight',
    permissions: ['camera', 'sms'],
    note: 'Normal flash hardware paired with high-risk OTP reading.',
  },
  {
    id: 'preset-nav-location',
    label: 'Navigation + Location',
    category: 'navigation',
    permissions: ['location', 'microphone'],
    note: 'Reasonable match for mapping and voice search.',
  },
  {
    id: 'preset-trojan',
    label: 'Suspicious Permission Pattern',
    category: 'banking',
    permissions: ['sms', 'accessibility', 'notifications'],
    note: 'High-risk screen-control and OTP-interception combination.',
  },
];

export const SAFE_INSTALL_GUIDE_ITEMS: Array<{
  id: string;
  step: number;
  title: string;
  summary: string;
  tip: string;
  iconKey: 'store' | 'badge' | 'shield' | 'star' | 'ban' | 'refresh';
}> = [
  {
    id: 'guide-store',
    step: 1,
    title: 'Download apps from trusted official app stores',
    summary:
      'Use Google Play Store, Apple App Store, or your device manufacturer’s verified store. Official stores perform automated malware screening and enforce platform permission safeguards.',
    tip: 'Open the store directly instead of tapping download buttons in ads or SMS links.',
    iconKey: 'store',
  },
  {
    id: 'guide-developer',
    step: 2,
    title: 'Verify developer identity',
    summary:
      'Always check the publisher line directly beneath the app title. Clone apps imitate famous logos and names but list unfamiliar individual developers or unrelated company names.',
    tip: 'Confirm official banking or government apps directly from their verified website.',
    iconKey: 'badge',
  },
  {
    id: 'guide-permissions',
    step: 3,
    title: 'Review permissions before allowing',
    summary:
      'Compare every permission prompt against the app’s actual job. A flashlight has no reason to read SMS messages, and a simple calculator never needs contacts or Accessibility Services.',
    tip: 'Choose “While using the app” or “Only this time” whenever offered.',
    iconKey: 'shield',
  },
  {
    id: 'guide-reviews',
    step: 4,
    title: 'Check reviews and update history',
    summary:
      'Read recent one-star and two-star reviews first — real users quickly report sudden ad floods, locked screens, or unexpected permission requests. Check whether the app receives steady updates.',
    tip: 'Be cautious of thousands of identical five-star reviews posted on the same day.',
    iconKey: 'star',
  },
  {
    id: 'guide-apk',
    step: 5,
    title: 'Avoid unknown APK downloads',
    summary:
      'Never install .apk files forwarded via messaging apps, email attachments, wedding invites, or unofficial download sites. Turn off “Install unknown apps” for browsers and chat apps.',
    tip: 'No PDF receipt, e-challan, or parcel alert ever requires installing an app.',
    iconKey: 'ban',
  },
  {
    id: 'guide-updates',
    step: 6,
    title: 'Keep Android and security updates current',
    summary:
      'Monthly operating system security patches close vulnerabilities that spyware and trojans use to bypass protections. Enable automatic store updates and built-in Play Protect scanning.',
    tip: 'Restart your phone after updates finish so every patch takes full effect.',
    iconKey: 'refresh',
  },
];

export const MOBILE_SECURITY_CHECKLIST: MobileChecklistItem[] = [
  {
    id: 'mob-store-only',
    title: 'Keep “Install unknown apps” disabled for browsers and chat apps',
    detail: 'Stops accidental one-tap sideloading of risky APK files sent through messages.',
    area: 'Store Safety',
  },
  {
    id: 'mob-play-protect',
    title: 'Verify built-in app security scanning is turned on',
    detail: 'Keep Google Play Protect (or your platform’s equivalent) active to flag known harmful apps.',
    area: 'Store Safety',
  },
  {
    id: 'mob-dev-check',
    title: 'Check developer names and recent low-rating reviews before installing',
    detail: 'Spots copycat banking, utility, and payment clones early.',
    area: 'Store Safety',
  },
  {
    id: 'mob-accessibility-audit',
    title: 'Audit Accessibility Services and Device Admin apps',
    detail: 'Make sure only trusted system or accessibility tools have screen-control power.',
    area: 'Permissions',
  },
  {
    id: 'mob-sms-location',
    title: 'Revoke unnecessary SMS, Contacts, and background Location access',
    detail: 'Switch apps to “While using the app” or remove access entirely for unused utilities.',
    area: 'Permissions',
  },
  {
    id: 'mob-unused-apps',
    title: 'Uninstall old apps you no longer use',
    detail: 'Fewer installed apps mean fewer background permissions and unpatched risks.',
    area: 'Permissions',
  },
  {
    id: 'mob-os-updates',
    title: 'Install Android / iOS and app security updates promptly',
    detail: 'Patches known exploits that malicious software relies upon.',
    area: 'Updates',
  },
  {
    id: 'mob-screen-lock',
    title: 'Use a strong screen lock and hide OTP previews on the lock screen',
    detail: 'Prevents shoulder-surfing and stops notification leaks if your phone is misplaced.',
    area: 'Account Defense',
  },
];

export const FAKE_APP_GAME_ROUNDS: FakeAppRound[] = [
  {
    id: 'round-weather',
    category: 'Weather',
    prompt: 'Two fictional weather apps appear in your search results. Select the listing that looks suspicious.',
    listings: [
      {
        id: 'w-safe',
        appName: 'ClearSky Weather & Radar',
        developer: 'ClearSky Labs Inc. (Verified)',
        packageName: 'com.clearskylabs.weather',
        source: 'Official App Store',
        installs: '10M+ installs',
        rating: '4.6 / 5 · 128K reviews',
        lastUpdated: 'Updated 2 weeks ago',
        permissionsSummary: ['Approximate location (while using)', 'Optional notifications'],
        reviewSnippet: 'Clean hourly forecast, no popups, works even if I type my city manually.',
        isSuspicious: false,
        redFlags: [],
      },
      {
        id: 'w-fake',
        appName: 'ClearSky Weather Pro 2026 HD',
        developer: 'sky-utils-free88',
        packageName: 'net.freeweather.alert.boost',
        source: 'Direct APK mirror link',
        installs: '12K downloads (unverified)',
        rating: '4.9 / 5 · 400 reviews posted today',
        lastUpdated: 'First uploaded yesterday',
        permissionsSummary: ['Read SMS', 'Accessibility Services', 'Read Contacts'],
        reviewSnippet: 'Awesome app!!! Very fast 5 stars!!! Must enable helper service.',
        isSuspicious: true,
        redFlags: [
          'Unverified direct APK source instead of an official store.',
          'Requests SMS, Contacts, and Accessibility Services unrelated to weather.',
          'Unnatural burst of identical five-star reviews posted the same day.',
        ],
      },
    ],
    explanation:
      'Weather forecasts only need optional approximate location or a typed city. An unverified APK requesting SMS and Accessibility access is a classic trojan lure.',
  },
  {
    id: 'round-pdf',
    category: 'PDF Reader',
    prompt: 'You need to view a receipt PDF. Which fictional app listing shows dangerous warning signs?',
    listings: [
      {
        id: 'p-fake',
        appName: 'DocFast PDF Viewer & Fix',
        developer: 'QuickToolzz Mobile',
        packageName: 'org.docfast.viewer.update',
        source: 'Sent inside a chat group as an APK',
        installs: 'No public store history',
        rating: 'No verified ratings',
        lastUpdated: 'Unknown build date',
        permissionsSummary: ['Install unknown packages', 'Display over other apps', 'Storage (all files)'],
        reviewSnippet: 'Downloaded from message link; asked to install a second update plugin.',
        isSuspicious: true,
        redFlags: [
          'Distributed inside a chat group as a standalone APK file.',
          'Requests permission to install additional unknown packages.',
          'Requests Display Over Other Apps — commonly abused for fake banking overlays.',
        ],
      },
      {
        id: 'p-safe',
        appName: 'PageRead Document Viewer',
        developer: 'Northbridge Software (Verified)',
        packageName: 'com.northbridge.pageread',
        source: 'Official App Store',
        installs: '5M+ installs',
        rating: '4.4 / 5 · 64K reviews',
        lastUpdated: 'Updated 1 month ago',
        permissionsSummary: ['Selected document picker only'],
        reviewSnippet: 'Opens receipts reliably offline with minimal permissions.',
        isSuspicious: false,
        redFlags: [],
      },
    ],
    explanation:
      'A safe PDF reader only needs the file you pick to open. Any document viewer that arrives in a chat group asking to install extra packages or draw over other apps should be avoided.',
  },
  {
    id: 'round-bank',
    category: 'Banking Helper',
    prompt: 'You want to check your bank balance. Which fictional app listing is a suspicious clone?',
    listings: [
      {
        id: 'b-safe',
        appName: 'Meridian Bank Mobile',
        developer: 'Meridian National Bank Ltd. (Verified)',
        packageName: 'com.meridianbank.mobile',
        source: 'Official App Store (linked from bank site)',
        installs: '25M+ installs',
        rating: '4.3 / 5 · 310K reviews',
        lastUpdated: 'Updated 9 days ago',
        permissionsSummary: ['Optional camera (QR scan)', 'Optional notifications'],
        reviewSnippet: 'Official app matches the link listed on the back of my debit card.',
        isSuspicious: false,
        redFlags: [],
      },
      {
        id: 'b-fake',
        appName: 'Meridain Bank KYC Fast Update',
        developer: 'SecureKYC HelpDesk',
        packageName: 'com.kyc.meridain.verify',
        source: 'Third-party link in SMS',
        installs: '4,200 downloads',
        rating: '4.8 / 5 · 90 reviews',
        lastUpdated: 'Updated 3 days ago',
        permissionsSummary: ['Read SMS', 'Notification Access', 'Storage'],
        reviewSnippet: 'Please enter card PIN and OTP to complete KYC fast.',
        isSuspicious: true,
        redFlags: [
          'Misspelled brand name (“Meridain” instead of “Meridian”).',
          'Arrived via an SMS link rather than the official bank site or store.',
          'Unverified developer asking for SMS and Notification Access.',
        ],
      },
    ],
    explanation:
      'Scammers rely on subtle spelling mistakes like “Meridain” and urgent KYC wording. Always install banking apps exclusively through the official store link published on your bank’s website.',
  },
  {
    id: 'round-cleaner',
    category: 'Phone Utility',
    prompt: 'Your phone feels slightly slow. Which fictional utility listing raises red flags?',
    listings: [
      {
        id: 'c-fake',
        appName: 'UltraTurbo RAM Booster X',
        developer: 'SpeedUp Apps Studio',
        packageName: 'com.turbo.boost.clean24',
        source: 'Pop-up web ad (“3 viruses found!”)',
        installs: 'Unknown mirror count',
        rating: '5.0 / 5 · 18 reviews',
        lastUpdated: 'Uploaded 6 days ago',
        permissionsSummary: ['Display over other apps', 'Accessibility Services', 'Usage Access'],
        reviewSnippet: 'Popups started showing up on my lock screen after installing.',
        isSuspicious: true,
        redFlags: [
          'Promoted through a scare-tactic web popup claiming viruses were found.',
          'Requests Accessibility and overlay access unrelated to cleaning cache.',
          'User review mentions lock-screen adware popups.',
        ],
      },
      {
        id: 'c-safe',
        appName: 'Built-In Device Care (System)',
        developer: 'Phone Manufacturer (Pre-installed)',
        packageName: 'com.android.settings.storage',
        source: 'System Settings',
        installs: 'Pre-installed on device',
        rating: 'Official OS Tool',
        lastUpdated: 'Maintained with OS security updates',
        permissionsSummary: ['System storage inspection only'],
        reviewSnippet: 'Safely clears cached files and checks app battery usage without ads.',
        isSuspicious: false,
        redFlags: [],
      },
    ],
    explanation:
      'Web ads claiming your phone has viruses are scams used to push adware and spyware. Always use your phone’s built-in storage and device care settings instead.',
  },
];

export const MALICIOUS_APP_REMEDIATION_STEPS: Array<{
  id: string;
  step: number;
  title: string;
  priority: 'Immediate' | 'Recovery' | 'Follow-Up';
  summary: string;
  actions: string[];
}> = [
  {
    id: 'rem-disconnect',
    step: 1,
    title: 'Disconnect from suspicious activity',
    priority: 'Immediate',
    summary:
      'Turning off internet access stops a harmful app from sending stolen data, receiving remote commands, or displaying active overlays while you review your phone.',
    actions: [
      'Switch on Airplane Mode (turn off Wi-Fi and mobile data) immediately.',
      'Close any unexpected popups or remote-support apps right away.',
      'Do not enter banking PINs or passwords on the affected device while connected.',
    ],
  },
  {
    id: 'rem-permissions',
    step: 2,
    title: 'Review and revoke risky permissions',
    priority: 'Immediate',
    summary:
      'Malicious apps sometimes hide uninstall buttons using Accessibility Services or Device Admin access. Revoke those privileges first so removal is safe and simple.',
    actions: [
      'Open Settings → Accessibility and disable any unfamiliar helper services.',
      'Check Settings → Security → Device Admin Apps and deactivate unknown apps.',
      'Review SMS, Notification Access, and Display Over Other Apps permissions.',
    ],
  },
  {
    id: 'rem-uninstall',
    step: 3,
    title: 'Remove suspicious apps when safe',
    priority: 'Recovery',
    summary:
      'Uninstall unfamiliar or recently sideloaded apps while still offline. If an app resists removal, restart your phone into Safe Mode so third-party apps stay paused.',
    actions: [
      'Delete any app installed right before popups, overheating, or odd alerts started.',
      'Clear your browser downloads folder and delete any leftover .apk installer files.',
      'Run your phone’s built-in Play Protect / security scan once back online.',
    ],
  },
  {
    id: 'rem-passwords',
    step: 4,
    title: 'Change compromised passwords from a trusted device',
    priority: 'Recovery',
    summary:
      'Do not change sensitive passwords on a phone that may still be compromised. Use a separate trusted computer or family member’s clean device instead.',
    actions: [
      'Update passwords for your primary email, banking, and payment apps first.',
      'Sign out of active sessions in your account security settings.',
      'Turn on multi-factor authentication (prefer authenticator apps where supported).',
    ],
  },
  {
    id: 'rem-bank-report',
    step: 5,
    title: 'Contact your bank and report if money or data was exposed',
    priority: 'Follow-Up',
    summary:
      'Fast reporting limits unauthorized transfers and helps official cybercrime units track campaigns distributing fake apps.',
    actions: [
      'Call your bank using the official number on the back of your card to check recent activity and freeze cards if needed.',
      'Save screenshots of the suspicious app name, SMS link, and any transaction reference IDs.',
      'File a report with your official national cybercrime helpline or reporting portal.',
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'phishing',
    difficulty: 'Beginner',
    question: 'A text says your bank account will be locked in 1 hour and gives a shortened link. What is the safest first step?',
    options: [
      'Open the link in incognito mode to check quickly',
      'Ignore the link and check directly inside your official bank app',
      'Reply to the SMS asking if it is legitimate',
      'Forward the SMS to friends to test the link',
    ],
    correctIndex: 1,
    explanation: 'Never interact with unexpected urgency links. Always verify independently using official apps or manually typed addresses.',
  },
  {
    id: 'q2',
    category: 'phishing',
    difficulty: 'Intermediate',
    question: 'In `https://bank.example.com@secure-login.click/auth`, which website will actually open?',
    options: [
      'bank.example.com',
      'Both websites simultaneously',
      'secure-login.click',
      'An encrypted government relay',
    ],
    correctIndex: 2,
    explanation: 'In URL syntax, everything before `@` is treated as optional user info, so the browser connects to `secure-login.click`.',
  },
  {
    id: 'q3',
    category: 'phishing',
    difficulty: 'Beginner',
    question: 'Which detail is the strongest clue that an email greeting is part of a mass phishing campaign?',
    options: [
      'It arrives during business hours',
      'It contains a mismatched sender domain and urgent threat',
      'It mentions the name of a major bank',
      'It uses clean blue formatting',
    ],
    correctIndex: 1,
    explanation: 'Scammers easily copy logos and brand colors, but sender domain mismatches paired with urgency reveal impersonation.',
  },
  {
    id: 'q4',
    category: 'phishing',
    difficulty: 'Advanced',
    question: 'What is a punycode/lookalike domain attack (e.g., `xn--...`) designed to achieve?',
    options: [
      'Speed up SSL certificate renewal',
      'Display visually similar characters from another alphabet to spoof a trusted brand',
      'Encrypt your email attachments automatically',
      'Block spam filters from checking links',
    ],
    correctIndex: 1,
    explanation: 'Homoglyph characters trick the eye into trusting a forged web address that resolves to an attacker-controlled server.',
  },
  {
    id: 'q5',
    category: 'digital_arrest',
    difficulty: 'Beginner',
    question: 'Is “digital arrest” via video call a recognized legal procedure used by legitimate police?',
    options: [
      'Yes, for minor parcel offenses',
      'Yes, if the officer wears a uniform on camera',
      'No, legitimate law enforcement never conducts arrests over video calls',
      'Only if they send a PDF warrant first',
    ],
    correctIndex: 2,
    explanation: 'There is no legal concept of “digital arrest” over video calls. Uniforms, studio backdrops, and PDF warrants are easily forged.',
  },
  {
    id: 'q6',
    category: 'digital_arrest',
    difficulty: 'Beginner',
    question: 'A caller insists you must NOT hang up or tell your family during an “investigation.” What tactic is this?',
    options: [
      'Standard court confidentiality',
      'Isolation and psychological coercion',
      'Two-factor voice verification',
      'Routine customs processing',
    ],
    correctIndex: 1,
    explanation: 'Keeping victims isolated prevents friends or family from spotting obvious scam signs and helping them disconnect.',
  },
  {
    id: 'q7',
    category: 'digital_arrest',
    difficulty: 'Intermediate',
    question: 'During a suspected digital arrest call, the caller asks for a “temporary refundable security deposit” to clear your account. What should you do?',
    options: [
      'Send a small test amount first',
      'Transfer to the account and keep the receipt for reimbursement',
      'Disconnect immediately, block the number, and report to the official cybercrime helpline',
      'Share your banking password so they can verify it themselves',
    ],
    correctIndex: 2,
    explanation: 'Genuine agencies never request fund transfers to clear criminal suspicion. Disconnect immediately and report.',
  },
  {
    id: 'q8',
    category: 'digital_arrest',
    difficulty: 'Advanced',
    question: 'Which action helps protect you after mistakenly joining a scammer’s coercive video call?',
    options: [
      'Keep your camera on until they hang up',
      'End the call, contact a trusted person, preserve call screenshots, and never send money',
      'Install the screen-sharing app they recommend',
      'Pay half of the claimed penalty to buy time',
    ],
    correctIndex: 1,
    explanation: 'Preserving call numbers/screenshots helps official reporting while stopping financial loss immediately.',
  },
  {
    id: 'q9',
    category: 'malicious_apps',
    difficulty: 'Beginner',
    question: 'Someone sends `Wedding_Invite.apk` on a messaging app. Why is it dangerous?',
    options: [
      'APK files take up too much photo storage',
      'APK files are executable Android app installers, not image invitations',
      'APK files only work on desktop computers',
      'They automatically lower screen brightness',
    ],
    correctIndex: 1,
    explanation: 'Scammers disguise spyware installers as PDFs, wedding invites, or bonus sheets using the `.apk` extension.',
  },
  {
    id: 'q10',
    category: 'malicious_apps',
    difficulty: 'Intermediate',
    question: 'Which permission is most commonly abused by banking trojans to read your screen and tap buttons?',
    options: [
      'Vibrate device',
      'Accessibility Service (`BIND_ACCESSIBILITY_SERVICE`)',
      'Access coarse location',
      'Play notification chime',
    ],
    correctIndex: 1,
    explanation: 'Accessibility services grant deep visibility and touch control across other apps, so never grant it to untrusted utilities.',
  },
  {
    id: 'q11',
    category: 'malicious_apps',
    difficulty: 'Intermediate',
    question: 'Why should a simple flashlight or calculator app NOT request `READ_SMS` permission?',
    options: [
      'SMS permissions slow down LED flashes',
      'It could silently capture banking OTPs and private verification codes',
      'It removes all saved contacts',
      'It turns off mobile data permanently',
    ],
    correctIndex: 1,
    explanation: 'SMS access has no connection to flashlight functionality and allows interception of one-time banking passwords.',
  },
  {
    id: 'q12',
    category: 'malicious_apps',
    difficulty: 'Advanced',
    question: 'If you realize you accidentally installed a suspicious APK and granted permissions, what is the best sequence?',
    options: [
      'Ignore it if the screen looks normal',
      'Turn off Wi-Fi/mobile data, remove the app, run a trusted device security scan, and monitor banking accounts',
      'Send the APK to friends to see if it crashes their phone',
      'Keep it installed but mute its notifications',
    ],
    correctIndex: 1,
    explanation: 'Disconnecting network access immediately stops data theft or remote commands while you uninstall and secure accounts.',
  },
  // Phishing Awareness (additional 6 -> 10 total)
  {
    id: 'q13',
    category: 'phishing',
    difficulty: 'Beginner',
    question: 'What is “smishing”?',
    options: [
      'A phone battery optimization mode',
      'Phishing attacks delivered through SMS or text messages',
      'Encrypting photos on a mobile SD card',
      'Blocking spam calls in carrier settings',
    ],
    correctIndex: 1,
    explanation: 'Smishing combines SMS and phishing — attackers send urgent texts with deceptive links or callback numbers.',
  },
  {
    id: 'q14',
    category: 'phishing',
    difficulty: 'Beginner',
    question: 'A message claims you won a lottery you never entered and asks for a small processing fee. What is the safest response?',
    options: [
      'Pay the small fee to unlock the larger prize',
      'Reply with your address to verify identity',
      'Delete and ignore it — legitimate prizes never ask winners for advance fees',
      'Share the claim link with family members',
    ],
    correctIndex: 2,
    explanation: 'Advance-fee prize scams exploit excitement and urgency to steal money or payment card details.',
  },
  {
    id: 'q15',
    category: 'phishing',
    difficulty: 'Intermediate',
    question: 'You notice a QR code sticker loosely pasted over a restaurant payment stand. What is the safest action?',
    options: [
      'Scan it anyway and enter your PIN quickly',
      'Take a photo of it and pay later from home',
      'Check with the staff directly before scanning or sending money',
      'Enter a smaller test amount through the sticker',
    ],
    correctIndex: 2,
    explanation: 'Quishing (QR phishing) swaps legitimate payment or menu codes with tampered stickers that divert funds or open phishing sites.',
  },
  {
    id: 'q16',
    category: 'phishing',
    difficulty: 'Intermediate',
    question: 'Which habit most reliably defeats fake login links received by email?',
    options: [
      'Looking for a padlock icon on the linked page',
      'Typing the official website address directly or using a saved bookmark',
      'Clicking the link only on a mobile browser',
      'Checking whether the email includes a company logo',
    ],
    correctIndex: 1,
    explanation: 'Phishing websites also obtain HTTPS padlocks and copy logos. Bookmarks or manually typed URLs bypass email deception entirely.',
  },
  {
    id: 'q17',
    category: 'phishing',
    difficulty: 'Advanced',
    question: 'An email titled “Updated Payroll Schedule” attaches `Payroll_2026.pdf.exe`. What is the main warning sign?',
    options: [
      'The year is included in the filename',
      'A double extension hides an executable program behind `.pdf`',
      'Payroll updates are usually sent on Fridays',
      'PDF files cannot contain schedules',
    ],
    correctIndex: 1,
    explanation: 'The last extension (`.exe`) determines what runs on your device. Double extensions try to fool readers into launching malware.',
  },
  {
    id: 'q18',
    category: 'phishing',
    difficulty: 'Advanced',
    question: 'Why is “spear phishing” harder to spot than generic mass phishing?',
    options: [
      'It only targets desktop computers',
      'It uses personalized details like your real name, employer, or recent order to sound credible',
      'It never includes links or attachments',
      'It is automatically encrypted by banks',
    ],
    correctIndex: 1,
    explanation: 'Spear phishing tailors messages using public or leaked information about you, so always verify unexpected requests via a separate channel.',
  },
  // Digital Arrest Scams (additional 6 -> 10 total)
  {
    id: 'q19',
    category: 'digital_arrest',
    difficulty: 'Beginner',
    question: 'An automated call warns your mobile number will be disconnected in 2 hours and says “Press 1 for an officer.” What should you do?',
    options: [
      'Press 1 immediately to keep your number active',
      'Hang up — telecom regulators do not issue arrest threats or route robocalls to police',
      'Share your ID number to verify ownership',
      'Call back the same unknown number',
    ],
    correctIndex: 1,
    explanation: 'Scammers start with automated TRAI/telecom disconnection lures to push fearful callers to live impersonators.',
  },
  {
    id: 'q20',
    category: 'digital_arrest',
    difficulty: 'Beginner',
    question: 'A stranger on a messaging app sends a PDF “Arrest Warrant” featuring official-looking stamps and seals. Does this prove it is genuine?',
    options: [
      'Yes, government seals cannot be copied',
      'Yes, if it displays your full name',
      'No — forged PDFs easily paste public logos and random case numbers to scare victims',
      'Yes, if it arrives before 5 PM',
    ],
    correctIndex: 2,
    explanation: 'Public logos and seals are trivial to forge in PDF documents. Real legal notices are delivered through verifiable official procedures.',
  },
  {
    id: 'q21',
    category: 'digital_arrest',
    difficulty: 'Intermediate',
    question: 'Why do digital arrest scammers transfer you between multiple people claiming to be “senior officers”?',
    options: [
      'To reduce call volume',
      'To build false institutional authority and overwhelm you into complying',
      'Because international law requires three callers',
      'To verify your phone speaker volume',
    ],
    correctIndex: 1,
    explanation: 'Role-played escalations from courier desk to “inspector” to “senior commissioner” mimic real bureaucracy purely to heighten fear.',
  },
  {
    id: 'q22',
    category: 'digital_arrest',
    difficulty: 'Intermediate',
    question: 'Someone claiming to be from customs says a seized parcel in your name contains illegal goods. What is the correct response?',
    options: [
      'Send a deposit to clear your passport record',
      'Stay on video call while they check your savings balance',
      'Hang up and verify independently with official courier tracking or a local police station',
      'Read them your bank account number to prove innocence',
    ],
    correctIndex: 2,
    explanation: 'Customs disputes are handled via written official channels, never urgent phone threats demanding bank transfers.',
  },
  {
    id: 'q23',
    category: 'digital_arrest',
    difficulty: 'Advanced',
    question: 'Caller ID displays the real phone number of a local police station or government agency. Can you trust the call?',
    options: [
      'Yes, caller ID cannot be faked',
      'No — caller ID spoofing lets scammers disguise their call behind real official numbers',
      'Yes, as long as the caller speaks formally',
      'Yes, if it is a video call',
    ],
    correctIndex: 1,
    explanation: 'Caller ID can be spoofed with VoIP tools. Always hang up and independently dial the official number from a verified website.',
  },
  {
    id: 'q24',
    category: 'digital_arrest',
    difficulty: 'Advanced',
    question: 'A family member appears terrified on a locked-room video call claiming “police said I cannot talk to anyone.” What should you do first?',
    options: [
      'Stay quiet and wait outside until the call ends',
      'Send money to help end the call quickly',
      'Calmly step in, help end the call immediately, reassure them, and contact your bank/cyber helpline if funds moved',
      'Turn off the Wi-Fi permanently and delete all evidence',
    ],
    correctIndex: 2,
    explanation: 'Breaking isolation calmly stops the extortion script right away. Preserve screenshots and numbers before reporting.',
  },
  // Malicious Applications (additional 6 -> 10 total)
  {
    id: 'q25',
    category: 'malicious_apps',
    difficulty: 'Beginner',
    question: 'Where is the safest place to install mobile banking or utility applications?',
    options: [
      'Links shared in random group chats',
      'Official platform app stores after verifying the developer name',
      'Pop-up ads promising faster downloads',
      'Email attachments sent by unknown senders',
    ],
    correctIndex: 1,
    explanation: 'Official stores perform security screening and let you verify the real developer name, history, and permissions.',
  },
  {
    id: 'q26',
    category: 'malicious_apps',
    difficulty: 'Beginner',
    question: 'Which sign on an app store listing suggests an app may be a fake clone?',
    options: [
      'Millions of consistent reviews over several years',
      'A slightly misspelled developer name, brand-new release date, and requests for unrelated permissions',
      'Clear privacy policy linking to the official brand domain',
      'Regular security bug-fix updates',
    ],
    correctIndex: 1,
    explanation: 'Clone apps mimic icons and names closely while hiding subtle developer misspellings, sparse history, and excessive permission demands.',
  },
  {
    id: 'q27',
    category: 'malicious_apps',
    difficulty: 'Intermediate',
    question: 'What is “ransomware” on a smartphone or computer?',
    options: [
      'An app that improves charging speed',
      'Malware that locks your screen or encrypts files and demands payment to restore access',
      'A built-in cloud backup service',
      'A tool for blocking pop-up ads',
    ],
    correctIndex: 1,
    explanation: 'Ransomware holds devices or files hostage. Regular offline backups and avoiding untrusted downloads are your best protection.',
  },
  {
    id: 'q28',
    category: 'malicious_apps',
    difficulty: 'Intermediate',
    question: 'Why should you keep the “Install unknown apps” setting disabled by default?',
    options: [
      'It increases screen brightness',
      'It prevents browsers and messaging apps from silently sideloading unverified malware installers',
      'It turns off Bluetooth automatically',
      'It saves contact backups to the cloud',
    ],
    correctIndex: 1,
    explanation: 'Disabling sideloading adds an extra safeguard against accidentally installing malicious APKs from links or chats.',
  },
  {
    id: 'q29',
    category: 'malicious_apps',
    difficulty: 'Advanced',
    question: 'What does a malicious “overlay attack” do on top of a banking app?',
    options: [
      'Changes your wallpaper color',
      'Places an invisible or lookalike fake login screen over the real app to capture your PIN or password',
      'Lowers notification volume during calls',
      'Updates the app automatically without Wi-Fi',
    ],
    correctIndex: 1,
    explanation: 'Apps given “Display over other apps” alongside Accessibility access can draw counterfeit input boxes straight over genuine banking apps.',
  },
  {
    id: 'q30',
    category: 'malicious_apps',
    difficulty: 'Advanced',
    question: 'An instant-loan app demands access to your entire Contacts list and Photo Gallery to “approve” a small loan. What is the main risk?',
    options: [
      'Slow photo uploads',
      'Predatory extortion — scammers misuse personal contacts and private images to harass borrowers or relatives',
      'Reduced GPS accuracy',
      'Duplicate calendar reminders',
    ],
    correctIndex: 1,
    explanation: 'Legitimate lenders evaluate eligibility using official documentation — never by scraping your personal contacts or private photos.',
  },
  // Password and Account Security (10 questions)
  {
    id: 'q31',
    category: 'password_security',
    difficulty: 'Beginner',
    question: 'Which of the following makes the strongest password or passphrase?',
    options: [
      'Maya1998',
      'Password@123',
      'four-random-river-lamp-49!',
      '1234567890',
    ],
    correctIndex: 2,
    explanation: 'Long, unpredictable passphrases combining unrelated words beat short predictable passwords with common substitutions.',
  },
  {
    id: 'q32',
    category: 'password_security',
    difficulty: 'Beginner',
    question: 'Why is reusing the same password across email, shopping, and banking risky?',
    options: [
      'It slows down your Wi-Fi connection',
      'If one small website suffers a data breach, attackers can try that password on all your other accounts',
      'It expires your browser bookmarks',
      'It locks your SIM card automatically',
    ],
    correctIndex: 1,
    explanation: 'Credential stuffing automates testing leaked email/password pairs against high-value banking and email sites.',
  },
  {
    id: 'q33',
    category: 'password_security',
    difficulty: 'Beginner',
    question: 'What does Multi-Factor Authentication (MFA / 2FA) add to your login?',
    options: [
      'A brighter login button',
      'A second verification step (such as an authenticator code or passkey) beyond your password',
      'Automatic sharing of passwords with contacts',
      'Longer usernames',
    ],
    correctIndex: 1,
    explanation: 'Even if someone steals your password, MFA stops them from entering your account without your second factor.',
  },
  {
    id: 'q34',
    category: 'password_security',
    difficulty: 'Intermediate',
    question: 'Which second-factor method generally offers stronger protection against phishing and SIM-swapping?',
    options: [
      'Reusing your birthday as a PIN',
      'A hardware security key, passkey, or authenticator app code instead of SMS alone',
      'Saving codes inside a public social bio',
      'Sending yourself an email with the code',
    ],
    correctIndex: 1,
    explanation: 'Passkeys and authenticator apps are tied to your device or domain and cannot be intercepted through carrier SIM-swap attacks.',
  },
  {
    id: 'q35',
    category: 'password_security',
    difficulty: 'Intermediate',
    question: 'What is the safest way to manage dozens of unique, complex passwords?',
    options: [
      'Writing them on sticky notes attached to your monitor',
      'Adding “1”, “2”, “3” to the same base password',
      'Using a reputable password manager protected by a strong unique master passphrase and MFA',
      'Texting them to yourself in a group chat',
    ],
    correctIndex: 2,
    explanation: 'Password managers store unique random passwords in encrypted vaults and autofill only on matching genuine domains.',
  },
  {
    id: 'q36',
    category: 'password_security',
    difficulty: 'Intermediate',
    question: 'You receive a sudden MFA approval push on your phone even though you did NOT try to sign in. What should you do?',
    options: [
      'Approve it so the notifications stop',
      'Deny the request immediately and change your account password right away',
      'Ignore it and silence your phone',
      'Forward the push notification screenshot to a stranger',
    ],
    correctIndex: 1,
    explanation: 'Unexpected MFA prompts (“MFA fatigue” attacks) indicate someone already knows your password. Deny and reset immediately.',
  },
  {
    id: 'q37',
    category: 'password_security',
    difficulty: 'Intermediate',
    question: 'Why should security answers (like “first pet’s name”) NOT use your real easily searchable facts?',
    options: [
      'Social media posts and public records make real answers easy for attackers to guess',
      'Websites forbid real words',
      'Real answers use too much storage',
      'Security questions only work in uppercase',
    ],
    correctIndex: 0,
    explanation: 'Treat security answers like extra random passwords stored inside your password manager so public profiles cannot bypass recovery.',
  },
  {
    id: 'q38',
    category: 'password_security',
    difficulty: 'Advanced',
    question: 'What is a “SIM-swap” attack targeting account security?',
    options: [
      'Switching to airplane mode while traveling',
      'Tricking a mobile carrier into moving your phone number to an attacker’s SIM card to intercept SMS OTPs',
      'Backing up contacts to Google Drive',
      'Replacing a broken screen protector',
    ],
    correctIndex: 1,
    explanation: 'Adding a carrier account PIN and switching banking/email 2FA to authenticator apps or passkeys protects against SIM swaps.',
  },
  {
    id: 'q39',
    category: 'password_security',
    difficulty: 'Advanced',
    question: 'After learning an account password was exposed in a breach, what extra step prevents attackers who are already logged in?',
    options: [
      'Changing your profile picture',
      'Revoking/signing out all active sessions and connected third-party apps after changing the password',
      'Clearing only your wallpaper cache',
      'Turning off dark mode',
    ],
    correctIndex: 1,
    explanation: 'Active session tokens can remain valid even after a password change until you explicitly sign out all other devices.',
  },
  {
    id: 'q40',
    category: 'password_security',
    difficulty: 'Advanced',
    question: 'What makes “passkeys” safer against lookalike phishing websites than typed passwords?',
    options: [
      'They are shorter to type',
      'They cryptographically bind credentials to the exact official domain, refusing to sign in on spoofed sites',
      'They work without any device lock',
      'They email you a backup copy every day',
    ],
    correctIndex: 1,
    explanation: 'Because passkeys verify the true domain cryptographically, even a flawless visual fake login page cannot trick a passkey.',
  },
  // Online Payment Safety (10 questions)
  {
    id: 'q41',
    category: 'payment_safety',
    difficulty: 'Beginner',
    question: 'Do you ever need to enter your UPI PIN or banking password to RECEIVE money?',
    options: [
      'Yes, for every transfer above $10',
      'No — a PIN or OTP is only required when approving money leaving your account',
      'Yes, when receiving a marketplace refund',
      'Only on weekends',
    ],
    correctIndex: 1,
    explanation: 'Fraudsters trick sellers with fake “collect” requests. Receiving funds never requires scanning a payment QR or entering a PIN.',
  },
  {
    id: 'q42',
    category: 'payment_safety',
    difficulty: 'Beginner',
    question: 'Someone claiming to be a buyer on a classifieds site sends a QR code asking you to scan it to “collect your refund.” What is happening?',
    options: [
      'A standard instant deposit',
      'A scam designed to authorize an outgoing payment from your account',
      'A verified bank reward',
      'A routine delivery confirmation',
    ],
    correctIndex: 1,
    explanation: 'Always read the on-screen action label before confirming. Never scan a stranger’s QR code to receive money.',
  },
  {
    id: 'q43',
    category: 'payment_safety',
    difficulty: 'Beginner',
    question: 'Which security habit helps you spot unauthorized debit card or bank charges within seconds?',
    options: [
      'Checking statements only once a year',
      'Enabling instant SMS, email, or app push transaction alerts',
      'Sharing your card photo with family group chats',
      'Writing your CVV on the front of the card',
    ],
    correctIndex: 1,
    explanation: 'Instant alerts give you the crucial early window to freeze cards and notify your bank before larger losses occur.',
  },
  {
    id: 'q44',
    category: 'payment_safety',
    difficulty: 'Intermediate',
    question: 'Why should you avoid entering card details on shopping websites while connected to unverified public Wi-Fi?',
    options: [
      'Public Wi-Fi blocks shopping discounts',
      'Unsecured networks increase exposure to spoofed login portals or traffic interception if HTTPS fails',
      'It permanently erases card reward points',
      'Cards expire immediately after connecting',
    ],
    correctIndex: 1,
    explanation: 'Prefer mobile cellular data or a trusted private network for banking and checkout transactions.',
  },
  {
    id: 'q45',
    category: 'payment_safety',
    difficulty: 'Intermediate',
    question: 'What is the safest thing to do with the 3-digit CVV code on the back of a payment card?',
    options: [
      'Post it only on trusted buyer chats',
      'Share it if someone calls claiming to issue cashback',
      'Never share it over calls, chats, or unverified emails — treat it like a password',
      'Save it in plain text inside your email draft folder',
    ],
    correctIndex: 2,
    explanation: 'Your card number, expiry date, and CVV together enable unauthorized online purchases.',
  },
  {
    id: 'q46',
    category: 'payment_safety',
    difficulty: 'Intermediate',
    question: 'How does setting a lower daily online spending limit protect your bank card?',
    options: [
      'It prevents your phone from ringing',
      'It caps potential loss if card credentials are compromised before you freeze the card',
      'It removes transaction history automatically',
      'It forces merchants to give free shipping',
    ],
    correctIndex: 1,
    explanation: 'Many banking apps let you adjust or toggle domestic, international, and contactless limits in seconds.',
  },
  {
    id: 'q47',
    category: 'payment_safety',
    difficulty: 'Intermediate',
    question: 'A “customer support” number found at the top of an ad asks you to install a remote screen-sharing app to process a failed refund. What should you do?',
    options: [
      'Install it briefly while keeping your bank app closed',
      'Hang up immediately — real banks and merchants never process refunds via remote-access apps',
      'Give them only the first 4 digits of your OTP',
      'Switch to video mode so they can see your screen',
    ],
    correctIndex: 1,
    explanation: 'Scammers buy fake search ads listing fraudulent support numbers, then watch victims enter PINs over screen-share.',
  },
  {
    id: 'q48',
    category: 'payment_safety',
    difficulty: 'Advanced',
    question: 'Before paying a merchant through an unfamiliar online store, which check reduces fraud risk most?',
    options: [
      'Checking whether the homepage uses neon colors',
      'Searching independent reviews, verifying the exact domain spelling, and preferring payment methods with dispute/chargeback protection',
      'Paying via direct irreversible wire transfer for a bigger discount',
      'Relying only on a countdown sale timer',
    ],
    correctIndex: 1,
    explanation: 'Extreme discounts paired with irreversible transfers and fake countdown clocks are hallmarks of bogus storefronts.',
  },
  {
    id: 'q49',
    category: 'payment_safety',
    difficulty: 'Advanced',
    question: 'If money is unexpectedly debited from your bank account by fraud, what is the golden first-hour priority?',
    options: [
      'Wait 7 business days before acting',
      'Call your bank’s official fraud line to freeze the account/card and file immediately with your national cybercrime helpline (e.g., 1930 in India)',
      'Post your full card details online asking for help',
      'Delete all SMS alerts to clear your inbox',
    ],
    correctIndex: 1,
    explanation: 'Rapid reporting lets banks and cybercrime desks place holds before stolen funds are layered across multiple accounts.',
  },
  {
    id: 'q50',
    category: 'payment_safety',
    difficulty: 'Advanced',
    question: 'Why should you keep screenshots, transaction reference IDs (UTR), and merchant details after spotting fraudulent payment activity?',
    options: [
      'They help speed up bank disputes and official cybercrime investigations',
      'They automatically reverse the payment within your camera roll',
      'They lower your internet bill',
      'They prevent future SMS alerts',
    ],
    correctIndex: 0,
    explanation: 'Preserving exact timestamps, transaction IDs, and phone numbers provides essential evidence without exposing sensitive PINs.',
  },
  // General Cybersecurity Awareness (10 questions)
  {
    id: 'q51',
    category: 'general_awareness',
    difficulty: 'Beginner',
    question: 'Why is it important to install operating system and browser updates promptly?',
    options: [
      'Updates only change icon shapes',
      'Updates patch known security vulnerabilities that attackers actively exploit',
      'Updates disable your antivirus software',
      'Updates permanently clear all personal photos',
    ],
    correctIndex: 1,
    explanation: 'Keeping devices and browsers patched closes security gaps before automated attacks can abuse them.',
  },
  {
    id: 'q52',
    category: 'general_awareness',
    difficulty: 'Beginner',
    question: 'What is “social engineering” in cybersecurity?',
    options: [
      'Designing social media logos',
      'Manipulating people psychologically through fear, urgency, curiosity, or trust into breaking safe habits',
      'Updating your router password',
      'Configuring spam filters',
    ],
    correctIndex: 1,
    explanation: 'Most modern scams target human emotions rather than complex software flaws — pausing to verify defeats social engineering.',
  },
  {
    id: 'q53',
    category: 'general_awareness',
    difficulty: 'Beginner',
    question: 'You find an unlabeled USB flash drive lying in a public parking lot. What is the safest action?',
    options: [
      'Plug it into your work laptop to see who owns it',
      'Plug it into your home PC with antivirus off',
      'Do not plug it in — turn it in to building security or dispose of it safely',
      'Copy the files to a friend’s computer first',
    ],
    correctIndex: 2,
    explanation: '“Baiting” attacks leave infected USB drives in public hoping curiosity makes someone plug them in.',
  },
  {
    id: 'q54',
    category: 'general_awareness',
    difficulty: 'Intermediate',
    question: 'Why should you lock your phone or laptop screen whenever stepping away in a shared space?',
    options: [
      'To slow down email delivery',
      'To prevent unauthorized access to logged-in email, chats, banking apps, and saved files',
      'To disable screen brightness adjustments',
      'To clear your search history',
    ],
    correctIndex: 1,
    explanation: 'Even brief physical access to an unlocked device can expose recovery emails, OTP notifications, and private records.',
  },
  {
    id: 'q55',
    category: 'general_awareness',
    difficulty: 'Intermediate',
    question: 'What is the “3-2-1” backup rule for protecting important files?',
    options: [
      '3 passwords, 2 phones, 1 browser',
      '3 copies of your data, on 2 different storage types, with 1 copy kept offline or offsite',
      '3 social accounts, 2 emails, 1 PIN',
      '3 updates a year, 2 scans, 1 password',
    ],
    correctIndex: 1,
    explanation: 'An offline or offsite backup lets you recover cleanly from ransomware, theft, or sudden hardware failure.',
  },
  {
    id: 'q56',
    category: 'general_awareness',
    difficulty: 'Intermediate',
    question: 'How much personal data should you post publicly on social media profiles?',
    options: [
      'Everything including home address, travel dates, and ID photos',
      'Only what you are comfortable strangers seeing — hide sensitive details like phone numbers, birth year, and real-time travel plans',
      'Full photos of boarding passes and bank cards',
      'Photos of your office security badge',
    ],
    correctIndex: 1,
    explanation: 'Public clues like boarding passes, birthdays, and school names power targeted phishing and account-recovery attacks.',
  },
  {
    id: 'q57',
    category: 'general_awareness',
    difficulty: 'Intermediate',
    question: 'What is the FIRST thing you should change when setting up a brand-new home Wi-Fi router?',
    options: [
      'Tape the password to your front window',
      'Change the default admin login and Wi-Fi password, and enable WPA2/WPA3 encryption',
      'Disable the firewall to boost speed',
      'Turn off password protection so guests can connect easily',
    ],
    correctIndex: 1,
    explanation: 'Default router admin credentials are publicly listed online, making unconfigured routers easy targets for takeover.',
  },
  {
    id: 'q58',
    category: 'general_awareness',
    difficulty: 'Advanced',
    question: 'What is “shoulder surfing”?',
    options: [
      'Downloading files from cloud storage',
      'Watching someone’s screen or keypad in public to capture PINs, passwords, or private messages',
      'Checking weather alerts while traveling',
      'Encrypting email attachments',
    ],
    correctIndex: 1,
    explanation: 'Shielding keypads at ATMs and using privacy screen filters helps prevent opportunistic theft in crowded areas.',
  },
  {
    id: 'q59',
    category: 'general_awareness',
    difficulty: 'Advanced',
    question: 'What does “HTTPS” tell you about a website — and what does it NOT guarantee?',
    options: [
      'It guarantees the website is honest and safe to trust',
      'It encrypts traffic between your browser and that server, but phishing websites can also use HTTPS',
      'It scans downloaded files for viruses automatically',
      'It hides your identity from the site you are logging into',
    ],
    correctIndex: 1,
    explanation: 'HTTPS protects data in transit, yet scammers routinely get free TLS certificates for fake domains. Always check the domain spelling too.',
  },
  {
    id: 'q60',
    category: 'general_awareness',
    difficulty: 'Advanced',
    question: 'Why does reporting phishing attempts and scams to official portals help protect everyone?',
    options: [
      'It lowers everyone’s Wi-Fi speed',
      'It enables cybercrime teams, banks, and carriers to block malicious links, numbers, and repeat scam networks faster',
      'It deletes all copies of the scam from your phone automatically',
      'It guarantees instant financial refunds without calling your bank',
    ],
    correctIndex: 1,
    explanation: 'Shared incident reports help platforms blacklist phishing domains and warn other citizens before losses spread.',
  },
];

export const QUIZ_CATEGORY_META: Array<{
  id: QuizCategory;
  title: string;
  shortTitle: string;
  description: string;
  recommendedRoute: RouteId;
  recommendedLabel: string;
  accent: 'cyan' | 'purple' | 'blue' | 'emerald';
}> = [
  {
    id: 'phishing',
    title: 'Phishing Awareness',
    shortTitle: 'Phishing',
    description: 'Emails, SMS lures, fake links, QR quishing, and sender spoofing.',
    recommendedRoute: 'phishing',
    recommendedLabel: 'Open Phishing Lab',
    accent: 'cyan',
  },
  {
    id: 'digital_arrest',
    title: 'Digital Arrest Scams',
    shortTitle: 'Digital Arrest',
    description: 'Fake officials, forged notices, video intimidation, and calm exits.',
    recommendedRoute: 'digital-arrest',
    recommendedLabel: 'Try Call Simulation',
    accent: 'purple',
  },
  {
    id: 'malicious_apps',
    title: 'Malicious Applications',
    shortTitle: 'Malicious Apps',
    description: 'Spyware, banking trojans, APK dangers, and permission hygiene.',
    recommendedRoute: 'malicious-apps',
    recommendedLabel: 'Audit App Permissions',
    accent: 'blue',
  },
  {
    id: 'password_security',
    title: 'Password & Account Security',
    shortTitle: 'Passwords & 2FA',
    description: 'Strong passphrases, MFA, passkeys, SIM-swaps, and session safety.',
    recommendedRoute: 'learning-hub',
    recommendedLabel: 'Read Security Guides',
    accent: 'emerald',
  },
  {
    id: 'payment_safety',
    title: 'Online Payment Safety',
    shortTitle: 'Payment Safety',
    description: 'UPI PIN myths, QR scams, card limits, and rapid fraud reporting.',
    recommendedRoute: 'reporting',
    recommendedLabel: 'Review Fraud Response',
    accent: 'cyan',
  },
  {
    id: 'general_awareness',
    title: 'General Cybersecurity Awareness',
    shortTitle: 'General Safety',
    description: 'Updates, backups, public Wi-Fi, social engineering, and privacy.',
    recommendedRoute: 'learning-hub',
    recommendedLabel: 'Browse Learning Hub',
    accent: 'purple',
  },
];

export const DEMO_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'demo-1',
    name: 'Aarav N. (Demo)',
    levelTitle: 'CyberShield Guardian',
    xp: 1840,
    quizzesCompleted: 9,
    streakDays: 14,
    bestPercent: 100,
    isDemo: true,
  },
  {
    id: 'demo-2',
    name: 'Maya P. (Demo)',
    levelTitle: 'Threat Analyst',
    xp: 1290,
    quizzesCompleted: 6,
    streakDays: 8,
    bestPercent: 90,
    isDemo: true,
  },
  {
    id: 'demo-3',
    name: 'Liam K. (Demo)',
    levelTitle: 'Digital Defender',
    xp: 860,
    quizzesCompleted: 4,
    streakDays: 5,
    bestPercent: 90,
    isDemo: true,
  },
  {
    id: 'demo-4',
    name: 'Sofia R. (Demo)',
    levelTitle: 'Scam Spotter',
    xp: 520,
    quizzesCompleted: 3,
    streakDays: 4,
    bestPercent: 80,
    isDemo: true,
  },
  {
    id: 'demo-5',
    name: 'Rohan M. (Demo)',
    levelTitle: 'Aware Citizen',
    xp: 280,
    quizzesCompleted: 2,
    streakDays: 2,
    bestPercent: 70,
    isDemo: true,
  },
];

export const LEARNING_ARTICLES: LearningArticle[] = LEARNING_HUB_ARTICLES;

export const QUIZ_BADGE_IDS = [
  'cyber_beginner',
  'phishing_spotter',
  'scam_detective',
  'app_safety_expert',
  'cyber_guardian',
] as const;

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'cyber_beginner',
    title: 'Cyber Beginner',
    description: 'Completed your first Cyber Safety Quiz.',
    category: 'Quiz Milestone',
    accent: 'cyan',
  },
  {
    id: 'phishing_spotter',
    title: 'Phishing Spotter',
    description: 'Scored 70%+ in Phishing Awareness or completed a phishing lab drill.',
    category: 'Phishing',
    accent: 'blue',
  },
  {
    id: 'scam_detective',
    title: 'Scam Detective',
    description: 'Scored 70%+ in Digital Arrest Scams or completed the call simulation.',
    category: 'Digital Arrest',
    accent: 'purple',
  },
  {
    id: 'app_safety_expert',
    title: 'App Safety Expert',
    description: 'Scored 70%+ in Malicious Applications or completed 2 app audits.',
    category: 'Malicious Apps',
    accent: 'blue',
  },
  {
    id: 'cyber_guardian',
    title: 'Cyber Guardian',
    description: 'Reached 500+ XP or scored 80%+ across 3 completed quizzes.',
    category: 'Mastery',
    accent: 'emerald',
  },
  {
    id: 'inbox_sentinel',
    title: 'Inbox Sentinel',
    description: 'Completed 3 or more phishing inspection drills.',
    category: 'Phishing',
    accent: 'blue',
  },
  {
    id: 'knowledge_seeker',
    title: 'Knowledge Seeker',
    description: 'Completed 3 guides in the Cybersecurity Learning Hub.',
    category: 'Learning',
    accent: 'cyan',
  },
  {
    id: 'cyber_ace',
    title: 'Cyber Ace',
    description: 'Scored 80% or higher on a Cyber Safety Quiz.',
    category: 'Assessment',
    accent: 'emerald',
  },
];

export const AI_SAMPLE_CASES: Array<{
  id: string;
  mode: 'sms' | 'email' | 'whatsapp' | 'url';
  label: string;
  message: string;
  url: string;
}> = [
  {
    id: 'sample-kyc-sms',
    mode: 'sms',
    label: 'Bank KYC SMS',
    message:
      'URGENT: Your savings account will be blocked in 2 hours. Complete re-KYC immediately to avoid penalty fees and reply with your verification code after opening the link.',
    url: 'http://bank-kyc-verify-now.xyz/update',
  },
  {
    id: 'sample-email-invoice',
    mode: 'email',
    label: 'Fake Security Email',
    message:
      'From: security-team@payp4l-alerts.click\nSubject: Final Notice — Unusual Sign-In Detected\n\nDear Valued Customer,\nWe have temporarily limited your account. Confirm your password and debit PIN within 60 minutes to stop permanent closure.',
    url: 'http://login.secure.payp4l-alerts.click/verify',
  },
  {
    id: 'sample-whatsapp-apk',
    mode: 'whatsapp',
    label: 'WhatsApp APK Lure',
    message:
      'Hi! Sending the wedding invitation card & family photos here. Please download and install Wedding_Card_HD.apk on your phone to open it. Also share the 6-digit code if WhatsApp asks.',
    url: 'https://bit.ly/invite-apk-preview',
  },
  {
    id: 'sample-url-spoof',
    mode: 'url',
    label: 'Suspicious URL',
    message: '',
    url: 'http://verify.account.swiftp0st-customs-fee.click/pay?token=demo123',
  },
  {
    id: 'sample-benign',
    mode: 'sms',
    label: 'Legitimate Notice',
    message:
      'Hi Maya, your appointment with Dr. Lin at Northside Dental Clinic is confirmed for Thursday at 10:30 AM. Call our front desk if you need to reschedule. No payment or login is requested.',
    url: '',
  },
];

export const EMERGENCY_HELPLINES = [
  {
    region: 'India — National Cyber Crime Helpline',
    number: '1930',
    portal: 'https://cybercrime.gov.in',
    note: 'Call immediately for financial fraud within the golden first hours.',
  },
  {
    region: 'United States — FBI IC3 & FTC',
    number: 'Report Online',
    portal: 'https://reportfraud.ftc.gov',
    note: 'Document phishing, impersonation, and wire scams.',
  },
  {
    region: 'United Kingdom — Action Fraud',
    number: '0300 123 2040',
    portal: 'https://www.actionfraud.police.uk',
    note: 'National reporting center for fraud and cybercrime.',
  },
  {
    region: 'European Union — Europol Guidance',
    number: '112 (Emergency)',
    portal: 'https://www.europol.europa.eu/report-a-crime',
    note: 'Links to official national cybercrime reporting portals.',
  },
];

// Clearly marked illustrative sample analytics for preview/fallback states
export const SAMPLE_ADMIN_ANALYTICS = {
  threatDistribution: [
    { category: 'Phishing', count: 482, color: '#22D3EE' },
    { category: 'Digital Arrest', count: 314, color: '#8B5CF6' },
    { category: 'Malicious Apps', count: 229, color: '#3B82F6' },
    { category: 'Financial Fraud', count: 168, color: '#F59E0B' },
  ],
  weeklyTrend: [
    { week: 'W1', phishing: 82, arrest: 49, apps: 38 },
    { week: 'W2', phishing: 96, arrest: 61, apps: 41 },
    { week: 'W3', phishing: 112, arrest: 74, apps: 46 },
    { week: 'W4', phishing: 99, arrest: 68, apps: 52 },
    { week: 'W5', phishing: 93, arrest: 62, apps: 52 },
  ],
  moduleCompletion: [
    { module: 'Phishing Lab', completion: 86 },
    { module: 'Digital Arrest Sim', completion: 72 },
    { module: 'App Permission Lab', completion: 64 },
    { module: 'Safety Quiz', completion: 79 },
    { module: 'Learning Hub', completion: 58 },
  ],
};

export const SAMPLE_ADMIN_REPORTS: ScamReportRecord[] = [
  {
    id: 'sample-r1',
    referenceCode: 'CS-2026-PH91X2',
    reporterUid: 'sample-citizen-1',
    category: 'digital_arrest',
    severity: 'critical',
    channel: 'video_call',
    title: 'Sample: Fake customs officer video interrogation',
    description:
      'Illustrative training entry showing an impersonated officer requesting secrecy and a refundable verification deposit over a video call.',
    moneyLost: false,
    status: 'under_review',
    adminNote: 'Sample training entry — flagged for awareness bulletin.',
    createdAt: Date.now() - 86400000 * 1,
    updatedAt: Date.now() - 3600000 * 6,
  },
  {
    id: 'sample-r2',
    referenceCode: 'CS-2026-KY44M7',
    reporterUid: 'sample-citizen-2',
    category: 'phishing',
    severity: 'high',
    channel: 'sms',
    title: 'Sample: Bank KYC suspension SMS lure',
    description:
      'Illustrative training entry describing an SMS claiming an account will freeze in 2 hours unless opened on an external `.xyz` link.',
    moneyLost: false,
    status: 'submitted',
    adminNote: '',
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'sample-r3',
    referenceCode: 'CS-2026-AP73C9',
    reporterUid: 'sample-citizen-3',
    category: 'malicious_app',
    severity: 'high',
    channel: 'messaging_app',
    title: 'Sample: Fake utility APK requesting SMS access',
    description:
      'Illustrative training entry where an unknown number shared a disguised `.apk` installer requesting Accessibility and SMS permissions.',
    moneyLost: false,
    status: 'resolved',
    adminNote: 'Added to Malicious Application Awareness examples.',
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 3,
  },
];

export const SAFETY_CHECKLIST_PREVIEW = [
  {
    id: 'chk-mfa',
    label: 'Turn on multi-factor authentication on email and banking apps',
    detail: 'Stops credential-stuffing logins even if a password leaks.',
  },
  {
    id: 'chk-url',
    label: 'Inspect the real domain before tapping SMS or email links',
    detail: 'Open official bank or courier apps directly instead of urgency links.',
  },
  {
    id: 'chk-call',
    label: 'Disconnect immediately from “digital arrest” video-call threats',
    detail: 'Real police never interrogate citizens or request verification deposits online.',
  },
  {
    id: 'chk-apk',
    label: 'Block unknown `.apk` installations received via chat apps',
    detail: 'Documents never require installing an Android application package.',
  },
  {
    id: 'chk-perm',
    label: 'Audit SMS, Contacts, and Accessibility permissions monthly',
    detail: 'Remove sensitive access from utilities like flashlights or calculators.',
  },
  {
    id: 'chk-otp',
    label: 'Never share OTPs, UPI PINs, or screen access with callers',
    detail: 'Receiving money never requires entering a PIN or reading back a code.',
  },
];

export const FICTIONAL_TESTIMONIALS = [
  {
    id: 't1',
    name: 'Aarav Kulkarni',
    role: 'School Principal · Fictional Demo Persona',
    quote:
      'After walking through the phishing drills, I stopped relying on sender display names and showed our staff how to spot spoofed domains in seconds.',
    outcome: 'Recognized fake KYC SMS campaign before clicking',
  },
  {
    id: 't2',
    name: 'Elena Morales',
    role: 'Retired Nurse · Fictional Demo Persona',
    quote:
      'The digital arrest call simulation took the panic out of those threats. Practicing hanging up made the real-world warning signs unmistakable.',
    outcome: 'Shared call verification checklist with family',
  },
  {
    id: 't3',
    name: 'Daniel Okafor',
    role: 'Small Business Owner · Fictional Demo Persona',
    quote:
      'Seeing a flashlight app ask for SMS and Accessibility access made app hygiene click immediately. I now review permissions before every install.',
    outcome: 'Audited team phones and removed unused utilities',
  },
];

