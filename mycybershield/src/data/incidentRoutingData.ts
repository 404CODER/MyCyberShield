export type DestinationKind = 'government' | 'platform';

export interface VerifiedDestination {
  id:
    | 'ncrp'
    | 'ncrp_track'
    | 'ceir'
    | 'sanchar_saathi'
    | 'trai_anubhav'
    | 'google_recovery'
    | 'google_account_help'
    | 'instagram_hacked'
    | 'instagram_impersonation'
    | 'facebook_hacked'
    | 'facebook_impersonation'
    | 'whatsapp_recovery';
  name: string;
  authority: string;
  domain: string;
  url: string;
  kind: DestinationKind;
  purpose: string;
  ctaLabel: string;
}

export const VERIFIED_DESTINATIONS: Record<VerifiedDestination['id'], VerifiedDestination> = {
  ncrp: {
    id: 'ncrp',
    name: 'National Cyber Crime Reporting Portal',
    authority: 'Ministry of Home Affairs, Government of India',
    domain: 'cybercrime.gov.in',
    url: 'https://cybercrime.gov.in/',
    kind: 'government',
    purpose:
      'File official cybercrime complaints in India, including financial fraud, deepfakes, private-image abuse, impersonation, threats, and hacked accounts.',
    ctaLabel: 'Open Official cybercrime.gov.in Portal',
  },
  ncrp_track: {
    id: 'ncrp_track',
    name: 'NCRP Complaint Status Tracker',
    authority: 'Ministry of Home Affairs, Government of India',
    domain: 'cybercrime.gov.in',
    url: 'https://cybercrime.gov.in/Webform/chkackstatus.aspx',
    kind: 'government',
    purpose:
      'Track the status of a complaint filed on the National Cyber Crime Reporting Portal using your acknowledgement number and OTP.',
    ctaLabel: 'Track Complaint Status',
  },
  ceir: {
    id: 'ceir',
    name: 'CEIR (Central Equipment Identity Register)',
    authority: 'Department of Telecommunications, Government of India',
    domain: 'www.ceir.gov.in',
    url: 'https://www.ceir.gov.in/',
    kind: 'government',
    purpose:
      'Request blocking of a lost or stolen mobile handset using its IMEI, check blocking status, or unblock a recovered phone.',
    ctaLabel: 'Open Official CEIR Portal',
  },
  sanchar_saathi: {
    id: 'sanchar_saathi',
    name: 'Sanchar Saathi — Chakshu',
    authority: 'Department of Telecommunications, Government of India',
    domain: 'sancharsaathi.gov.in',
    url: 'https://sancharsaathi.gov.in/',
    kind: 'government',
    purpose:
      'Report suspected fraudulent calls, SMS, and WhatsApp communications before financial loss occurs using the Chakshu service.',
    ctaLabel: 'Open Official Sanchar Saathi Portal',
  },
  trai_anubhav: {
    id: 'trai_anubhav',
    name: 'TRAI Anubhav / DND Spam Reporting',
    authority: 'Telecom Regulatory Authority of India',
    domain: 'anubhav.trai.gov.in',
    url: 'https://anubhav.trai.gov.in/',
    kind: 'government',
    purpose:
      'Report unsolicited commercial or promotional spam calls and SMS messages (separate from criminal threats or stalking).',
    ctaLabel: 'Open Official TRAI DND Portal',
  },
  google_recovery: {
    id: 'google_recovery',
    name: 'Google Account Recovery',
    authority: 'Google (Official Platform Support)',
    domain: 'accounts.google.com',
    url: 'https://accounts.google.com/signin/recovery',
    kind: 'platform',
    purpose: 'Recover access to a compromised Gmail or Google account.',
    ctaLabel: 'Open Google Account Recovery',
  },
  google_account_help: {
    id: 'google_account_help',
    name: 'Google Account Security Help',
    authority: 'Google (Official Platform Support)',
    domain: 'support.google.com',
    url: 'https://support.google.com/accounts/answer/7682439',
    kind: 'platform',
    purpose: 'Official steps to secure a hacked or hijacked Google account.',
    ctaLabel: 'Open Google Security Guide',
  },
  instagram_hacked: {
    id: 'instagram_hacked',
    name: 'Instagram Hacked Account Recovery',
    authority: 'Meta / Instagram (Official Platform Support)',
    domain: 'www.instagram.com',
    url: 'https://www.instagram.com/hacked',
    kind: 'platform',
    purpose: 'Official recovery workflow if you lost access to your Instagram account.',
    ctaLabel: 'Open Instagram Recovery',
  },
  instagram_impersonation: {
    id: 'instagram_impersonation',
    name: 'Instagram Impersonation Report Form',
    authority: 'Meta / Instagram (Official Platform Support)',
    domain: 'help.instagram.com',
    url: 'https://help.instagram.com/contact/636276399721841',
    kind: 'platform',
    purpose: 'Report a fake Instagram account pretending to be you or someone you know.',
    ctaLabel: 'Report Fake Instagram Account',
  },
  facebook_hacked: {
    id: 'facebook_hacked',
    name: 'Facebook Hacked Account Recovery',
    authority: 'Meta / Facebook (Official Platform Support)',
    domain: 'www.facebook.com',
    url: 'https://www.facebook.com/hacked',
    kind: 'platform',
    purpose: 'Official recovery flow for a compromised Facebook account.',
    ctaLabel: 'Open Facebook Recovery',
  },
  facebook_impersonation: {
    id: 'facebook_impersonation',
    name: 'Facebook Impersonation Reporting Guide',
    authority: 'Meta / Facebook (Official Platform Support)',
    domain: 'www.facebook.com',
    url: 'https://www.facebook.com/help/174210519303259',
    kind: 'platform',
    purpose: 'Official guide to report a fake Facebook profile or Page impersonating you.',
    ctaLabel: 'Report Fake Facebook Profile',
  },
  whatsapp_recovery: {
    id: 'whatsapp_recovery',
    name: 'WhatsApp Compromised Account Help',
    authority: 'Meta / WhatsApp (Official Platform Support)',
    domain: 'faq.whatsapp.com',
    url: 'https://faq.whatsapp.com/1118105695537597',
    kind: 'platform',
    purpose: 'Official steps to regain control of a stolen or compromised WhatsApp account.',
    ctaLabel: 'Open WhatsApp Recovery Help',
  },
};

export const VERIFIED_OFFICIAL_DOMAINS: readonly string[] = Array.from(
  new Set(Object.values(VERIFIED_DESTINATIONS).map((d) => d.domain.toLowerCase()))
);

/**
 * Validates that a destination URL uses HTTPS and matches our maintained
 * central allowlist of verified government and official platform domains.
 */
export function isVerifiedOfficialDestination(rawUrl: string): boolean {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'https:') return false;
    return VERIFIED_OFFICIAL_DOMAINS.includes(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function getVerifiedDestination(id: VerifiedDestination['id']): VerifiedDestination | null {
  const dest = VERIFIED_DESTINATIONS[id];
  if (!dest || !isVerifiedOfficialDestination(dest.url)) return null;
  return dest;
}

export const OFFICIAL_PORTAL_QUICK_LINKS: readonly VerifiedDestination['id'][] = [
  'ncrp',
  'ceir',
  'sanchar_saathi',
  'trai_anubhav',
];

export type IncidentCategoryId =
  | 'financial_fraud'
  | 'lost_mobile'
  | 'deepfake_ai'
  | 'private_images'
  | 'cyberbullying_harassment'
  | 'suspicious_comms'
  | 'fake_profiles_identity'
  | 'hacked_accounts'
  | 'promotional_spam';

export interface EvidenceChecklistItem {
  id: string;
  label: string;
  hint: string;
}

export interface IncidentCategoryRoute {
  id: IncidentCategoryId;
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';
  title: string;
  shortTitle: string;
  summary: string;
  examples: string[];
  urgency: 'critical' | 'high' | 'standard';
  call1930First?: boolean;
  show112Emergency?: boolean;
  urgentWarning?: string;
  recommendedAuthority: string;
  portalOptionNote?: string;
  whyAppropriate: string;
  primaryDestinationId: VerifiedDestination['id'];
  secondaryDestinationIds: VerifiedDestination['id'][];
  distinctionNote?: string;
  documentsRequired: string[];
  safetyPrecautions: string[];
  evidenceChecklist: EvidenceChecklistItem[];
  privacyReminder?: string;
}

export const INCIDENT_CATEGORIES: IncidentCategoryRoute[] = [
  {
    id: 'financial_fraud',
    code: 'A',
    title: 'Online Financial Fraud',
    shortTitle: 'Financial Fraud',
    summary:
      'Immediate routing for UPI scams, unauthorised bank debits, card fraud, investment scams, or job scams involving money loss.',
    examples: [
      'UPI fraud or fake collect request',
      'Bank account unauthorised transfer',
      'Credit / debit card fraud',
      'Online payment or shopping scams',
      'Fake investment or trading apps',
      'Job scams involving financial loss',
      'Money transferred directly to scammers',
    ],
    urgency: 'critical',
    call1930First: true,
    urgentWarning:
      'Financial cyber fraud is time-critical. Call 1930 immediately so the authorities can attempt to freeze the money trail before funds move further.',
    recommendedAuthority: 'National Cyber Crime Helpline (1930) & National Cyber Crime Reporting Portal',
    portalOptionNote: 'Choose "Report Financial Cyber Fraud" on cybercrime.gov.in.',
    whyAppropriate:
      '1930 connects directly with India’s Citizen Financial Cyber Fraud Reporting and Management System and participating banks to act quickly on recent unauthorised transfers.',
    primaryDestinationId: 'ncrp',
    secondaryDestinationIds: [],
    documentsRequired: [
      'Bank name, branch, and affected account or wallet type (never share PIN/OTP)',
      'Exact transaction amount, date, and time',
      'Transaction ID / UTR / RRN reference number',
      'Recipient UPI ID, account number, or phone number (if visible)',
      'Screenshots of payment receipts, SMS alerts, or chats',
    ],
    safetyPrecautions: [
      'Call your bank’s official fraud desk printed on your card or inside its official app to block compromised cards or UPI access.',
      'Do not trust unsolicited callers or websites promising to "recover" lost money for a fee.',
      'Change your banking password and UPI PIN from a clean device if credentials may have been exposed.',
    ],
    evidenceChecklist: [
      { id: 'fin-time', label: 'Exact date and time of transaction', hint: 'Helps banks trace transfers rapidly.' },
      { id: 'fin-utr', label: 'Transaction ID / UTR / RRN number', hint: 'Copied from your bank SMS or UPI receipt.' },
      { id: 'fin-phone', label: 'Suspicious phone number or UPI ID', hint: 'Caller number, SMS sender, or payee handle.' },
      { id: 'fin-shots', label: 'Screenshots of debit alerts and chats', hint: 'Keep unedited images saved locally on your device.' },
      { id: 'fin-url', label: 'Scam website URL (plain text)', hint: 'Do not re-open suspicious links.' },
    ],
  },
  {
    id: 'lost_mobile',
    code: 'B',
    title: 'Lost or Stolen Mobile Phone',
    shortTitle: 'Lost / Stolen Phone',
    summary:
      'Block a lost or stolen handset across Indian telecom networks, check request status, or unblock a recovered phone via CEIR.',
    examples: [
      'Lost smartphone',
      'Stolen mobile phone',
      'IMEI blocking request',
      'Checking blocking request status',
      'Unblocking a recovered phone',
    ],
    urgency: 'high',
    recommendedAuthority: 'CEIR — Department of Telecommunications, Government of India',
    whyAppropriate:
      'CEIR is India’s official portal for blocking a lost or stolen phone’s IMEI across telecom operators so the handset cannot be misused on Indian networks.',
    primaryDestinationId: 'ceir',
    secondaryDestinationIds: ['ncrp'],
    distinctionNote:
      'Use CEIR to block/unblock the phone handset. Use cybercrime.gov.in if thieves also accessed your banking apps or committed online fraud.',
    documentsRequired: [
      'IMEI 1 (and IMEI 2 for dual-SIM phones) from your purchase box or invoice',
      'Police complaint / lost-report copy and complaint number',
      'Re-issued (duplicate) SIM card for the lost mobile number to receive verification OTP on the official portal',
      'Proof of ownership / purchase invoice and identity details requested by the official CEIR portal',
    ],
    safetyPrecautions: [
      'Contact your telecom operator promptly to block the old SIM and request a duplicate SIM.',
      'Use official device-locator tools to lock or remotely erase data if the device contains banking apps.',
      'Change passwords for your primary email, banking, and social accounts from another trusted device.',
    ],
    evidenceChecklist: [
      { id: 'mob-imei', label: 'IMEI number (from box, bill, or saved note)', hint: '15-digit handset identifier.' },
      { id: 'mob-fir', label: 'Police complaint / lost-report details', hint: 'Save the complaint number and digital copy.' },
      { id: 'mob-sim', label: 'Duplicate / re-issued SIM card ready', hint: 'Required by CEIR for official verification OTP (enter OTP only on www.ceir.gov.in).' },
      { id: 'mob-time', label: 'Date, time, and approximate place lost', hint: 'Note the last known location or network activity.' },
      { id: 'mob-bill', label: 'Purchase invoice / device model details', hint: 'Brand, model, and owner contact details.' },
    ],
  },
  {
    id: 'deepfake_ai',
    code: 'C',
    title: 'Deepfake and AI-Generated Content Abuse',
    shortTitle: 'Deepfake & AI Abuse',
    summary:
      'Guidance for fake videos using someone’s face, AI voice impersonation, deepfake blackmail, or AI-generated fraud content.',
    examples: [
      'Fake videos using someone’s face',
      'AI-generated voice impersonation',
      'Deepfake blackmail or extortion',
      'Fake videos falsely representing a person',
      'AI-generated content used for fraud',
      'Identity impersonation via cloned media',
    ],
    urgency: 'high',
    call1930First: true,
    recommendedAuthority: 'National Cyber Crime Reporting Portal & Hosting Platform',
    portalOptionNote:
      'Select the appropriate Women/Children or Other Cybercrime category on cybercrime.gov.in based on the victim and offence.',
    whyAppropriate:
      'Law enforcement handles impersonation, extortion, and AI-assisted fraud complaints, while the hosting platform handles rapid takedown/content removal.',
    primaryDestinationId: 'ncrp',
    secondaryDestinationIds: ['instagram_impersonation', 'facebook_impersonation'],
    distinctionNote:
      'Government portals investigate the offence; social media platforms handle content removal. Report to both so the fake media is taken down and officially documented.',
    documentsRequired: [
      'Direct links (URLs) to the deepfake video, audio post, or hosting profile',
      'Screenshots showing account handle, date/time posted, and any threats or extortion demands',
      'Original genuine photo/video reference only if requested later by official authorities',
      'Transaction details if money was demanded or transferred (call 1930 immediately if paid)',
    ],
    safetyPrecautions: [
      'Never pay blackmail or extortion demands — paying typically leads to repeated threats.',
      'Do not confront or negotiate with the suspected offender directly.',
      'Preserve URLs, profile usernames, and screenshots before blocking or requesting removal.',
    ],
    evidenceChecklist: [
      { id: 'ai-url', label: 'Direct post / video URLs and profile links', hint: 'Copy links as plain text.' },
      { id: 'ai-user', label: 'Account handle, username, or uploader ID', hint: 'Record even if they later rename the account.' },
      { id: 'ai-time', label: 'Date and time the content was spotted', hint: 'Include timestamps visible on posts or chats.' },
      { id: 'ai-shots', label: 'Screenshots of extortion messages or threats', hint: 'Do not edit or crop away sender handles.' },
      { id: 'ai-utr', label: 'Payment reference (only if money was sent)', hint: 'If paid, call 1930 immediately.' },
    ],
  },
  {
    id: 'private_images',
    code: 'D',
    title: 'Private Photos or Videos Leaked',
    shortTitle: 'Private Image Abuse',
    summary:
      'Safe, dignified official reporting pathways for non-consensual intimate image sharing, morphed photos, or blackmail threats.',
    examples: [
      'Personal photographs shared without permission',
      'Private or intimate videos leaked',
      'Non-consensual intimate image sharing',
      'Morphed or altered photographs',
      'Threats to publish private images',
      'Sexual exploitation or blackmail using images',
    ],
    urgency: 'critical',
    show112Emergency: true,
    recommendedAuthority: 'National Cyber Crime Reporting Portal (cybercrime.gov.in)',
    portalOptionNote:
      'On cybercrime.gov.in, choose "Report Women / Children Related Crime" where applicable (anonymous reporting is supported for certain categories), or "Report Other Cybercrime".',
    whyAppropriate:
      'cybercrime.gov.in routes non-consensual intimate image abuse, morphing, and online exploitation directly to dedicated cybercrime units for official action.',
    primaryDestinationId: 'ncrp',
    secondaryDestinationIds: ['instagram_impersonation', 'facebook_impersonation'],
    distinctionNote:
      'File the criminal complaint on cybercrime.gov.in and separately use the hosting platform’s official reporting menu for fast content removal.',
    privacyReminder:
      'Never upload intimate or private photos or videos to CyberShield. Only attach evidence directly on official government portals or when instructed by law enforcement.',
    documentsRequired: [
      'URLs or account handles where the content or threats appeared',
      'Screenshots of threatening messages, extortion demands, or usernames (keep intimate media strictly private on your device)',
      'Dates, times, and phone numbers or email addresses used by the offender',
      'Acknowledgement number after filing on cybercrime.gov.in',
    ],
    safetyPrecautions: [
      'Do not pay money to anyone threatening to share private images — seek official support immediately.',
      'Do not confront the offender; consider confiding in a trusted adult, family member, or support helpline.',
      'If there is immediate physical danger, dial 112 right away.',
    ],
    evidenceChecklist: [
      { id: 'img-url', label: 'URL of the offending post or account', hint: 'Save as plain text before reporting for takedown.' },
      { id: 'img-handle', label: 'Username, phone number, or email of offender', hint: 'Any identifiers linked to the threat.' },
      { id: 'img-shots', label: 'Screenshots of threat/blackmail messages', hint: 'Keep intimate photos strictly off third-party apps like CyberShield.' },
      { id: 'img-time', label: 'Date and time of incident', hint: 'Record when messages or uploads occurred.' },
    ],
  },
  {
    id: 'cyberbullying_harassment',
    code: 'E',
    title: 'Cyberbullying, Harassment and Threatening Calls',
    shortTitle: 'Harassment & Threats',
    summary:
      'Distinguish criminal threats, stalking, and persistent harassment (cybercrime.gov.in) from ordinary promotional spam (TRAI DND).',
    examples: [
      'Repeated abusive phone calls',
      'Online threats or intimidation',
      'Cyberstalking',
      'Cyberbullying or targeted abuse',
      'Blackmail or threatening messages',
      'Persistent online harassment',
    ],
    urgency: 'high',
    show112Emergency: true,
    recommendedAuthority: 'National Cyber Crime Reporting Portal (or TRAI DND for promotional spam only)',
    whyAppropriate:
      'Threats, stalking, blackmail, and abusive harassment are offences reported to cybercrime.gov.in (or 112 in immediate danger). Ordinary promotional spam calls/SMS belong on TRAI’s DND portal.',
    primaryDestinationId: 'ncrp',
    secondaryDestinationIds: ['trai_anubhav'],
    distinctionNote:
      'Important difference: Use anubhav.trai.gov.in ONLY for unsolicited promotional/commercial spam calls and SMS. Use cybercrime.gov.in for threats, stalking, abuse, or blackmail — and call 112 for immediate physical danger.',
    documentsRequired: [
      'Call logs showing repeated caller numbers, dates, and durations',
      'Screenshots of threatening messages, emails, comments, or profiles',
      'Social media profile links and usernames of the harasser',
      'Brief chronological timeline describing the escalation',
    ],
    safetyPrecautions: [
      'If you feel physically unsafe or someone threatens immediate harm, call 112 immediately.',
      'Tighten privacy settings, mute or block harassing accounts AFTER saving evidence screenshots.',
      'Do not reply to provocations or attempt to confront the offender directly.',
    ],
    evidenceChecklist: [
      { id: 'har-time', label: 'Dates and times of calls or messages', hint: 'Helps show repeated or escalating pattern.' },
      { id: 'har-phone', label: 'Caller numbers or sender usernames', hint: 'Save from call logs before blocking.' },
      { id: 'har-shots', label: 'Screenshots of abusive or threatening text', hint: 'Capture full context including sender identity.' },
      { id: 'har-url', label: 'Profile or post URLs (plain text)', hint: 'Copy links directly from the browser/app.' },
    ],
  },
  {
    id: 'suspicious_comms',
    code: 'F',
    title: 'Suspicious Calls, SMS and WhatsApp Messages',
    shortTitle: 'Suspicious Calls & SMS',
    summary:
      'Report suspected fraudulent calls, fake KYC alerts, government impersonation, and scam links before money is lost using Chakshu.',
    examples: [
      'Fake KYC or bank update calls',
      'Government official or police impersonation',
      'Fraudulent investment or trading offers',
      'Suspicious WhatsApp messages',
      'Fake job or part-time task offers',
      'Malicious phishing links',
      'Fake payment or refund messages',
    ],
    urgency: 'standard',
    call1930First: true,
    recommendedAuthority: 'Sanchar Saathi — Chakshu (Department of Telecommunications)',
    portalOptionNote: 'Open the Chakshu — Report Suspected Fraud Communication option on sancharsaathi.gov.in.',
    whyAppropriate:
      'Chakshu lets citizens proactively report suspected scam calls, SMS, and WhatsApp messages so telecom authorities can investigate and disconnect misused numbers.',
    primaryDestinationId: 'sanchar_saathi',
    secondaryDestinationIds: ['ncrp', 'trai_anubhav'],
    distinctionNote:
      'If you have ALREADY lost money or shared banking credentials, do NOT stop at Chakshu — call 1930 immediately and file on cybercrime.gov.in.',
    documentsRequired: [
      'Suspected caller phone number or SMS header',
      'Date and time of the call, SMS, or WhatsApp message',
      'Screenshot of the message or call log entry',
      'Brief description of the scam attempt (e.g., fake KYC, courier, or official impersonation)',
    ],
    safetyPrecautions: [
      'Never click links, install APK files, or share OTPs/PINs from unexpected calls or chats.',
      'Verify bank or government claims independently by calling official published numbers.',
      'Block and report the sender inside WhatsApp or your phone dialer after saving screenshots.',
    ],
    evidenceChecklist: [
      { id: 'com-phone', label: 'Suspicious phone number or SMS header', hint: 'Include country code (e.g., +91...).' },
      { id: 'com-time', label: 'Date and time received', hint: 'Helps telecom authorities trace traffic.' },
      { id: 'com-shots', label: 'Screenshot of SMS / WhatsApp message', hint: 'Keep the full text and sender visible.' },
      { id: 'com-url', label: 'Phishing link copied as plain text', hint: 'Never tap to open suspicious URLs.' },
    ],
  },
  {
    id: 'fake_profiles_identity',
    code: 'G',
    title: 'Fake Social Media Profiles and Identity Theft',
    shortTitle: 'Fake Profiles & ID Theft',
    summary:
      'Report impersonation accounts on Instagram, Facebook, or other platforms, and misuse of your identity or personal details.',
    examples: [
      'Fake Instagram profiles using your name/photo',
      'Fake Facebook accounts or Pages',
      'Impersonation of friends or colleagues to ask for money',
      'Misuse of personal identification details',
      'Fake accounts used for fraud or defamation',
      'Lookalike profiles messaging your contacts',
    ],
    urgency: 'high',
    recommendedAuthority: 'National Cyber Crime Reporting Portal & Official Platform Support',
    whyAppropriate:
      'Report criminal impersonation and fraud on cybercrime.gov.in, and submit parallel impersonation takedown reports directly to Instagram or Facebook.',
    primaryDestinationId: 'ncrp',
    secondaryDestinationIds: ['instagram_impersonation', 'facebook_impersonation'],
    distinctionNote:
      'Government portals handle legal complaints and fraud; official platform forms remove the fake profile faster.',
    documentsRequired: [
      'Exact URL and username of the fake/impersonating account',
      'URL of your genuine profile for comparison',
      'Screenshots of posts, bio, or fraudulent messages sent to your contacts',
      'Government-issued photo ID only if requested directly on the official platform/portal verification step',
    ],
    safetyPrecautions: [
      'Warn close family and friends via a trusted channel not to send money or OTPs to the fake account.',
      'Enable two-factor authentication (2FA) on your genuine accounts immediately.',
      'Do not engage with the impersonator in comments or direct messages.',
    ],
    evidenceChecklist: [
      { id: 'id-url', label: 'Fake profile URL (plain text)', hint: 'Copy the exact profile link before it is renamed.' },
      { id: 'id-handle', label: 'Exact @username and display name', hint: 'Screenshot the profile page clearly.' },
      { id: 'id-shots', label: 'Screenshots of money requests or misuse', hint: 'Collect from friends who received DMs.' },
      { id: 'id-time', label: 'Date discovered', hint: 'Include when contacts first noticed it.' },
    ],
  },
  {
    id: 'hacked_accounts',
    code: 'H',
    title: 'Hacked Accounts',
    shortTitle: 'Hacked Accounts',
    summary:
      'Recover compromised Gmail/Google, Instagram, Facebook, or WhatsApp accounts using official platform recovery links, and report fraud.',
    examples: [
      'Hacked email accounts (Gmail / Google)',
      'Hacked Instagram accounts',
      'Hacked Facebook accounts',
      'Compromised WhatsApp accounts',
      'Unauthorised logins or password changes',
    ],
    urgency: 'high',
    call1930First: true,
    recommendedAuthority: 'Official Platform Recovery Portal (+ cybercrime.gov.in for fraud/threats)',
    whyAppropriate:
      'Only the official platform can restore account access and disconnect unauthorised sessions. File on cybercrime.gov.in if the hijacker committed fraud, threats, or extortion.',
    primaryDestinationId: 'ncrp',
    secondaryDestinationIds: [
      'google_recovery',
      'google_account_help',
      'instagram_hacked',
      'facebook_hacked',
      'whatsapp_recovery',
    ],
    distinctionNote:
      'Platform recovery links restore access and are NOT government portals. Never trust third-party "account recovery agents" or hackers offering paid recovery.',
    documentsRequired: [
      'Your registered email address or phone number associated with the account',
      'Approximate date of last authorised login',
      'Screenshots of "password changed" or suspicious login-alert emails',
      'Financial transaction references (if the hijacker scammed your contacts or accessed payments)',
    ],
    safetyPrecautions: [
      'First secure the linked email account and phone number/SIM — attackers often control password resets through email.',
      'Change reused passwords across banking, shopping, and work accounts and turn on app-based two-factor authentication (2FA).',
      'Sign out of unknown devices and remove suspicious forwarding rules or connected apps.',
    ],
    evidenceChecklist: [
      { id: 'hk-time', label: 'Date and time access was lost', hint: 'Check login alert emails or SMS.' },
      { id: 'hk-alerts', label: 'Screenshots of suspicious login / change alerts', hint: 'Note unfamiliar device names or locations.' },
      { id: 'hk-email', label: 'Associated email / username / phone number', hint: 'Never save your password here.' },
      { id: 'hk-utr', label: 'Fraud transaction ID (if money was lost)', hint: 'Call 1930 immediately if financial fraud occurred.' },
    ],
  },
  {
    id: 'promotional_spam',
    code: 'I',
    title: 'Unwanted Promotional Calls and SMS',
    shortTitle: 'Promotional Spam (DND)',
    summary:
      'Block unsolicited commercial marketing calls and SMS (loans, real estate, insurance ads) using TRAI DND / Network Anubhav and shortcode 1909.',
    examples: [
      'Repeated loan, credit card, or insurance marketing calls',
      'Unwanted real estate or promotional SMS blasts',
      'Telemarketers calling after DND was activated',
      'Unsolicited commercial offers without your consent',
    ],
    urgency: 'standard',
    recommendedAuthority: 'TRAI Network Anubhav / DND (1909)',
    portalOptionNote:
      'Use anubhav.trai.gov.in, the official TRAI DND app, or SMS/call 1909 for commercial spam.',
    whyAppropriate:
      'TRAI regulates Unsolicited Commercial Communication (UCC) from telemarketers. Activate Full or Partial DND preferences and report spam calls/SMS within 3 days so telecom operators can take action.',
    primaryDestinationId: 'trai_anubhav',
    secondaryDestinationIds: ['sanchar_saathi', 'ncrp'],
    distinctionNote:
      'Important difference: Use TRAI DND / 1909 for ordinary marketing/promotional spam. If a call/SMS tries to scam you (fake KYC, police impersonation), use Sanchar Saathi Chakshu. If money was lost, call 1930 immediately. If you receive threats or stalking, use cybercrime.gov.in or 112.',
    documentsRequired: [
      'Your active mobile number (to verify via OTP on the portal or 1909)',
      'Spam caller phone number or SMS sender header (e.g., AX-XXXX)',
      'Exact date and time the spam call or SMS was received (ideally within 3 days)',
      'Brief text or summary of the promotional message',
    ],
    safetyPrecautions: [
      'Do not share OTPs, bank details, or click unfamiliar links inside promotional SMS messages.',
      'Avoid replying "STOP" to unknown private 10-digit numbers — report them through 1909 or TRAI DND instead.',
      'File complaints within 3 days of the spam call/SMS for stronger telemarketer enforcement.',
    ],
    evidenceChecklist: [
      { id: 'dnd-sender', label: 'Sender number or SMS header', hint: 'Copy directly from your call log or SMS inbox.' },
      { id: 'dnd-time', label: 'Date and time received', hint: 'Check that it is within the last 3 days if possible.' },
      { id: 'dnd-text', label: 'Short summary or text of SMS', hint: 'Keep the original message until reported.' },
      { id: 'dnd-pref', label: 'Check whether DND is already active', hint: 'Verify Full DND or category preferences via 1909 or Anubhav.' },
    ],
  },
];
