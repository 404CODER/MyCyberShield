export interface GovernmentHelpline {
  number: string;
  title: string;
  scopeLabel: string;
  description: string;
  availability: string;
  cybercrimeOnly: boolean;
  sourceLabel: string;
}

export interface QuickIncidentGuide {
  id:
    | 'money_transferred'
    | 'otp_shared'
    | 'suspicious_apk'
    | 'phishing_clicked'
    | 'digital_arrest'
    | 'social_compromised';
  shortLabel: string;
  title: string;
  summary: string;
  urgency: 'critical' | 'high' | 'medium';
  financialFraudRecommended: boolean;
  steps: string[];
  avoid: string;
  relatedRoute: 'reporting' | 'digital-arrest' | 'malicious-apps' | 'phishing' | 'ai-detector';
  relatedLabel: string;
}

export interface CyberSafetyTip {
  id: string;
  topic: string;
  tip: string;
  action: string;
}

export interface OfficialResource {
  id: string;
  name: string;
  authority: string;
  url: string;
  displayUrl: string;
  description: string;
}

export const OFFICIAL_CYBERCRIME_PORTAL = 'https://cybercrime.gov.in/';

export function formatTelHref(phoneNumber: string): string {
  const digits = phoneNumber.replace(/\D/g, '');
  return `tel:${digits}`;
}

export const GOVERNMENT_HELPLINES: GovernmentHelpline[] = [
  {
    number: '1930',
    title: 'Cyber Crime Helpline',
    scopeLabel: 'Cybercrime & Financial Fraud',
    description:
      'National Cyber Crime Helpline for reporting online financial cyber fraud (UPI, card, banking, or investment scams) so rapid action can be initiated.',
    availability: 'Official India Helpline',
    cybercrimeOnly: true,
    sourceLabel: 'Official Government Service',
  },
  {
    number: '112',
    title: 'National Emergency',
    scopeLabel: 'General Emergency (ERSS)',
    description:
      'Unified Emergency Response Support System for urgent police, fire, ambulance, or immediate personal safety emergencies. Not exclusively a cybercrime helpline.',
    availability: 'Pan-India Emergency',
    cybercrimeOnly: false,
    sourceLabel: 'Official Government Service',
  },
  {
    number: '181',
    title: 'Women Helpline',
    scopeLabel: 'Women Safety & Support',
    description:
      'Support, guidance, and referral service for women facing violence, harassment, or distress. Helpful when online abuse affects safety, but not exclusively a cybercrime helpline.',
    availability: 'National Support Line',
    cybercrimeOnly: false,
    sourceLabel: 'Official Government Service',
  },
  {
    number: '1098',
    title: 'Child Helpline',
    scopeLabel: 'Child Protection & Support',
    description:
      'Emergency assistance for children in need of care and protection, including distress or abuse situations. Broader child protection service, not exclusively a cybercrime helpline.',
    availability: 'National Child Support',
    cybercrimeOnly: false,
    sourceLabel: 'Official Government Service',
  },
  {
    number: '14567',
    title: 'Senior Citizen Elderline',
    scopeLabel: 'Senior Citizen Support',
    description:
      'Information, guidance, and assistance for senior citizens across health, legal, emotional, and welfare matters. Not exclusively a cybercrime helpline.',
    availability: 'National Senior Support',
    cybercrimeOnly: false,
    sourceLabel: 'Official Government Service',
  },
];

export const QUICK_INCIDENT_GUIDES: QuickIncidentGuide[] = [
  {
    id: 'money_transferred',
    shortLabel: 'Money transferred',
    title: 'Money transferred to a scammer',
    summary: 'Act immediately to improve the chance of flagging and freezing fraudulent transfers.',
    urgency: 'critical',
    financialFraudRecommended: true,
    steps: [
      'Call 1930 (National Cyber Crime Helpline) immediately with the exact amount, date, time, and transaction reference (UTR / RRN).',
      'Contact your bank or UPI app fraud desk right away using only the official number on your card or bank website.',
      'Submit your official complaint at https://cybercrime.gov.in/ and save the acknowledgement number.',
      'Block the affected debit/credit card or temporarily disable UPI and lower transfer limits inside your official bank app.',
      'Keep SMS debit alerts, bank statements, chat threads, and recipient UPI/account details intact as evidence.',
    ],
    avoid: 'Do not pay anyone offering a "recovery fee" or call phone numbers found in search ads.',
    relatedRoute: 'reporting',
    relatedLabel: 'Open full Reporting Guide',
  },
  {
    id: 'otp_shared',
    shortLabel: 'OTP / bank details shared',
    title: 'OTP or banking details shared',
    summary: 'Treat the exposed code, card detail, or password as compromised immediately.',
    urgency: 'critical',
    financialFraudRecommended: true,
    steps: [
      'If any debit or suspicious alert appears, call 1930 immediately and alert your bank fraud desk to freeze affected accounts.',
      'Even before a debit occurs, lock or temporarily disable the exposed card, UPI ID, or online banking channel from your official bank app.',
      'Change your net-banking, email, and payment passwords from a separate, trusted device.',
      'Review recent transactions, auto-pay mandates, and active login sessions, then sign out of unfamiliar devices.',
      'Report the fraud attempt or unauthorized debit at https://cybercrime.gov.in/ and save all screenshots and call logs.',
    ],
    avoid: 'Never share another OTP with anyone claiming they need it to "cancel" or "reverse" the transaction.',
    relatedRoute: 'reporting',
    relatedLabel: 'Open Reporting & Draft Tool',
  },
  {
    id: 'suspicious_apk',
    shortLabel: 'Suspicious APK installed',
    title: 'Suspicious APK installed',
    summary: 'Cut network access quickly so the app cannot forward OTPs or control your screen.',
    urgency: 'high',
    financialFraudRecommended: false,
    steps: [
      'Turn on Airplane Mode (disable mobile data and Wi-Fi) immediately to stop remote access or background data theft.',
      'From a separate trusted phone, call 1930 and your bank if any unauthorized payment or OTP misuse occurred.',
      'Take a photo or note of the suspicious app name, icon, and the sender message before deleting anything.',
      'Open Settings → Apps, revoke Accessibility or Device Admin access if enabled, then uninstall the unknown app.',
      'Run Google Play Protect (or your device’s built-in scanner), turn off "Install unknown apps", and change banking/email passwords from a clean device.',
    ],
    avoid: 'Do not type banking PINs or passwords on the suspect phone until it has been verified clean.',
    relatedRoute: 'malicious-apps',
    relatedLabel: 'Open Malicious App Lab',
  },
  {
    id: 'phishing_clicked',
    shortLabel: 'Phishing link clicked',
    title: 'Phishing link clicked',
    summary: 'Your next step depends on whether you entered credentials or downloaded a file.',
    urgency: 'high',
    financialFraudRecommended: false,
    steps: [
      'Close the webpage immediately and check your Downloads folder to ensure no unexpected file was saved.',
      'If you entered a password, OTP, or card number, change the password on a clean device and notify your bank (call 1930 if money was lost).',
      'Copy the sender details and take a screenshot of the message for evidence without opening the link again.',
      'Block and report the sender inside your SMS, email, or messaging app.',
      'Report the phishing message or URL at https://cybercrime.gov.in/ and monitor account login alerts over the next few days.',
    ],
    avoid: 'Do not re-open the link to inspect it again or reply to the sender.',
    relatedRoute: 'ai-detector',
    relatedLabel: 'Inspect link safely as text',
  },
  {
    id: 'digital_arrest',
    shortLabel: 'Digital arrest threat',
    title: 'Digital arrest threat received',
    summary: 'There is no legal procedure called "digital arrest" in India — real agencies do not arrest over video calls.',
    urgency: 'high',
    financialFraudRecommended: false,
    steps: [
      'Hang up the voice or video call calmly and refuse to stay isolated or keep your camera on.',
      'Do not transfer any "verification deposit", "bail", or "clearing amount" to anyone.',
      'If you already transferred money or installed a screen-sharing app, turn on Airplane Mode and use another phone to call 1930 and your bank immediately.',
      'Speak with a trusted family member or contact your nearest local police station directly to verify any genuine concern.',
      'Save caller numbers, usernames, and forged warrant PDFs, then report the attempt at https://cybercrime.gov.in/.',
    ],
    avoid: 'Never show your Aadhaar, PAN, bank balance, or personal documents on a video call.',
    relatedRoute: 'digital-arrest',
    relatedLabel: 'Practice Digital Arrest Simulator',
  },
  {
    id: 'social_compromised',
    shortLabel: 'Social account compromised',
    title: 'Social media account compromised',
    summary: 'Warn friends and family early so scammers cannot borrow money using your name.',
    urgency: 'medium',
    financialFraudRecommended: false,
    steps: [
      'Alert close friends, family, and colleagues through a phone call or separate trusted channel not to send money if asked.',
      'Use the official app’s built-in recovery option (never an external link) to reset your password and regain control.',
      'Sign out of all unfamiliar linked devices and enable two-step verification (PIN or authenticator app).',
      'Screenshot the compromised posts, profile handle, or impersonating messages sent to your contacts.',
      'Report the takeover or impersonation in the platform’s Help menu and file at https://cybercrime.gov.in/ (call 1930 if anyone lost money).',
    ],
    avoid: 'Do not pay online "account recovery agents" or share 6-digit registration codes.',
    relatedRoute: 'reporting',
    relatedLabel: 'Open Reporting Guide',
  },
];

export const CYBER_SAFETY_TIPS: CyberSafetyTip[] = [
  {
    id: 'never-share-otp',
    topic: 'OTP & PIN Safety',
    tip: 'Never share OTPs, UPI PINs, or CVV numbers over a call, SMS, or chat — not even with someone claiming to be from your bank or police.',
    action: 'If pressured for a code, hang up and call the official number printed on your card.',
  },
  {
    id: 'no-unknown-apks',
    topic: 'App Safety',
    tip: 'Avoid installing APK files sent through WhatsApp, SMS, or unofficial websites. Fake courier, KYC, and loan APKs often read SMS OTPs silently.',
    action: 'Install apps only from official app stores and keep "Install unknown apps" switched off.',
  },
  {
    id: 'verify-payment-requests',
    topic: 'Payment Safety',
    tip: 'Always verify suspicious or urgent payment requests through a separate phone call before approving any UPI or bank transfer.',
    action: 'Remember: entering your UPI PIN sends money out — you never need a PIN to receive money.',
  },
  {
    id: 'no-digital-arrest',
    topic: 'Impersonation Defence',
    tip: 'Never trust video-call arrest threats. Indian law enforcement does not conduct arrests, trials, or bail demands over video calls.',
    action: 'Disconnect calmly, tell a trusted family member, and verify only via official channels.',
  },
  {
    id: 'check-website-domains',
    topic: 'Link Verification',
    tip: 'Check the real website domain carefully before entering passwords or banking details. Lookalike spellings and extra hyphens signal phishing.',
    action: 'Open your bank or government portal by typing the official address or using a saved bookmark.',
  },
  {
    id: 'enable-2fa',
    topic: 'Account Protection',
    tip: 'Enable two-factor authentication (2FA) on your primary email, WhatsApp, banking, and social accounts to block unauthorized sign-ins.',
    action: 'Prefer an authenticator app or two-step PIN where supported, and never reuse one password.',
  },
];

export const OFFICIAL_GOVERNMENT_RESOURCES: OfficialResource[] = [
  {
    id: 'cybercrime-portal',
    name: 'National Cyber Crime Reporting Portal',
    authority: 'Ministry of Home Affairs, Government of India',
    url: 'https://cybercrime.gov.in/',
    displayUrl: 'cybercrime.gov.in',
    description:
      'Official portal to report cybercrimes in India, including financial fraud and other online offences.',
  },
  {
    id: 'cert-in',
    name: 'CERT-In (Indian Computer Emergency Response Team)',
    authority: 'Ministry of Electronics & Information Technology',
    url: 'https://www.cert-in.org.in/',
    displayUrl: 'www.cert-in.org.in',
    description:
      'National agency providing cybersecurity advisories, vulnerability notes, and incident response guidance.',
  },
  {
    id: 'india-gov',
    name: 'Government of India (National Portal)',
    authority: 'National Portal of India',
    url: 'https://www.india.gov.in/',
    displayUrl: 'www.india.gov.in',
    description:
      'Single-window access to official Indian government services, ministries, and verified citizen resources.',
  },
];

export function getTipIndexForDate(date: Date, totalTips: number): number {
  if (totalTips <= 0) return 0;
  const utcDayNumber = Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000
  );
  return ((utcDayNumber % totalTips) + totalTips) % totalTips;
}
