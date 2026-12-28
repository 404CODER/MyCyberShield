export type CrimeGuideId =
  | 'financial_fraud'
  | 'phishing'
  | 'digital_arrest'
  | 'malicious_app'
  | 'identity_theft'
  | 'social_impersonation';

export interface CrimeReportingGuide {
  id: CrimeGuideId;
  title: string;
  shortTitle: string;
  summary: string;
  call1930First: boolean;
  portalSection: string;
  steps: string[];
  evidenceToKeep: string[];
  urgencyNote: string;
}

export interface PrepChecklistItem {
  id: string;
  label: string;
  hint: string;
  exampleSafe: string;
}

export interface MoneyLossStep {
  step: number;
  title: string;
  timeframe: string;
  action: string;
  detail: string;
  ctaType?: 'call_1930' | 'portal';
}

export interface IncidentScenarioOption {
  id: string;
  label: string;
  doNow: string[];
  doNext: string[];
  avoid: string[];
  showEmergency1930: boolean;
}

export interface IncidentScenario {
  id: string;
  title: string;
  shortSummary: string;
  triageQuestion: string;
  options: IncidentScenarioOption[];
}

export const OFFICIAL_INDIA_PORTAL_URL = 'https://cybercrime.gov.in/';
export const OFFICIAL_HELPLINE_NUMBER = '1930';

export const CRIME_REPORTING_GUIDES: CrimeReportingGuide[] = [
  {
    id: 'financial_fraud',
    title: 'Online Financial Fraud',
    shortTitle: 'Financial Fraud',
    summary:
      'Unauthorized UPI transfers, debit/credit card charges, fake investment apps, loan scams, or net-banking debits.',
    call1930First: true,
    portalSection: 'Report Financial Fraud / National Cyber Crime Helpline (1930)',
    urgencyNote:
      'Call 1930 immediately. Early reporting increases the chance that law enforcement can flag and freeze funds before withdrawal.',
    steps: [
      'Dial 1930 right away and share the date, time, amount debited, and transaction reference (UTR / RRN).',
      'Contact your bank or UPI app fraud desk on the official number printed on your card or bank website to freeze affected accounts.',
      'Visit https://cybercrime.gov.in/, choose Report Cybercrime, and select Financial Fraud to file your official complaint.',
      'Save the acknowledgement number generated on the official portal and note any reference given by your bank.',
      'Monitor SMS and email alerts closely and follow up with your bank branch or local cyber cell if needed.',
    ],
    evidenceToKeep: [
      'UTR / transaction reference numbers and exact timestamps',
      'Bank debit SMS alerts and mini-statement PDF',
      'Beneficiary UPI ID, account number, or payment link',
      'Chat threads, call logs, or screenshots showing the inducement',
    ],
  },
  {
    id: 'phishing',
    title: 'Phishing Attacks',
    shortTitle: 'Phishing',
    summary:
      'Deceptive SMS, email, WhatsApp messages, or fake bank/KYC/utility websites attempting to steal logins, OTPs, or card details.',
    call1930First: false,
    portalSection: 'Report Other Cybercrime (select Financial Fraud if money was lost)',
    urgencyNote:
      'If you entered banking credentials or money was debited, call 1930 and alert your bank immediately before filing online.',
    steps: [
      'Do not click the link again, reply to the sender, or share any verification code.',
      'If you typed a password or OTP, change that password immediately from a clean, trusted device and contact your bank.',
      'Take clear screenshots showing the sender address/number, full message text, and suspicious URL without opening it.',
      'Submit an official report at https://cybercrime.gov.in/ under the appropriate fraud category.',
      'Block and report the sender inside your SMS, email, or messaging app, and warn family if the scam targets a known service.',
    ],
    evidenceToKeep: [
      'Full sender email address or phone number',
      'Exact suspicious URL copied as plain text (do not open)',
      'Screenshots of the message and any fake login screen',
      'Date, time, and channel (SMS, email, WhatsApp, QR code)',
    ],
  },
  {
    id: 'digital_arrest',
    title: 'Digital Arrest Scams',
    shortTitle: 'Digital Arrest',
    summary:
      'Impersonators posing as police, CBI, ED, customs, or courts on voice/video calls, threatening arrest or demanding verification deposits.',
    call1930First: true,
    portalSection: 'Report Financial Fraud (if paid) or Report Other Cybercrime (if attempted)',
    urgencyNote:
      'Indian law enforcement does not arrest or interrogate citizens over video calls. Hang up calmly; call 1930 if any money was transferred.',
    steps: [
      'End the call immediately and disconnect any screen-sharing app the caller asked you to install.',
      'If you transferred money or disclosed banking details, call 1930 and your bank fraud desk immediately.',
      'Verify with a trusted family member or your nearest local police station — do not stay isolated as scammers demand.',
      'Record the caller phone numbers, WhatsApp/video usernames, forged warrant PDFs, and payment details.',
      'File a complaint on https://cybercrime.gov.in/ with all saved screenshots, call logs, and transfer proofs.',
    ],
    evidenceToKeep: [
      'Caller phone numbers and video-call account IDs',
      'Any forged notices, ID cards, or FIR PDFs sent by scammers',
      'Screenshots of chat messages and payment instructions',
      'Bank transfer receipts / UTRs if any deposit was made',
    ],
  },
  {
    id: 'malicious_app',
    title: 'Malicious Application Fraud',
    shortTitle: 'Malicious Apps',
    summary:
      'Fake loan, KYC, courier, reward, or remote-support `.apk` apps that steal SMS OTPs, contacts, photos, or banking control.',
    call1930First: true,
    portalSection: 'Report Financial Fraud (if debited) or Report Other Cybercrime',
    urgencyNote:
      'Disconnect the phone from mobile data and Wi-Fi right away to stop background data theft or remote access.',
    steps: [
      'Turn on Airplane Mode immediately if you suspect an active remote-access or spyware app is running.',
      'From a separate trusted device, call 1930 and your bank if any unauthorized payment or OTP misuse occurred.',
      'Take a photo or screenshot of the suspicious app name, icon, sender message, and download link as evidence.',
      'Uninstall the unknown app, revoke Accessibility / SMS / Install Unknown Apps permissions, and scan with built-in Play Protect.',
      'Report the incident at https://cybercrime.gov.in/ and change email, UPI, and banking passwords from a clean device.',
    ],
    evidenceToKeep: [
      'App name, package name if visible, and download source/link',
      'Sender phone number or chat message that delivered the `.apk`',
      'Screenshots of unusual permissions requested or unauthorized alerts',
      'Transaction reference numbers for any linked financial loss',
    ],
  },
  {
    id: 'identity_theft',
    title: 'Identity Theft',
    shortTitle: 'Identity Theft',
    summary:
      'Unauthorized use of your personal identity documents, PAN, phone number, email, or SIM card to open accounts or take loans.',
    call1930First: false,
    portalSection: 'Report Other Cybercrime (Identity Theft / Impersonation)',
    urgencyNote:
      'Act quickly if unauthorized loans, SIM swaps, or bank accounts appear — notify your bank, telecom provider, and credit bureau.',
    steps: [
      'Check email, banking alerts, and SMS for unexpected password resets, SIM loss of signal, or new account notices.',
      'If your mobile number stops working unexpectedly, contact your telecom operator immediately to check for a SIM-swap.',
      'Call 1930 immediately if identity misuse has resulted in financial loss or unauthorized transactions.',
      'Gather proof showing which details were misused (dates, emails, alert messages, credit enquiry notices) without attaching full raw secrets publicly.',
      'File a formal complaint at https://cybercrime.gov.in/ and update passwords and MFA on all primary email and financial accounts.',
    ],
    evidenceToKeep: [
      'Notices of unknown accounts, loan enquiries, or password resets',
      'Dates and times of suspicious activity or SIM disruptions',
      'Communication logs with your bank or telecom provider',
      'Masked proof showing impersonation without exposing full credentials',
    ],
  },
  {
    id: 'social_impersonation',
    title: 'Social Media Impersonation',
    shortTitle: 'Social Impersonation',
    summary:
      'Fake profiles using your name or photos to scam friends for money, or compromised WhatsApp/Instagram/Facebook accounts.',
    call1930First: false,
    portalSection: 'Report Other Cybercrime (Online Social Media Crime / Impersonation)',
    urgencyNote:
      'Warn your close contacts right away through a different channel so they do not transfer money to the impersonator.',
    steps: [
      'Alert family, friends, and colleagues via phone call or a separate trusted channel not to respond or send money.',
      'Capture screenshots of the fake profile URL, username, bio, and any scam messages sent to your contacts.',
      'Report the impersonating or hacked profile directly through the platform’s official in-app Help / Report flow.',
      'If your own account was taken over, recover it from the official app, sign out of all active devices, and enable two-step verification.',
      'File a complaint on https://cybercrime.gov.in/ — and call 1930 if you or any contact lost money to the fake account.',
    ],
    evidenceToKeep: [
      'Exact profile URL and handle/username of the fake account',
      'Screenshots of copied photos, posts, and impersonation messages',
      'UPI IDs or bank details sent to friends requesting emergency money',
      'Date and time you first noticed the account or lost access',
    ],
  },
];

export const REPORTING_PREP_CHECKLIST: PrepChecklistItem[] = [
  {
    id: 'incident_datetime',
    label: 'Date and time of incident',
    hint: 'Note the exact date and approximate time of the call, message, click, or debit.',
    exampleSafe: 'Example: 26 Dec 2026, ~2:15 PM IST',
  },
  {
    id: 'incident_description',
    label: 'Description of incident',
    hint: 'Write a short factual summary: who contacted you, what they claimed, and what happened next.',
    exampleSafe: 'Example: Caller posing as courier asked me to join a video call about a parcel.',
  },
  {
    id: 'suspicious_numbers',
    label: 'Suspicious phone numbers',
    hint: 'List all caller numbers, SMS sender headers, or WhatsApp contact numbers used.',
    exampleSafe: 'Keep numbers saved in call logs before blocking.',
  },
  {
    id: 'suspicious_urls',
    label: 'Suspicious URLs',
    hint: 'Copy web links or app download addresses as plain text — never click to re-open them.',
    exampleSafe: 'Use long-press / copy link text safely.',
  },
  {
    id: 'screenshots',
    label: 'Screenshots',
    hint: 'Capture clear images of SMS texts, emails, chats, fake profiles, and debit alerts.',
    exampleSafe: 'Include visible timestamps and sender details.',
  },
  {
    id: 'transaction_refs',
    label: 'Transaction reference details, where applicable',
    hint: 'Record UTR / RRN number, amount, recipient UPI ID or account number, and your bank name.',
    exampleSafe: 'Never include your OTP, PIN, CVV, or net-banking password.',
  },
];

export const MONEY_LOSS_ACTION_PLAN: MoneyLossStep[] = [
  {
    step: 1,
    title: 'Contact the bank immediately',
    timeframe: 'Within minutes',
    action: 'Call your bank’s official 24×7 fraud helpline or use the official banking app.',
    detail:
      'Use only the phone number on the back of your card or official bank website. Request an immediate hold or dispute ticket on the unauthorized transaction.',
  },
  {
    step: 2,
    title: 'Call 1930',
    timeframe: 'Immediately after loss',
    action: 'Dial the National Cyber Crime Helpline 1930 for financial cyber fraud.',
    detail:
      'Give the exact debit timestamp, amount, bank/UPI app name, and UTR/RRN so the request can enter the rapid reporting flow to help freeze suspect accounts.',
    ctaType: 'call_1930',
  },
  {
    step: 3,
    title: 'Report through the official cybercrime portal',
    timeframe: 'Same day',
    action: 'Submit your full complaint online at https://cybercrime.gov.in/.',
    detail:
      'Attach your saved screenshots, transaction proofs, and suspect phone numbers/URLs. Keep the official acknowledgement number securely for follow-up.',
    ctaType: 'portal',
  },
  {
    step: 4,
    title: 'Preserve transaction evidence',
    timeframe: 'Before deleting anything',
    action: 'Keep SMS alerts, email receipts, bank statements, chat threads, and call logs intact.',
    detail:
      'Do not clear chat histories or uninstall payment apps before saving proof. Banks and cyber cells require exact references to trace transfers.',
  },
  {
    step: 5,
    title: 'Block compromised cards or accounts where appropriate',
    timeframe: 'Right after alerting the bank',
    action: 'Temporarily lock or permanently block exposed debit/credit cards, UPI IDs, or net banking.',
    detail:
      'Lower daily transfer limits on remaining accounts and check for any unauthorized auto-pay mandates or linked wallets.',
  },
  {
    step: 6,
    title: 'Change compromised passwords from a trusted device',
    timeframe: 'First hour',
    action: 'Reset passwords for email, banking, UPI, and social accounts using a clean device.',
    detail:
      'Turn on multi-factor authentication (app-based where available) and log out of all unfamiliar active sessions.',
  },
];

export const INCIDENT_RESPONSE_SCENARIOS: IncidentScenario[] = [
  {
    id: 'money_debited',
    title: 'Money Was Debited Without Consent',
    shortSummary: 'An unauthorized UPI, card, or bank transfer just occurred.',
    triageQuestion: 'Did the debit happen within the last 24 hours?',
    options: [
      {
        id: 'recent_debit',
        label: 'Yes — within the last 24 hours',
        showEmergency1930: true,
        doNow: [
          'Call 1930 immediately with the UTR/RRN, exact amount, and time of debit.',
          'Call your bank’s official fraud helpline to request an urgent freeze/dispute.',
          'Block the affected debit/credit card or disable UPI temporarily in your official bank app.',
        ],
        doNext: [
          'File a formal complaint at https://cybercrime.gov.in/ and save the acknowledgement number.',
          'Save SMS debit alerts, mini-statements, and screenshots of the payment or chat.',
          'Check for active remote-access apps on your phone and change banking/email passwords from a clean device.',
        ],
        avoid: [
          'Do not search Google for random "customer care" numbers — scammers run fake helpline ads.',
          'Do not pay anyone promising a "guaranteed recovery fee" to bring your money back.',
        ],
      },
      {
        id: 'older_debit',
        label: 'No — more than 24 hours ago',
        showEmergency1930: true,
        doNow: [
          'Still report on https://cybercrime.gov.in/ and call 1930 to log the financial fraud promptly.',
          'Submit a written unauthorized-transaction dispute with your bank branch or official online portal.',
        ],
        doNext: [
          'Collect full bank statements, UTR numbers, call logs, and chat screenshots.',
          'Review your account for recurring auto-pay mandates, unknown beneficiaries, or new cards issued.',
          'Update passwords and enable instant transaction alerts across all accounts.',
        ],
        avoid: [
          'Do not delay further or delete chat histories containing suspect contact details.',
          'Do not share your OTP, PIN, or full card number during any follow-up call.',
        ],
      },
    ],
  },
  {
    id: 'clicked_link',
    title: 'I Clicked a Suspicious Link',
    shortSummary: 'You tapped an SMS, email, or WhatsApp link you now think is fake.',
    triageQuestion: 'Did you enter any password, OTP, or banking details on that page?',
    options: [
      {
        id: 'entered_creds',
        label: 'Yes — I entered a password, OTP, or card info',
        showEmergency1930: true,
        doNow: [
          'Close the webpage immediately and disconnect from the site.',
          'Contact your bank fraud desk right away to lock the card, UPI, or net banking.',
          'Call 1930 if you notice any unauthorized debit or suspicious transaction alert.',
        ],
        doNext: [
          'Change the compromised password (and any reused password elsewhere) from a separate trusted device.',
          'Sign out of active sessions and turn on multi-factor authentication.',
          'Report the suspicious URL and sender screenshot at https://cybercrime.gov.in/.',
        ],
        avoid: [
          'Do not re-open the link to double-check it.',
          'Do not stay on the phone with anyone who claims they can "cancel" the leak using another OTP.',
        ],
      },
      {
        id: 'just_clicked',
        label: 'No — I only opened it and closed it',
        showEmergency1930: false,
        doNow: [
          'Close the browser tab and verify no unexpected file downloaded onto your device.',
          'Clear recent browser site data if you want peace of mind.',
        ],
        doNext: [
          'Block and report the sender in your SMS, email, or messaging app.',
          'Keep an eye on bank and email login alerts over the next few days.',
          'Report the phishing message on https://cybercrime.gov.in/ to help warn others.',
        ],
        avoid: [
          'Do not reply to the sender to confront them — replying confirms your number is active.',
          'Do not install any "security update" popup triggered by that website.',
        ],
      },
    ],
  },
  {
    id: 'digital_arrest_call',
    title: 'Threatened With "Digital Arrest" on Call',
    shortSummary: 'A caller posing as police, customs, or CBI demands you stay on video call.',
    triageQuestion: 'Have you shared money or installed a screen-sharing app?',
    options: [
      {
        id: 'paid_or_shared',
        label: 'Yes — I transferred money or installed an app',
        showEmergency1930: true,
        doNow: [
          'Hang up the call and turn on Airplane Mode immediately if a remote/screen-share app was installed.',
          'Use a trusted second phone to call 1930 and your bank’s fraud helpline right away.',
          'Uninstall any screen-sharing app and revoke unusual Accessibility permissions.',
        ],
        doNext: [
          'Reset banking and email passwords from a separate clean device.',
          'Save caller numbers, forged warrant PDFs, and payment receipts.',
          'File a formal report at https://cybercrime.gov.in/ and tell a trusted family member.',
        ],
        avoid: [
          'Do not send any "verification deposit" or "security bail" — real agencies never demand online deposits.',
          'Do not keep the call secret because the scammer threatened legal action for talking to family.',
        ],
      },
      {
        id: 'no_loss_yet',
        label: 'No — I have not paid or installed anything',
        showEmergency1930: false,
        doNow: [
          'End the call calmly right now. There is no legal procedure called "digital arrest" in India.',
          'Block the number and contact a trusted family member or your nearest police station directly if unsure.',
        ],
        doNext: [
          'Take screenshots of the caller ID, video profile, and any forged notice sent.',
          'Report the attempted impersonation at https://cybercrime.gov.in/.',
        ],
        avoid: [
          'Do not show your Aadhaar, PAN, bank balance, or home surroundings on camera.',
          'Do not stay isolated or remain on the video call to "prove your innocence".',
        ],
      },
    ],
  },
  {
    id: 'installed_apk',
    title: 'I Installed an Unknown APK / Remote App',
    shortSummary: 'An app sent over WhatsApp, SMS, or an unofficial website is on your phone.',
    triageQuestion: 'Are you seeing SMS alerts, screen flicker, or unexpected activity?',
    options: [
      {
        id: 'active_signs',
        label: 'Yes — seeing unusual alerts or unauthorized debits',
        showEmergency1930: true,
        doNow: [
          'Switch on Airplane Mode (turn off Wi-Fi and mobile data) immediately.',
          'From another phone, call 1930 and your bank to freeze online banking and cards.',
          'Photograph the suspicious app icon/name and sender chat before removing it.',
        ],
        doNext: [
          'Remove the app from Settings → Apps (revoke Device Admin / Accessibility access first if required).',
          'Run a built-in Play Protect scan and consider a backed-up factory reset if spyware persists.',
          'Change all important passwords from a clean device and report at https://cybercrime.gov.in/.',
        ],
        avoid: [
          'Do not type banking PINs or passwords on the suspect phone until it is cleaned.',
          'Do not reconnect to the internet while trying to locate or uninstall the rogue app.',
        ],
      },
      {
        id: 'no_signs_yet',
        label: 'No — I just installed it by mistake',
        showEmergency1930: false,
        doNow: [
          'Do not open the app or grant it SMS, Contacts, or Accessibility permissions.',
          'Uninstall the app immediately and turn off "Install unknown apps" for browsers and chat apps.',
        ],
        doNext: [
          'Check Settings → Permissions for any recently changed sensitive access.',
          'Run Google Play Protect (or your device’s built-in security scanner).',
          'Report the sender message and download link on https://cybercrime.gov.in/.',
        ],
        avoid: [
          'Do not download third-party "cleaner" apps promoted via popups or forwarded links.',
        ],
      },
    ],
  },
  {
    id: 'hacked_social',
    title: 'WhatsApp or Social Media Impersonated / Hacked',
    shortSummary: 'Scammers locked your account or cloned your profile to ask friends for money.',
    triageQuestion: 'Are you locked out, or is it a duplicate fake profile?',
    options: [
      {
        id: 'locked_out',
        label: 'I am locked out of my real account',
        showEmergency1930: true,
        doNow: [
          'Call or message close contacts via another channel warning them not to send money if asked.',
          'Use the official app’s recovery process (never an external link) to regain access.',
          'If any friend already sent money, help them call 1930 immediately.',
        ],
        doNext: [
          'Once recovered, sign out of all linked/unknown devices and turn on Two-Step Verification.',
          'Check linked email addresses and phone numbers for unauthorized edits.',
          'File a complaint at https://cybercrime.gov.in/ with screenshots and timestamps.',
        ],
        avoid: [
          'Do not pay online "account recovery agents" on social media.',
          'Do not share any 6-digit registration code or OTP with anyone claiming to help.',
        ],
      },
      {
        id: 'fake_clone',
        label: 'Someone created a duplicate fake profile',
        showEmergency1930: false,
        doNow: [
          'Post an alert on your real profile and message key contacts not to engage or transfer money.',
          'Screenshot the fake profile URL, bio, photos, and scam messages shared by friends.',
        ],
        doNext: [
          'Report the fake account directly through the platform’s impersonation report form.',
          'File a report at https://cybercrime.gov.in/ (and call 1930 if any contact lost money).',
        ],
        avoid: [
          'Do not transfer money to "test" the impersonator or engage in heated chats.',
        ],
      },
    ],
  },
  {
    id: 'otp_shared',
    title: 'I Shared an OTP or Banking Credentials',
    shortSummary: 'You gave an OTP, UPI PIN, card CVV, or password to a caller or fake page.',
    triageQuestion: 'Did you receive any debit alert or login notification afterward?',
    options: [
      {
        id: 'otp_alert_seen',
        label: 'Yes — I see a debit alert or unknown login',
        showEmergency1930: true,
        doNow: [
          'Call 1930 immediately with exact time, bank name, amount, and transaction ID (UTR/RRN).',
          'Call your bank’s official 24×7 fraud desk right away to freeze net banking, cards, and UPI.',
          'Use another clean device to change your email and banking passwords immediately.',
        ],
        doNext: [
          'File a formal report at https://cybercrime.gov.in/ and save the acknowledgement number.',
          'Sign out of all active sessions on email, UPI, and banking apps.',
          'Keep SMS alerts, call logs, and sender details preserved for bank and cyber cell verification.',
        ],
        avoid: [
          'Do not share a second OTP with anyone promising to "reverse" or "cancel" the transaction.',
          'Do not delete debit alert SMS messages or chat evidence.',
        ],
      },
      {
        id: 'otp_no_debit_yet',
        label: 'No — no debit or alert yet',
        showEmergency1930: true,
        doNow: [
          'Treat the credential as exposed: change your password/PIN right away from your official app.',
          'Temporarily disable online/international card transactions and lower daily UPI limits.',
          'Notify your bank fraud desk proactively if an OTP, CVV, or net-banking password was exposed.',
        ],
        doNext: [
          'Enable two-factor authentication using an authenticator app wherever available.',
          'Monitor bank SMS/email notifications closely for the next 7 days.',
          'Report the phishing call or website on https://cybercrime.gov.in/.',
        ],
        avoid: [
          'Do not wait for money to disappear before locking exposed banking channels.',
        ],
      },
    ],
  },
  {
    id: 'phone_suspicious',
    title: 'My Phone Is Behaving Suspiciously',
    shortSummary: 'Unexpected popups, overheating, battery drain, screen flicker, or strange SMS activity.',
    triageQuestion: 'Did you recently install an APK, remote-control app, or click an unknown prompt?',
    options: [
      {
        id: 'suspicious_recent_install',
        label: 'Yes — I installed an app or granted Accessibility access',
        showEmergency1930: true,
        doNow: [
          'Turn on Airplane Mode immediately (disable Wi-Fi and mobile data) to stop background control.',
          'From a separate trusted phone, call your bank and dial 1930 if any unauthorized debit occurred.',
          'Check Settings → Accessibility, Device Admin Apps, and Notification Access to revoke unknown apps.',
        ],
        doNext: [
          'Uninstall any unfamiliar app and run Google Play Protect / built-in security scanning.',
          'If suspicious behavior continues, back up personal photos and perform a factory reset.',
          'Reset banking and email passwords only from a clean device after securing the phone.',
        ],
        avoid: [
          'Do not open banking or UPI apps on a phone showing unexpected remote taps or overlays.',
        ],
      },
      {
        id: 'suspicious_general',
        label: 'No — just unusual battery drain or popups',
        showEmergency1930: false,
        doNow: [
          'Restart your phone in Safe Mode to check if third-party apps stop triggering popups.',
          'Open Settings → Apps sorted by recent install or data usage to remove unwanted apps.',
        ],
        doNext: [
          'Review SMS, Contacts, Microphone, and Camera permissions and revoke unnecessary access.',
          'Install pending operating-system security updates from official device Settings.',
          'Clear browser site notifications and pop-up permissions in your mobile browser.',
        ],
        avoid: [
          'Do not install random "RAM booster" or "virus cleaner" apps advertised through popups.',
        ],
      },
    ],
  },
];
