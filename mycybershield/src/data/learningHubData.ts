import type {
  CyberTipItem,
  LearningArticle,
  LearningHubCategory,
  LearningLevel,
  VideoLearningCard,
} from '../types/cybershield';

export const LEARNING_HUB_CATEGORIES: LearningHubCategory[] = [
  'Phishing Awareness',
  'Digital Arrest Scam Prevention',
  'Mobile Application Security',
  'Online Banking Safety',
  'Password Protection',
  'Social Media Security',
  'Identity Theft Prevention',
  'Safe Internet Practices',
];

export const LEARNING_LEVELS: LearningLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const HUB_ASSETS = {
  phishing: '/src/assets/images/cybercrime_phishing_lab_1798375255250.jpg',
  phishingVectors: '/src/assets/images/cybercrime_phishing_lab_1798375255250.jpg',
  phishingCompare: '/src/assets/images/cybercrime_phishing_lab_1798375255250.jpg',
  digitalArrest: '/src/assets/images/cybercrime_arrest_scam_1798375254617.jpg',
  digitalArrestGuide: '/src/assets/images/cybercrime_arrest_scam_1798375254617.jpg',
  maliciousApp: '/src/assets/images/cybercrime_mobile_forensics_1798375255010.jpg',
  maliciousAppAnatomy: '/src/assets/images/cybercrime_mobile_forensics_1798375255010.jpg',
  fakeAppVsReal: '/src/assets/images/cybercrime_mobile_forensics_1798375255010.jpg',
  onlineBanking: '/src/assets/images/cybercrime_dept_hero_1798375254413.jpg',
  passwordVault: '/src/assets/images/cybercrime_security_audit_1798375253135.jpg',
  socialMedia: '/src/assets/images/cybercrime_briefing_hub_1798375256352.jpg',
  identityTheft: '/src/assets/images/cybercrime_phishing_lab_1798375255250.jpg',
  safeInternet: '/src/assets/images/cybercrime_briefing_hub_1798375256352.jpg',
} as const;

export const LEARNING_HUB_ARTICLES: LearningArticle[] = [
  {
    id: 'guide-url-anatomy',
    title: 'How to Read Any Web Link Before Clicking',
    category: 'Phishing Awareness',
    readMinutes: 4,
    level: 'Beginner',
    thumbnail: HUB_ASSETS.phishingCompare,
    thumbnailAlt: 'Illustration comparing legitimate and deceptive email links',
    summary:
      'Break down web addresses in seconds so fake bank, parcel, and bill-payment links can never fool you.',
    sections: [
      {
        heading: 'Why scammers hide behind long web addresses',
        paragraphs: [
          'A web address works a bit like a building address — the part right before the first single slash tells you who truly owns the website. Scammers count on people reading only the first familiar word and tapping quickly on a phone screen.',
          'For example, a link that starts with "mybank.secure-update" might look trustworthy at a glance, yet if it ends in ".example-alert.xyz", the entire website belongs to whoever bought "example-alert.xyz".',
        ],
      },
      {
        heading: 'The 10-second right-to-left check',
        paragraphs: [
          'Find the first single slash `/` after `https://`. Look at the two words just to its left (or three words for `.gov.in` and `.co.in`). That is the real website owner. Check carefully for swapped letters like the number `0` instead of `o`, or `rn` replacing `m`.',
          'Shortened links hide the real address completely. Whenever an urgent SMS or WhatsApp text asks you to click a short link to "stop account lock", open your bank’s official app yourself instead of tapping the message.',
        ],
      },
    ],
    practicalExample: {
      title: 'Electricity bill disconnect SMS',
      scenario:
        'An SMS warns: "Power will be cut tonight at 9 PM. Update bill at https://ebill.pay-now.utility-help.xyz/login."',
      lesson:
        'Reading right-to-left before `/login`, the real owner is `utility-help.xyz`, not your electricity board. Always pay through your official utility app or bookmarked portal.',
    },
    keyTakeaways: [
      'Read domains right-to-left starting directly before the first single slash `/`.',
      'Subdomains like `bank.secure.example-login.xyz` belong to `example-login.xyz`, never the bank.',
      'Hover (desktop) or long-press (mobile) to inspect the actual destination before opening any link.',
    ],
    checklist: [
      'Confirm both HTTPS and exact spelling of the real domain name.',
      'Watch for digits replacing letters (`0` for `o`, `1` for `l`).',
      'Ignore links inside unsolicited urgent SMS, email, or WhatsApp notices.',
    ],
    recommendedRoute: 'phishing',
    recommendedLabel: 'Practice in Phishing Lab',
  },
  {
    id: 'guide-phishing-channels',
    title: 'Spotting Phishing on SMS, WhatsApp, and QR Codes',
    category: 'Phishing Awareness',
    readMinutes: 5,
    level: 'Intermediate',
    thumbnail: HUB_ASSETS.phishingVectors,
    thumbnailAlt: 'Abstract visual of multiple phishing channels including email, SMS, and QR codes',
    summary:
      'Modern phishing moves beyond email into voice calls, WhatsApp documents, and fake QR codes disguised as refunds.',
    sections: [
      {
        heading: 'How scams adapt to mobile habits',
        paragraphs: [
          'People often ignore spam emails, so scammers shift to channels that feel personal and urgent — SMS alerts, WhatsApp messages with PDF attachments, and phone calls claiming your card or SIM will stop working within hours.',
          'Another growing trick is QR-code phishing ("quishing"). Scammers send a QR code claiming you will receive cashback, a buyer’s advance, or a parcel refund when you scan it. In reality, scanning a QR code and entering a PIN always sends money out.',
        ],
      },
      {
        heading: 'Pause when urgency replaces logic',
        paragraphs: [
          'Nearly every phishing message mixes three ingredients: fear (account blocked, legal fine, parcel held), a tiny deadline (within 30 minutes), and a single convenient action (click here, scan this, call this number). Stopping for two minutes breaks the spell.',
        ],
      },
    ],
    practicalExample: {
      title: 'Online marketplace buyer QR trick',
      scenario:
        'A buyer messages saying they want to pay ₹8,000 immediately and sends a QR code asking you to scan and enter your UPI PIN to "accept the payment".',
      lesson:
        'You never enter a UPI PIN or scan a QR code to receive money. Entering a PIN only authorizes money leaving your account.',
    },
    keyTakeaways: [
      'Scammers use SMS, WhatsApp PDFs, voice calls, and QR codes — not just email.',
      'Scanning a QR code and entering a PIN sends money; it never receives money.',
      'Verify every urgent claim independently using an official app or saved phone number.',
    ],
    checklist: [
      'Treat countdown deadlines ("within 2 hours") as an immediate warning sign.',
      'Never scan QR codes sent by strangers promising refunds or payments.',
      'Call your bank or family member using a saved number before acting.',
    ],
    recommendedRoute: 'ai-detector',
    recommendedLabel: 'Check a Message Safely',
  },
  {
    id: 'guide-digital-arrest-facts',
    title: 'Understanding Digital Arrest Scams: Facts vs. Fiction',
    category: 'Digital Arrest Scam Prevention',
    readMinutes: 5,
    level: 'Beginner',
    thumbnail: HUB_ASSETS.digitalArrestGuide,
    thumbnailAlt: 'Calm guide illustration representing protection from fake authority video calls',
    summary:
      'Why scammers combine fake parcel notices, forged PDF warrants, and video-call uniforms — and the simple legal facts that keep you safe.',
    sections: [
      {
        heading: 'What "Digital Arrest" really means',
        paragraphs: [
          'In a digital arrest scam, callers pretend to be officers from police, customs, narcotics, CBI, or a court. They tell you an illegal parcel, SIM card, or bank account was linked to your ID and order you to stay on a video call so they can "interrogate" or "monitor" you.',
          'Here is the most important truth: there is no legal procedure called "digital arrest" in India. Real authorities never conduct arrests over WhatsApp, Skype, or Zoom, and they never ask citizens to transfer money into a "safe verification account".',
        ],
      },
      {
        heading: 'Why isolation is the scammer’s strongest weapon',
        paragraphs: [
          'Scammers warn victims not to hang up and not to tell their spouse, children, or friends because "the case is confidential". That rule exists solely to stop a loved one from pointing out that the call is fake. Breaking silence immediately ends the scam.',
        ],
      },
    ],
    practicalExample: {
      title: 'The fake international courier parcel',
      scenario:
        'An automated call claims a parcel in your name was seized at customs. You are transferred to a "police officer" in uniform on video who emails a PDF arrest warrant and asks for a "refundable clearance deposit".',
      lesson:
        'Forcing secrecy and asking for an online deposit prove it is a scam. Hang up immediately, call a trusted family member, and report the caller at cybercrime.gov.in.',
    },
    keyTakeaways: [
      'No law enforcement agency performs arrests or interrogations over private video calls.',
      'Genuine investigations never demand transfers into "safe" or "verification" accounts.',
      'Scammers rely heavily on keeping you frightened and isolated from family members.',
    ],
    checklist: [
      'Hang up calmly whenever a caller threatens instant arrest over phone or video.',
      'Call a trusted family member or your local police station directly to verify.',
      'Save caller numbers, forged PDFs, and screenshots before blocking.',
    ],
    recommendedRoute: 'digital-arrest',
    recommendedLabel: 'Try Call Simulation',
  },
  {
    id: 'guide-screen-sharing-risks',
    title: 'Why You Should Never Screen-Share During Support Calls',
    category: 'Digital Arrest Scam Prevention',
    readMinutes: 4,
    level: 'Intermediate',
    thumbnail: HUB_ASSETS.digitalArrest,
    thumbnailAlt: 'Security shield protecting a smartphone screen from remote takeover',
    summary:
      'Learn how fake support agents and impersonated officers abuse remote-access apps to capture banking OTPs and passwords in real time.',
    sections: [
      {
        heading: 'What happens when you share your screen',
        paragraphs: [
          'Remote support tools are designed for IT technicians you already trust. When a stranger on a phone call talks you into installing one, they can watch every notification that pops up — including banking OTPs, account balances, and typed PINs — and in some modes even tap buttons on your phone.',
        ],
      },
      {
        heading: 'Red flags during any unsolicited call',
        paragraphs: [
          'Neither banks, courier companies, electricity boards, nor police departments ask callers to install remote-control apps or share a 9-digit connection code. If a caller asks you to download an app "to fix KYC", "process a refund", or "verify your device", end the call right away.',
        ],
      },
    ],
    practicalExample: {
      title: 'Refund helper asking for a quick app download',
      scenario:
        'A caller offering a ₹1,200 refund asks you to install a remote-support app and open your banking app to "confirm the refund arrived".',
      lesson:
        'Opening your banking app while sharing your screen lets the caller see your balance and intercept OTPs to make a much larger transfer.',
    },
    keyTakeaways: [
      'Remote support apps expose incoming OTP banners, balances, and typed credentials.',
      'Legitimate banks and government agencies never ask citizens to install screen-sharing tools.',
      'Turn on Airplane Mode immediately if you realize a stranger has remote access.',
    ],
    checklist: [
      'End any unsolicited call requesting screen-sharing or remote-desk software.',
      'Uninstall unfamiliar remote tools immediately and revoke Accessibility permissions.',
      'Change banking and email passwords from a separate clean device after exposure.',
    ],
    recommendedRoute: 'reporting',
    recommendedLabel: 'Open Emergency Guide',
  },
  {
    id: 'guide-mobile-permissions',
    title: 'Auditing Mobile App Permissions in 3 Minutes',
    category: 'Mobile Application Security',
    readMinutes: 4,
    level: 'Beginner',
    thumbnail: HUB_ASSETS.maliciousAppAnatomy,
    thumbnailAlt: 'Clean diagram illustrating mobile app permissions and data protection layers',
    summary:
      'A plain-English guide to stopping calculators, flashlights, and fake utilities from quietly reading your SMS OTPs, contacts, and screen.',
    sections: [
      {
        heading: 'Match every permission to the app’s real job',
        paragraphs: [
          'Think of phone permissions like keys to rooms in your house. A navigation app reasonably asks for Location while you drive. A calculator only needs to do math — it has no reason to read your Contacts, SMS messages, or microphone.',
          'Whenever an app asks for access that does not match what it does, tap "Don’t allow" or switch it to "Only while using the app".',
        ],
      },
      {
        heading: 'Two high-risk permissions to guard strictly',
        paragraphs: [
          'SMS permission lets an app read incoming bank alerts and OTP codes. Accessibility Services (built to help users with disabilities) lets an app read text inside other apps and tap buttons automatically. Unknown utility apps must never receive either permission.',
        ],
      },
    ],
    practicalExample: {
      title: 'A wedding invitation `.apk` sent in a group chat',
      scenario:
        'A message from an unknown number shares "Wedding_Card.apk" instead of a normal photo or PDF, and your phone warns that it comes from an unknown source.',
      lesson:
        'Real invitations are images or PDFs — never installable `.apk` files. Fake `.apk` files often hide spyware that reads OTPs and steals banking access.',
    },
    keyTakeaways: [
      'Always match requested permissions to the app’s actual core purpose.',
      'Avoid enabling Accessibility Services or "Display over other apps" for unknown tools.',
      'Never install `.apk` files forwarded via WhatsApp, SMS, or unsolicited emails.',
    ],
    checklist: [
      'Review SMS, Contacts, Call Log, and Accessibility access in Settings monthly.',
      'Uninstall unused apps and disable "Install unknown apps" for browsers and chat tools.',
      'Keep built-in Google Play Protect or device security scanning turned on.',
    ],
    recommendedRoute: 'malicious-apps',
    recommendedLabel: 'Try App Permission Lab',
  },
  {
    id: 'guide-spot-clone-apps',
    title: 'How to Spot Fake and Clone Apps Before Installing',
    category: 'Mobile Application Security',
    readMinutes: 5,
    level: 'Advanced',
    thumbnail: HUB_ASSETS.fakeAppVsReal,
    thumbnailAlt: 'Side-by-side illustration comparing an official verified app with a lookalike clone',
    summary:
      'Go beyond app icons and star ratings to verify developer names, download counts, reviews, and official store links.',
    sections: [
      {
        heading: 'Why lookalike apps fool careful shoppers',
        paragraphs: [
          'Fake banking, loan, and government-service apps copy the real logo and slightly tweak the title — for instance, adding words like "Fast KYC" or "Instant Support". They can even buy short bursts of fake five-star reviews to appear trustworthy.',
        ],
      },
      {
        heading: 'Four quick checks on any app listing',
        paragraphs: [
          'First, navigate to the official bank or government website and follow its own link to the app store. Second, read the developer name carefully (an official bank app is published by the bank itself, not a personal account). Third, read the newest one-star reviews to spot complaints about hidden fees or stolen data. Fourth, watch for apps promising instant loans with zero documentation.',
        ],
      },
    ],
    practicalExample: {
      title: 'Two apps with nearly identical bank logos',
      scenario:
        'Searching your app store shows one app with 50M+ downloads published by the bank’s legal corporate name, and another with 1,000 downloads published by "Quick Help Tools Studio".',
      lesson:
        'Always install only the official publisher’s listing and verify the link from the bank’s genuine website whenever unsure.',
    },
    keyTakeaways: [
      'Open official app store links directly from the organization’s real website.',
      'Verify the exact developer/publisher name, download history, and update notes.',
      'Check critical 1-star reviews — real victims often warn others early.',
    ],
    checklist: [
      'Never install banking or loan apps from ads or forwarded chat links.',
      'Confirm the developer name matches the official legal organization.',
      'Uninstall any app that requests unusual permissions right after launch.',
    ],
    recommendedRoute: 'malicious-apps',
    recommendedLabel: 'Play Spot-the-Fake Game',
  },
  {
    id: 'guide-otp-financial-safety',
    title: 'Protecting OTPs, UPI, and Everyday Online Banking',
    category: 'Online Banking Safety',
    readMinutes: 4,
    level: 'Beginner',
    thumbnail: HUB_ASSETS.onlineBanking,
    thumbnailAlt: 'Frosted glass bank card protected by a glowing cyan shield and lock icon',
    summary:
      'Simple daily rules that protect your UPI, debit cards, and net banking from unauthorized transfers and fake refund traps.',
    sections: [
      {
        heading: 'One golden rule for UPI and cards',
        paragraphs: [
          'Your OTP, UPI PIN, ATM PIN, and card CVV exist only to approve money leaving your account or to confirm sensitive account changes. No bank employee, buyer, delivery driver, or government official ever needs those numbers to send you money or "verify" your account.',
        ],
      },
      {
        heading: 'Build quiet safety nets in your banking app',
        paragraphs: [
          'Most banking apps let you set lower daily limits for online shopping and contactless card taps, turn off international payments when you are not traveling, and turn on instant SMS plus email transaction alerts. Small limits shrink the damage if a card number is ever exposed.',
        ],
      },
    ],
    practicalExample: {
      title: 'The "accidental wrong transfer" phone call',
      scenario:
        'A stranger calls claiming they accidentally sent ₹5,000 to your UPI and sends a fake SMS alert asking you to hurry and transfer it back to a different number.',
      lesson:
        'Never trust an SMS text alone. Open your official bank app directly to verify your real balance before sending anything back.',
    },
    keyTakeaways: [
      'You never need to enter a PIN or share an OTP to receive money.',
      'Enable instant SMS and email transaction alerts for every bank account.',
      'Set lower daily transfer limits on cards used for everyday online purchases.',
    ],
    checklist: [
      'Save your bank’s official fraud helpline number before an emergency happens.',
      'Disable international and unused card features inside your banking app.',
      'Review recent statements weekly for unfamiliar small test charges.',
    ],
    recommendedRoute: 'reporting',
    recommendedLabel: 'View 1930 Recovery Plan',
  },
  {
    id: 'guide-recovery-first-hour',
    title: 'The First-Hour Recovery Playbook After a Scam',
    category: 'Online Banking Safety',
    readMinutes: 6,
    level: 'Advanced',
    thumbnail: HUB_ASSETS.onlineBanking,
    thumbnailAlt: 'Protected digital payment card symbolizing rapid banking fraud recovery',
    summary:
      'Step-by-step priorities for Indian citizens to freeze compromised accounts, call 1930, preserve proof, and file officially.',
    sections: [
      {
        heading: 'Why speed matters in financial fraud',
        paragraphs: [
          'After an unauthorized transfer, scammers often move funds quickly across multiple accounts. Calling your bank’s official fraud desk and dialing 1930 immediately gives cyber cells the best possible window to alert banks and place liens on suspect accounts.',
        ],
      },
      {
        heading: 'Keep evidence neat without sharing secrets',
        paragraphs: [
          'Do not delete chat threads or call logs out of anger or embarrassment. Save screenshots showing the sender details, exact date and time, transaction reference (UTR / RRN), and amount debited before filing your official report on cybercrime.gov.in.',
        ],
      },
    ],
    practicalExample: {
      title: 'Unauthorized card charge alert at midnight',
      scenario:
        'You receive an SMS alert for an online charge you did not make while asleep.',
      lesson:
        'Immediately lock the card in your banking app, call the official number on the back of your card, dial 1930, and file online at cybercrime.gov.in the same day.',
    },
    keyTakeaways: [
      'Speed matters most for stopping or tracing unauthorized bank transfers.',
      'Preserve URLs, UTR numbers, screenshots, and caller IDs without deleting chats.',
      'Inform trusted family members so secondary impersonation calls cannot target them.',
    ],
    checklist: [
      'Contact your bank’s fraud desk and dial 1930 right away.',
      'File officially at cybercrime.gov.in and store your acknowledgement number.',
      'Change passwords and revoke active sessions from a separate clean device.',
    ],
    recommendedRoute: 'reporting',
    recommendedLabel: 'Open 1930 Action Plan',
  },
  {
    id: 'guide-strong-passphrases',
    title: 'Strong Passphrases, Password Managers, and 2FA',
    category: 'Password Protection',
    readMinutes: 5,
    level: 'Beginner',
    thumbnail: HUB_ASSETS.passwordVault,
    thumbnailAlt: 'Smoked glass padlock with a glowing cryptographic key representing strong password protection',
    summary:
      'Replace easy-to-guess reused passwords with memorable passphrases and simple two-step verification that blocks account takeovers.',
    sections: [
      {
        heading: 'Why long beats complicated',
        paragraphs: [
          'Many people rely on short words like "Ravi@1990" across ten websites. If even one shopping site suffers a data leak, attackers automatically test that same password on your email and banking accounts.',
          'A passphrase made of four unrelated words (14+ characters) is far harder for computers to guess and much easier for humans to remember. For dozens of accounts, a trusted password manager keeps every login unique automatically.',
        ],
      },
      {
        heading: 'Add a second lock with 2FA or passkeys',
        paragraphs: [
          'Even if a password leaks, two-factor authentication (2FA) requires a second proof — like a rotating 6-digit code in an authenticator app or a phone biometric passkey — stopping strangers from signing in from another city.',
        ],
      },
    ],
    practicalExample: {
      title: 'Why email needs your strongest lock',
      scenario:
        'A hacker guesses the password you reused on your primary email account.',
      lesson:
        'With email access, an attacker can click "Forgot Password" on banking, shopping, and social apps. Always give your primary email a unique passphrase plus authenticator-app 2FA.',
    },
    keyTakeaways: [
      'Never reuse the same password between email, banking, and everyday shopping sites.',
      'Use long passphrases (4+ unrelated words) or a reputable password manager.',
      'Enable authenticator-app 2FA or passkeys on your most important accounts.',
    ],
    checklist: [
      'Protect your primary email account with a unique password and 2FA first.',
      'Remove personal birthdates, names, or "123456" patterns from logins.',
      'Store backup recovery codes safely offline away from public cloud folders.',
    ],
    recommendedRoute: 'quiz',
    recommendedLabel: 'Take Password Safety Quiz',
  },
  {
    id: 'guide-social-account-shield',
    title: 'Locking Down WhatsApp, Instagram, and Social Profiles',
    category: 'Social Media Security',
    readMinutes: 4,
    level: 'Intermediate',
    thumbnail: HUB_ASSETS.socialMedia,
    thumbnailAlt: 'Frosted glass profile icon wrapped inside protective glowing privacy rings',
    summary:
      'Prevent account hijacks, fake clone profiles asking friends for money, and accidental oversharing of personal details.',
    sections: [
      {
        heading: 'Stop account takeovers before they start',
        paragraphs: [
          'WhatsApp and social apps offer free Two-Step Verification in Settings. Turning on a private 6-digit PIN stops scammers from moving your account to another phone even if they somehow trick you into reading out an SMS code.',
          'Also check "Linked Devices" or "Where You’re Logged In" once a month and sign out of any laptop or phone you do not recognize.',
        ],
      },
      {
        heading: 'Protect your privacy from clone scams',
        paragraphs: [
          'Public profiles displaying full family details, phone numbers, and travel plans make it easy for scammers to build convincing fake accounts and message your friends for "emergency medical money". Setting profile visibility to Friends/Contacts only sharply reduces that risk.',
        ],
      },
    ],
    practicalExample: {
      title: 'A friend messaging urgently for money',
      scenario:
        'A newly created profile using your cousin’s photo messages asking for an urgent ₹10,000 transfer because their phone is broken.',
      lesson:
        'Always verify money requests with a direct voice call to the friend’s previously saved phone number before transferring a single rupee.',
    },
    keyTakeaways: [
      'Turn on Two-Step Verification in WhatsApp, Instagram, Facebook, and email.',
      'Restrict who can view your profile photo, contact number, and friends list.',
      'Verify any friend’s "urgent money" text with a direct voice call to their saved number.',
    ],
    checklist: [
      'Enable Two-Step Verification on WhatsApp with a private PIN you never share.',
      'Review linked/logged-in devices monthly and remove unfamiliar sessions.',
      'Hide your phone number and birth year from public social profiles.',
    ],
    recommendedRoute: 'reporting',
    recommendedLabel: 'Report Impersonation Guide',
  },
  {
    id: 'guide-identity-theft-shield',
    title: 'Preventing Identity Theft and Document Misuse',
    category: 'Identity Theft Prevention',
    readMinutes: 5,
    level: 'Intermediate',
    thumbnail: HUB_ASSETS.identityTheft,
    thumbnailAlt: 'Abstract glass identity card secured inside a geometric frame',
    summary:
      'Practical steps to protect ID copies, spot SIM-swap warning signs, and prevent scammers from misusing your name for loans or accounts.',
    sections: [
      {
        heading: 'Share ID documents with purpose and masks',
        paragraphs: [
          'Scammers collect photos of ID cards left in hotel desks, random Telegram/WhatsApp groups, or shady job-application forms. Whenever a masked version of an ID is legally accepted, share the masked copy and write the purpose and date lightly across the photocopy or PDF.',
        ],
      },
      {
        heading: 'Recognize SIM-swap warning signs early',
        paragraphs: [
          'If your phone suddenly loses mobile signal for no reason — while everyone around you has normal reception — contact your telecom provider from another phone immediately. Attackers occasionally trick operators into issuing a duplicate SIM to receive your bank OTPs.',
        ],
      },
    ],
    practicalExample: {
      title: 'Hotel check-in and online loan forms',
      scenario:
        'A website claiming to offer a zero-interest loan asks you to upload unmasked front-and-back photos of all your identity cards before telling you the lender’s name.',
      lesson:
        'Never upload sensitive IDs to unverified forms or forwarded links. Verify the lender directly through official regulatory listings first.',
    },
    keyTakeaways: [
      'Use masked ID copies where accepted and note purpose + date on photocopies.',
      'Treat sudden, unexplained loss of mobile signal as a possible SIM-swap alert.',
      'Check email and credit alerts periodically for unfamiliar loan inquiries.',
    ],
    checklist: [
      'Avoid storing plain photos of sensitive ID cards inside shared chat groups.',
      'Never post boarding passes, ID cards, or bank cheques on social media.',
      'Contact your telecom carrier quickly if your SIM loses signal unexpectedly.',
    ],
    recommendedRoute: 'reporting',
    recommendedLabel: 'View Identity Theft Steps',
  },
  {
    id: 'guide-safe-internet-habits',
    title: 'Everyday Safe Internet Practices for the Whole Family',
    category: 'Safe Internet Practices',
    readMinutes: 4,
    level: 'Beginner',
    thumbnail: HUB_ASSETS.safeInternet,
    thumbnailAlt: 'Crystal globe encircled by thin glowing cyan protection rings',
    summary:
      'Five calm habits — updates, public Wi-Fi care, backups, private browsing hygiene, and family talks — that block most everyday threats.',
    sections: [
      {
        heading: 'Updates close open doors quietly',
        paragraphs: [
          'Software updates are not just visual tweaks. Phone and browser updates regularly fix security flaws that scammers actively exploit. Turning on automatic updates protects seniors and busy family members effortlessly without needing technical skills.',
        ],
      },
      {
        heading: 'Be cautious on free public Wi-Fi',
        paragraphs: [
          'Free Wi-Fi at cafés, stations, or airports is fine for checking transit schedules or reading news, but avoid logging into online banking or entering card numbers on open public networks. Switch to your mobile data for financial tasks.',
        ],
      },
    ],
    practicalExample: {
      title: 'Protecting parents and elders with one monthly check',
      scenario:
        'Older family members often receive the highest number of fake bank, pension, and courier messages.',
      lesson:
        'Spending 10 minutes once a month updating their phones, enabling spam filters, and reminding them that "nobody arrests on video call" builds lasting household defense.',
    },
    keyTakeaways: [
      'Enable automatic operating system and web browser updates on every device.',
      'Use mobile data rather than open public Wi-Fi for banking and shopping.',
      'Keep offline or cloud backups of important family photos and documents.',
    ],
    checklist: [
      'Set a strong screen lock (PIN or biometric) on every family smartphone.',
      'Avoid plugging unknown USB cables or public charging ports into unlocked phones.',
      'Talk openly at home so family members ask before acting on urgent texts.',
    ],
    recommendedRoute: 'quiz',
    recommendedLabel: 'Test Your Habits in Quiz',
  },
  {
    id: 'guide-quishing-awareness',
    title: 'QR Code Phishing (Quishing): Inspect Before Scanning',
    category: 'Phishing Awareness',
    readMinutes: 4,
    level: 'Beginner',
    thumbnail: HUB_ASSETS.phishingVectors,
    thumbnailAlt: 'Illustration showing safe inspection of QR codes and payment links',
    summary:
      'Learn how fake refund QR codes and tampered public stickers redirect victims to malicious websites or UPI payment screens.',
    sections: [
      {
        heading: 'What makes QR codes risky?',
        paragraphs: [
          'Unlike typed web addresses, humans cannot read a QR code with their eyes. Scammers exploit this blind spot by placing sticker overlays on parking meters, restaurant menus, or posters, and by sending fake "cashback" or "buyer advance" QR codes over chat apps.',
          'Some malicious QR codes open lookalike login websites that steal banking passwords; others encode a `upi://pay` request that tries to debit your account when you enter your UPI PIN.',
        ],
      },
      {
        heading: 'Two golden rules for QR safety',
        paragraphs: [
          'First: you NEVER scan a QR code or enter a UPI PIN to receive money or a refund. Entering a PIN strictly authorizes outgoing payment. Second: always preview the decoded URL inside your camera or CyberShield QR Analyser before tapping.',
        ],
      },
    ],
    practicalExample: {
      title: 'Sticker pasted over a public payment QR',
      scenario:
        'At a busy shop or parking stand, a slightly crooked sticker sits directly on top of the printed QR board and shows a different recipient name after scanning.',
      lesson:
        'Pause and verify the exact payee name displayed on screen with the merchant before typing your UPI PIN.',
    },
    keyTakeaways: [
      'Never scan a QR code to receive refunds, prizes, or marketplace payments.',
      'Check for pasted sticker overlays on public QR stands and confirm the payee name.',
      'Use CyberShield’s QR / Quishing Analyser to inspect suspicious QR images offline.',
    ],
    checklist: [
      'Verify the decoded root domain before visiting any URL from a QR code.',
      'Reject any request asking for a UPI PIN to "accept incoming money".',
      'Be cautious of QR codes emailed inside unexpected PDF attachments.',
    ],
    recommendedRoute: 'ai-detector',
    recommendedLabel: 'Open QR / Quishing Analyser',
  },
  {
    id: 'guide-social-engineering',
    title: 'Recognizing Social Engineering & Manipulation Tactics',
    category: 'Safe Internet Practices',
    readMinutes: 5,
    level: 'Intermediate',
    thumbnail: HUB_ASSETS.safeInternet,
    thumbnailAlt: 'Visual illustrating calm decision-making against online manipulation',
    summary:
      'Most cyber scams exploit human emotions—urgency, fear, greed, or helpfulness—rather than breaking computer software.',
    sections: [
      {
        heading: 'How psychological triggers replace technical hacking',
        paragraphs: [
          'Social engineering works by rushing you out of calm thinking. Scammers pretend to be authority figures (police, bank managers, IT support), close contacts in distress, or prize/job recruiters offering effortless rewards.',
          'Whenever someone insists you "must act in 15 minutes" or "must not tell your family", recognize that pressure itself is the primary red flag.',
        ],
      },
      {
        heading: 'Breaking the spell in 30 seconds',
        paragraphs: [
          'Slow down, end the call or close the message, and switch to an independent channel you trust (the official app, the number on the back of your card, or a quick phone call to a family member).',
        ],
      },
    ],
    practicalExample: {
      title: 'Emergency message from an unknown number claiming to be a friend',
      scenario:
        'A WhatsApp message uses a relative’s photo and asks for an urgent UPI transfer for hospital bills from a "temporary new phone".',
      lesson:
        'Always call the relative’s previously saved phone number directly before sending any money.',
    },
    keyTakeaways: [
      'Urgency, authority threats, secrecy demands, and too-good-to-be-true rewards are manipulation cues.',
      'Verify surprising requests using a separate trusted phone number or official app.',
      'Anyone can be targeted — talking calmly about scams protects the entire household.',
    ],
    checklist: [
      'Pause whenever a message mixes fear or excitement with a tight deadline.',
      'Never let callers isolate you from speaking to family or your bank.',
      'Report impersonation attempts and save screenshots before blocking.',
    ],
    recommendedRoute: 'digital-arrest',
    recommendedLabel: 'Try Digital Arrest Simulator',
  },
];

export const CYBER_TIPS_OF_THE_DAY: CyberTipItem[] = [
  {
    id: 'tip-upi-pin',
    category: 'Online Banking Safety',
    title: 'UPI PIN is only for sending money',
    tip: 'If anyone asks you to scan a QR code or enter your UPI PIN to receive a refund, prize, or payment, it is a scam.',
    actionStep: 'Close the request immediately — real incoming payments need zero PIN entry.',
  },
  {
    id: 'tip-digital-arrest',
    category: 'Digital Arrest Scam Prevention',
    title: 'There is no "Digital Arrest" in India',
    tip: 'Police, CBI, ED, and customs never arrest citizens on video calls or ask for money to prove innocence.',
    actionStep: 'Hang up calmly and talk to a trusted family member or local police station.',
  },
  {
    id: 'tip-read-domain',
    category: 'Phishing Awareness',
    title: 'Read links right-to-left before tapping',
    tip: 'In `bank.alert.fake-site.xyz`, the real owner is `fake-site.xyz`, not the bank name written earlier.',
    actionStep: 'Open your official app directly instead of tapping urgent links in SMS.',
  },
  {
    id: 'tip-no-apk',
    category: 'Mobile Application Security',
    title: 'Never install `.apk` files from chat apps',
    tip: 'Scammers disguise spyware as wedding cards, electricity bills, courier trackers, and bank KYC updates.',
    actionStep: 'Use only official app stores and keep "Install unknown apps" switched off.',
  },
  {
    id: 'tip-golden-hour',
    category: 'Online Banking Safety',
    title: 'Remember 1930 for financial fraud',
    tip: 'Calling 1930 right after an unauthorized bank or UPI debit gives cyber cells the best chance to freeze funds.',
    actionStep: 'Save 1930 in your contacts and bookmark cybercrime.gov.in today.',
  },
  {
    id: 'tip-email-2fa',
    category: 'Password Protection',
    title: 'Lock your primary email first',
    tip: 'Whoever controls your email can reset passwords on almost every other account linked to it.',
    actionStep: 'Give your email a unique passphrase and enable Two-Step Verification.',
  },
  {
    id: 'tip-whatsapp-pin',
    category: 'Social Media Security',
    title: 'Turn on WhatsApp Two-Step Verification',
    tip: 'A private 6-digit PIN prevents strangers from taking over your WhatsApp even if they obtain an SMS code.',
    actionStep: 'Open WhatsApp Settings → Account → Two-step verification to enable it.',
  },
  {
    id: 'tip-public-wifi',
    category: 'Safe Internet Practices',
    title: 'Skip banking on open public Wi-Fi',
    tip: 'Unsecured café or station networks make it easier for nearby snoops or fake hotspots to intercept traffic.',
    actionStep: 'Switch to your mobile data whenever logging into banks or paying online.',
  },
  {
    id: 'tip-masked-id',
    category: 'Identity Theft Prevention',
    title: 'Use masked IDs when permitted',
    tip: 'Limiting full unmasked ID photos reduces the risk of scammers misusing copies for fake SIMs or loans.',
    actionStep: 'Note the date and purpose across photocopies or PDFs before sharing.',
  },
];

export const VIDEO_LEARNING_CARDS: VideoLearningCard[] = [
  {
    id: 'vid-cyberdost-digital-arrest',
    title: 'Digital Arrest Scams Explained by CyberDost (I4C)',
    category: 'Digital Arrest Scam Prevention',
    duration: 'Short Series',
    source: 'CyberDost I4C · Official MHA Channel',
    summary:
      'Watch official public awareness clips explaining how fake police and customs video calls operate and how to respond safely.',
    thumbnail: HUB_ASSETS.digitalArrestGuide,
    thumbnailAlt: 'Preview visual for digital arrest awareness videos',
    url: 'https://www.youtube.com/results?search_query=CyberDost+I4C+digital+arrest+scam+awareness',
    ctaLabel: 'Watch Videos',
  },
  {
    id: 'vid-rbi-upi-safety',
    title: 'RBI Kehta Hai: Safe UPI & Digital Banking Habits',
    category: 'Online Banking Safety',
    duration: 'Campaign Portal',
    source: 'Reserve Bank of India (RBI)',
    summary:
      'Official multilingual videos and awareness spots covering OTP privacy, QR scams, card safety, and reporting unauthorized debits.',
    thumbnail: HUB_ASSETS.onlineBanking,
    thumbnailAlt: 'Preview visual for RBI Kehta Hai safe banking awareness portal',
    url: 'https://rbikehtahai.rbi.org.in/',
    ctaLabel: 'Visit Video Portal',
  },
  {
    id: 'vid-cyberdost-apk-phishing',
    title: 'Fake APK Links & Phishing Fraud Alerts',
    category: 'Mobile Application Security',
    duration: 'Short Clips',
    source: 'CyberDost I4C · Official Channel',
    summary:
      'See real examples of malicious `.apk` attachments sent on WhatsApp, fake KYC links, and practical steps to keep your phone safe.',
    thumbnail: HUB_ASSETS.maliciousAppAnatomy,
    thumbnailAlt: 'Preview visual for malicious app and phishing alert clips',
    url: 'https://www.youtube.com/results?search_query=CyberDost+I4C+fake+APK+phishing+awareness',
    ctaLabel: 'Watch Videos',
  },
  {
    id: 'vid-cyberdost-playlists',
    title: 'CyberDost Official Awareness Playlists',
    category: 'Phishing Awareness',
    duration: 'Curated Playlists',
    source: 'Indian Cybercrime Coordination Centre',
    summary:
      'Browse official Hindi and English video playlists covering investment scams, phishing messages, social media fraud, and 1930 reporting.',
    thumbnail: HUB_ASSETS.phishingVectors,
    thumbnailAlt: 'Preview visual for CyberDost official YouTube playlists',
    url: 'https://www.youtube.com/@cyberdosti4c/playlists',
    ctaLabel: 'Browse Playlists',
  },
  {
    id: 'vid-2fa-passphrases',
    title: 'Password Protection & Two-Step Verification Basics',
    category: 'Password Protection',
    duration: 'Short Guides',
    source: 'YouTube Educational Guides',
    summary:
      'Beginner-friendly walkthroughs showing how to create stronger passphrases, set up authenticator apps, and lock down primary email.',
    thumbnail: HUB_ASSETS.passwordVault,
    thumbnailAlt: 'Preview visual for password and two-factor authentication video guides',
    url: 'https://www.youtube.com/results?search_query=two+factor+authentication+passphrase+safety+for+beginners',
    ctaLabel: 'Watch Videos',
  },
  {
    id: 'vid-social-identity',
    title: 'Protecting Social Accounts & Preventing Identity Theft',
    category: 'Social Media Security',
    duration: 'Short Guides',
    source: 'CyberDost I4C · Official Channel',
    summary:
      'Learn how to spot impersonation profiles, enable WhatsApp Two-Step Verification, and protect personal documents from misuse.',
    thumbnail: HUB_ASSETS.socialMedia,
    thumbnailAlt: 'Preview visual for social media and identity safety videos',
    url: 'https://www.youtube.com/results?search_query=CyberDost+social+media+impersonation+identity+theft+safety',
    ctaLabel: 'Watch Videos',
  },
];
