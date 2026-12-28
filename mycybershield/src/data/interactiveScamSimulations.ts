export type SimulationChannel =
  | 'sms'
  | 'email'
  | 'whatsapp'
  | 'notification'
  | 'social_dm'
  | 'voice_call';

export type HotspotCategory =
  | 'Unknown Sender'
  | 'Urgency & Threat'
  | 'Suspicious URL'
  | 'Fake Authority'
  | 'OTP / Credential Theft'
  | 'Malicious APK Download'
  | 'QR Payment Trap'
  | 'Money / Fee Request'
  | 'Remote Access Risk'
  | 'Impersonation / AI Voice';

export interface SimulationMessageSegment {
  text: string;
  hotspotId?: string;
}

export interface SimulationHotspot {
  id: string;
  label: string;
  category: HotspotCategory;
  snippet: string;
  explanation: string;
  severity: 'high' | 'critical';
}

export type SimulationVerdict = 'scam' | 'safe';

export interface InteractiveScamScenario {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  channel: SimulationChannel;
  channelLabel: string;
  difficulty: 'Essential' | 'Intermediate' | 'Advanced';
  senderName: string;
  senderHandle: string;
  timestamp: string;
  subject?: string;
  fictionalNotice: string;
  contextBrief: string;
  messageSegments: SimulationMessageSegment[];
  hotspots: SimulationHotspot[];
  correctVerdict: SimulationVerdict;
  verdictExplanation: string;
  safeActions: string[];
  officialChannelHint: string;
  learningPoint: string;
}

export const INTERACTIVE_SCAM_SCENARIOS: InteractiveScamScenario[] = [
  {
    id: 'electricity-bill-apk',
    number: '01',
    title: 'Electricity Bill Disconnection & Malicious APK',
    shortTitle: 'Electricity Bill APK',
    channel: 'sms',
    channelLabel: 'SMS Message',
    difficulty: 'Essential',
    senderName: 'Power Alert',
    senderHandle: '+91-90000-10101',
    timestamp: 'Today, 7:42 PM',
    fictionalNotice: 'Fictional training example — non-real number & file name.',
    contextBrief: 'Received late in the evening claiming your home power meter will be disconnected.',
    messageSegments: [
      { text: 'URGENT NOTICE from ' },
      { text: '+91-90000-10101', hotspotId: 'elec-sender' },
      { text: ': Dear Consumer, your previous month power bill was NOT updated. ' },
      {
        text: 'Your electricity connection will be cut off tonight at 9:30 PM.',
        hotspotId: 'elec-urgency',
      },
      { text: ' Immediately install our quick update app: ' },
      {
        text: 'NorthGrid-BillFix-v4.apk (via power-bill-update.example)',
        hotspotId: 'elec-apk',
      },
      { text: ' and ' },
      {
        text: 'pay Rs. 10 verification fee to officer desk.',
        hotspotId: 'elec-fee',
      },
    ],
    hotspots: [
      {
        id: 'elec-sender',
        label: 'Personal Mobile Sender',
        category: 'Unknown Sender',
        snippet: '+91-90000-10101',
        explanation:
          'Utility companies never send disconnection threats from random personal 10-digit mobile numbers.',
        severity: 'high',
      },
      {
        id: 'elec-urgency',
        label: 'Same-Night Disconnection Threat',
        category: 'Urgency & Threat',
        snippet: 'cut off tonight at 9:30 PM',
        explanation:
          'Artificial panic pushes victims to act before checking their official bill history or meter portal.',
        severity: 'high',
      },
      {
        id: 'elec-apk',
        label: 'Sideloaded APK File',
        category: 'Malicious APK Download',
        snippet: 'NorthGrid-BillFix-v4.apk',
        explanation:
          'Legitimate power boards never ask consumers to download APK files from messaging links. Fake APKs commonly steal SMS OTPs and banking credentials.',
        severity: 'critical',
      },
      {
        id: 'elec-fee',
        label: 'Small Verification Payment',
        category: 'Money / Fee Request',
        snippet: 'pay Rs. 10 verification fee',
        explanation:
          'The Rs. 10 fee is designed to capture your UPI PIN, card details, or install remote-access malware during checkout.',
        severity: 'critical',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      'This is a classic utility disconnection scam. It combines panic over an immediate shutoff with an unverified APK installer and a payment lure.',
    safeActions: [
      'Never download or install APK files received via SMS, WhatsApp, or email.',
      'Check your actual bill status only through the official utility app or printed bill helpline.',
      'Do not call the mobile number listed inside the SMS.',
      'Block and report the sender; if an APK was installed, disconnect from the internet and scan/reset the device.',
    ],
    officialChannelHint: 'Verify using the customer service number printed on your previous paper electricity bill.',
    learningPoint: 'Utility providers never force late-night APK installs to keep your power connected.',
  },
  {
    id: 'fake-echallan-qr',
    number: '02',
    title: 'Fake Traffic E-Challan with QR Phishing',
    shortTitle: 'Fake E-Challan QR',
    channel: 'sms',
    channelLabel: 'SMS Message',
    difficulty: 'Essential',
    senderName: 'RTO-Alert',
    senderHandle: '+91-90000-20202',
    timestamp: 'Today, 1:18 PM',
    fictionalNotice: 'Fictional training example — non-real challan ID & domain.',
    contextBrief: 'Claims your vehicle was caught jumping a red light and asks you to scan a QR code.',
    messageSegments: [
      { text: 'Traffic Enforcement Notice (' },
      { text: 'Sender: +91-90000-20202', hotspotId: 'chal-sender' },
      { text: '): Vehicle CH-00-XX-0000 violated Signal Rule. ' },
      {
        text: 'Court warrant will be issued within 6 hours unless fine is cleared.',
        hotspotId: 'chal-threat',
      },
      { text: ' Open ' },
      {
        text: 'echallan-pay-now.invalid/fine',
        hotspotId: 'chal-url',
      },
      { text: ' or ' },
      {
        text: 'scan the attached QR code and enter your UPI PIN to settle Rs. 1,500.',
        hotspotId: 'chal-qr',
      },
    ],
    hotspots: [
      {
        id: 'chal-sender',
        label: 'Unverified Mobile Sender',
        category: 'Unknown Sender',
        snippet: '+91-90000-20202',
        explanation:
          'Official traffic alerts come from verified government headers, not arbitrary private mobile numbers.',
        severity: 'high',
      },
      {
        id: 'chal-threat',
        label: '6-Hour Court Warrant Threat',
        category: 'Fake Authority',
        snippet: 'Court warrant will be issued within 6 hours',
        explanation:
          'Threatening instant arrest or court warrants forces rushed decisions without verifying the vehicle number or violation photo.',
        severity: 'high',
      },
      {
        id: 'chal-url',
        label: 'Non-Government Lookalike Link',
        category: 'Suspicious URL',
        snippet: 'echallan-pay-now.invalid/fine',
        explanation:
          'Lookalike commercial or invalid domains impersonate official transport portals. Real e-challans are checked directly on the official transport portal.',
        severity: 'critical',
      },
      {
        id: 'chal-qr',
        label: 'QR Code Payment Request',
        category: 'QR Payment Trap',
        snippet: 'scan the attached QR code and enter your UPI PIN',
        explanation:
          'Scanning an unknown QR code from an SMS can initiate an immediate debit to a fraudster account — never scan unsolicited payment QRs.',
        severity: 'critical',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      'This is a QR phishing e-challan scam. Threatening a rapid court warrant while redirecting to an unofficial URL and QR code is a hallmark fraud pattern.',
    safeActions: [
      'Type the official government transport e-challan URL manually in your browser to verify any violation.',
      'Never scan QR codes sent inside unexpected SMS or chat messages.',
      'Cross-check vehicle number, date, location, and violation photograph before paying any fine.',
      'Report suspicious payment links and QR scams to 1930 or the national cybercrime portal.',
    ],
    officialChannelHint: 'Always look up challans by typing the official government portal address yourself.',
    learningPoint: 'Real traffic notices let you review photographic proof on an official government portal — never through an urgent SMS QR code.',
  },
  {
    id: 'bank-kyc-otp',
    number: '03',
    title: 'Bank KYC Update & OTP Theft',
    shortTitle: 'Bank KYC & OTP',
    channel: 'sms',
    channelLabel: 'SMS Message',
    difficulty: 'Essential',
    senderName: 'FictBank-KYC',
    senderHandle: '+91-90000-30303',
    timestamp: 'Today, 10:05 AM',
    fictionalNotice: 'Fictional training example — FictBank is an invented bank name.',
    contextBrief: 'Warns that your bank account is frozen today unless you verify KYC and share an OTP.',
    messageSegments: [
      { text: 'FictBank Alert from ' },
      { text: '+91-90000-30303', hotspotId: 'kyc-sender' },
      { text: ': ' },
      {
        text: 'Your savings account will be BLOCKED in 2 hours',
        hotspotId: 'kyc-urgency',
      },
      { text: ' due to expired PAN/KYC. Update immediately at ' },
      {
        text: 'fictbank-kyc-verify.example/login',
        hotspotId: 'kyc-url',
      },
      { text: ' and ' },
      {
        text: 'reply or share the 6-digit OTP sent to your phone to reactivate.',
        hotspotId: 'kyc-otp',
      },
    ],
    hotspots: [
      {
        id: 'kyc-sender',
        label: 'Personal Number Sender',
        category: 'Unknown Sender',
        snippet: '+91-90000-30303',
        explanation:
          'Banks do not process KYC updates using personal mobile numbers or WhatsApp chats.',
        severity: 'high',
      },
      {
        id: 'kyc-urgency',
        label: '2-Hour Account Block Threat',
        category: 'Urgency & Threat',
        snippet: 'BLOCKED in 2 hours',
        explanation:
          'Short countdowns are engineered to trigger fear of losing access to your money.',
        severity: 'high',
      },
      {
        id: 'kyc-url',
        label: 'Phishing KYC Portal Link',
        category: 'Suspicious URL',
        snippet: 'fictbank-kyc-verify.example/login',
        explanation:
          'Banks do not use hyphenated lookalike domains for KYC login pages. Submitting credentials there hands them directly to attackers.',
        severity: 'critical',
      },
      {
        id: 'kyc-otp',
        label: 'Request for 6-Digit OTP',
        category: 'OTP / Credential Theft',
        snippet: 'share the 6-digit OTP',
        explanation:
          'One-Time Passwords authorize transfers or account takeover. No legitimate bank employee ever asks you to share an OTP.',
        severity: 'critical',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      'This is a credential-harvesting KYC scam. Any request to click an unverified login link and share an OTP should be treated as immediate fraud.',
    safeActions: [
      'Never share an OTP, MPIN, CVV, or net-banking password with anyone.',
      'Open your official banking app directly (never from an SMS link) or visit your branch.',
      'Call the bank fraud helpline printed on the back of your physical debit/credit card.',
      'If an OTP was already shared, freeze the account immediately and dial 1930.',
    ],
    officialChannelHint: 'Use your official bank mobile app or call the toll-free number on the back of your bank card.',
    learningPoint: 'Banks never ask for OTPs or threaten a 2-hour account freeze over SMS links.',
  },
  {
    id: 'digital-arrest-scam',
    number: '04',
    title: 'Digital Arrest Scam & Fake Police Call',
    shortTitle: 'Digital Arrest Call',
    channel: 'voice_call',
    channelLabel: 'Voice / Video Call Alert',
    difficulty: 'Intermediate',
    senderName: 'Insp. R. K. Verma (Claimed)',
    senderHandle: '+91-90000-40404',
    timestamp: 'Live Call · 11:24 AM',
    fictionalNotice: 'Fictional training example — invented officer name & case ID.',
    contextBrief: 'An unsolicited video caller in a uniform claims your ID was used in a parcel containing contraband.',
    messageSegments: [
      { text: 'Caller says: "This is ' },
      {
        text: 'Cyber Crime Narcotics Division — Officer R. K. Verma.',
        hotspotId: 'da-authority',
      },
      { text: ' You are now placed under ' },
      {
        text: 'DIGITAL ARREST. Do not disconnect or tell your family.',
        hotspotId: 'da-isolation',
      },
      { text: ' A warrant (Case #FICT-991) is active against your ID. To prove innocence, ' },
      {
        text: 'transfer Rs. 85,000 to our "RBI verification escrow account" within 30 minutes.',
        hotspotId: 'da-payment',
      },
      { text: ' Incoming from ' },
      { text: '+91-90000-40404', hotspotId: 'da-sender' },
      { text: '."' },
    ],
    hotspots: [
      {
        id: 'da-authority',
        label: 'Fake Law Enforcement Persona',
        category: 'Fake Authority',
        snippet: 'Cyber Crime Narcotics Division',
        explanation:
          'Scammers frequently wear fake uniforms and display forged ID cards or backdrops on video calls to intimidate victims.',
        severity: 'critical',
      },
      {
        id: 'da-isolation',
        label: '"Digital Arrest" & Secrecy Order',
        category: 'Urgency & Threat',
        snippet: 'DIGITAL ARREST. Do not disconnect or tell your family.',
        explanation:
          'Law enforcement in India does NOT conduct "digital arrests" over video calls or forbid citizens from contacting family or lawyers.',
        severity: 'critical',
      },
      {
        id: 'da-payment',
        label: 'Verification Escrow Transfer',
        category: 'Money / Fee Request',
        snippet: 'transfer Rs. 85,000 to our "RBI verification escrow account"',
        explanation:
          'Government agencies and the RBI never collect "bail" or "verification deposits" into bank accounts over a call.',
        severity: 'critical',
      },
      {
        id: 'da-sender',
        label: 'Unverified Personal Calling Line',
        category: 'Unknown Sender',
        snippet: '+91-90000-40404',
        explanation:
          'Unsolicited legal summons do not arrive via personal mobile numbers or video chat applications.',
        severity: 'high',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      '"Digital arrest" is completely fake. Fraudsters use fear, isolation, and impersonated police authority to coerce large bank transfers.',
    safeActions: [
      'Hang up immediately — disconnecting a scam video call is completely legal and safe.',
      'Tell a trusted family member or friend right away; scammers rely on secrecy.',
      'Verify any supposed legal notice in person at your nearest local police station.',
      'Report the caller number and call recording to 1930 or the cybercrime portal.',
    ],
    officialChannelHint: 'Real summons are delivered physically or through official legal procedures, never as video-call payment demands.',
    learningPoint: 'There is no such thing as a "digital arrest" or a phone-call clearance deposit.',
  },
  {
    id: 'fake-job-offer',
    number: '05',
    title: 'Fake Job Offer Requesting Registration Payment',
    shortTitle: 'Fake Job Offer',
    channel: 'email',
    channelLabel: 'Email Message',
    difficulty: 'Essential',
    senderName: 'GlobalHire HR Desk',
    senderHandle: 'hr.careers@globalhire-fast.example',
    timestamp: 'Today, 9:12 AM',
    subject: 'URGENT Selection: Work-From-Home Data Analyst — Rs. 6,500/day',
    fictionalNotice: 'Fictional training example — invented company & address.',
    contextBrief: 'An unsolicited email offers a high-paying remote job with no interview.',
    messageSegments: [
      { text: 'From ' },
      { text: 'hr.careers@globalhire-fast.example', hotspotId: 'job-sender' },
      { text: ' — Congratulations! You have been selected WITHOUT an interview for Rs. 6,500/day. ' },
      {
        text: 'Only 2 seats remain — confirm before 12:00 PM today.',
        hotspotId: 'job-urgency',
      },
      { text: ' Before onboarding, ' },
      {
        text: 'pay Rs. 2,499 refundable laptop & registration fee',
        hotspotId: 'job-fee',
      },
      { text: ' at ' },
      { text: 'onboarding-fee-portal.invalid/pay', hotspotId: 'job-url' },
      { text: ' to unlock your task dashboard.' },
    ],
    hotspots: [
      {
        id: 'job-sender',
        label: 'Unverified External Domain',
        category: 'Unknown Sender',
        snippet: 'hr.careers@globalhire-fast.example',
        explanation:
          'Legitimate employers write from verified corporate domains and run formal interviews before making binding offers.',
        severity: 'high',
      },
      {
        id: 'job-urgency',
        label: 'High Pay + Artificial Deadline',
        category: 'Urgency & Threat',
        snippet: 'Only 2 seats remain — confirm before 12:00 PM today.',
        explanation:
          'Scammers combine unrealistic pay ("Rs. 6,500/day, no interview") with ticking deadlines so candidates skip background checks.',
        severity: 'high',
      },
      {
        id: 'job-fee',
        label: 'Upfront Registration Fee',
        category: 'Money / Fee Request',
        snippet: 'pay Rs. 2,499 refundable laptop & registration fee',
        explanation:
          'Reputable employers never ask candidates to pay refundable registration, security, or equipment fees to start a job.',
        severity: 'critical',
      },
      {
        id: 'job-url',
        label: 'Suspicious Payment Portal',
        category: 'Suspicious URL',
        snippet: 'onboarding-fee-portal.invalid/pay',
        explanation:
          'Third-party payment links disconnected from the official company website are commonly used to steal money or card details.',
        severity: 'critical',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      'This is an advance-fee employment scam. Legitimate companies pay you for work — they never charge refundable fees upfront for a job with no interview.',
    safeActions: [
      'Refuse any job offer demanding registration, training, ID card, or equipment deposits.',
      'Check the company’s official careers webpage directly instead of clicking email links.',
      'Do not share Aadhaar, PAN, passport scans, or bank details before verifying an employer.',
      'Report recruitment fraud emails as phishing and warn friends seeking remote roles.',
    ],
    officialChannelHint: 'Always verify recruiters through LinkedIn corporate pages and official company domains.',
    learningPoint: 'If a job asks you to pay money to earn money, walk away immediately.',
  },
  {
    id: 'instagram-verification-phish',
    number: '06',
    title: 'Instagram Account Verification Phishing',
    shortTitle: 'Social Badge Phishing',
    channel: 'social_dm',
    channelLabel: 'Social Media DM',
    difficulty: 'Intermediate',
    senderName: 'Support_VerifyTeam99',
    senderHandle: '@meta_badge_desk_fict',
    timestamp: 'Yesterday, 8:47 PM',
    fictionalNotice: 'Fictional training example — invented handle & domain.',
    contextBrief: 'A direct message claims your account violated policy and offers a fast blue-badge appeal.',
    messageSegments: [
      { text: 'Official Notice from ' },
      { text: '@meta_badge_desk_fict', hotspotId: 'ig-sender' },
      { text: ': ' },
      {
        text: 'Your profile is scheduled for permanent deletion in 12 hours',
        hotspotId: 'ig-urgency',
      },
      { text: ' for copyright infringement. Appeal immediately using our verification form: ' },
      {
        text: 'insta-blue-appeal.example/login',
        hotspotId: 'ig-url',
      },
      { text: ' — ' },
      {
        text: 'enter your username, password, and 2FA backup code to restore.',
        hotspotId: 'ig-cred',
      },
    ],
    hotspots: [
      {
        id: 'ig-sender',
        label: 'Unofficial Support DM Account',
        category: 'Fake Authority',
        snippet: '@meta_badge_desk_fict',
        explanation:
          'Social platforms never warn users about account deletion through unverified direct message handles.',
        severity: 'high',
      },
      {
        id: 'ig-urgency',
        label: '12-Hour Deletion Panic',
        category: 'Urgency & Threat',
        snippet: 'permanent deletion in 12 hours',
        explanation:
          'Threatening permanent loss of photos, followers, or business accounts makes victims click hastily.',
        severity: 'high',
      },
      {
        id: 'ig-url',
        label: 'Fake Appeal Login URL',
        category: 'Suspicious URL',
        snippet: 'insta-blue-appeal.example/login',
        explanation:
          'Hyphenated lookalike URLs outside the platform’s real domain steal login credentials on cloned forms.',
        severity: 'critical',
      },
      {
        id: 'ig-cred',
        label: 'Password & 2FA Code Request',
        category: 'OTP / Credential Theft',
        snippet: 'password, and 2FA backup code',
        explanation:
          'Collecting both your password and 2FA backup code gives attackers total takeover of your account.',
        severity: 'critical',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      'This is a social media account-takeover phishing DM. Platforms notify policy issues inside official app settings, never via DMs asking for passwords or 2FA codes.',
    safeActions: [
      'Check account status strictly inside Settings -> Account Status in the official app.',
      'Never enter your password or 2FA codes into a form reached via DM.',
      'Enable app-based two-factor authentication (TOTP) rather than SMS-only codes.',
      'Report and block the impersonator account immediately.',
    ],
    officialChannelHint: 'Real copyright notices appear inside the platform’s official in-app Security / Support Inbox.',
    learningPoint: 'Real social media support never DMs you for your password or 2FA backup codes.',
  },
  {
    id: 'fake-parcel-delivery-sms',
    number: '07',
    title: 'Fake Parcel Delivery SMS with Suspicious Link',
    shortTitle: 'Fake Parcel SMS',
    channel: 'sms',
    channelLabel: 'SMS Message',
    difficulty: 'Essential',
    senderName: 'SwiftPost-Demo',
    senderHandle: '+91-90000-70707',
    timestamp: 'Today, 3:55 PM',
    fictionalNotice: 'Fictional training example — invented courier & tracking URL.',
    contextBrief: 'Claims a courier parcel could not be delivered because the address was incomplete.',
    messageSegments: [
      { text: 'Courier Alert (' },
      { text: '+91-90000-70707', hotspotId: 'pkg-sender' },
      { text: '): Your parcel #FP-000192 failed delivery (missing house no.). ' },
      {
        text: 'Package will be returned to sender after midnight today.',
        hotspotId: 'pkg-urgency',
      },
      { text: ' Update address at ' },
      {
        text: 'swiftpost-redeliver.invalid/addr',
        hotspotId: 'pkg-url',
      },
      { text: ' and ' },
      {
        text: 'pay Rs. 25 redelivery fee by debit card.',
        hotspotId: 'pkg-fee',
      },
    ],
    hotspots: [
      {
        id: 'pkg-sender',
        label: 'Unfamiliar Mobile Number',
        category: 'Unknown Sender',
        snippet: '+91-90000-70707',
        explanation:
          'Major couriers send tracking alerts from registered sender IDs or inside shopping apps, not random mobile numbers.',
        severity: 'high',
      },
      {
        id: 'pkg-urgency',
        label: 'Return-to-Sender Deadline',
        category: 'Urgency & Threat',
        snippet: 'returned to sender after midnight today',
        explanation:
          'A midnight deadline pushes people expecting any online order to click without checking their actual order tracker.',
        severity: 'high',
      },
      {
        id: 'pkg-url',
        label: 'Fake Redelivery Domain',
        category: 'Suspicious URL',
        snippet: 'swiftpost-redeliver.invalid/addr',
        explanation:
          'This link does not belong to any official courier website. It leads to a cloned form designed to harvest personal details and card numbers.',
        severity: 'critical',
      },
      {
        id: 'pkg-fee',
        label: 'Small Card Fee Trap',
        category: 'Money / Fee Request',
        snippet: 'pay Rs. 25 redelivery fee by debit card',
        explanation:
          'Small Rs. 25 fees lower skepticism while capturing card numbers, CVVs, and OTPs for much larger unauthorized charges.',
        severity: 'critical',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      'This is a smishing (SMS phishing) delivery scam designed to steal debit/credit card credentials using a harmless-looking Rs. 25 redelivery charge.',
    safeActions: [
      'Open your shopping app directly to verify active orders and real courier tracking numbers.',
      'Never submit card numbers, CVVs, or OTPs on links received by SMS.',
      'Delete the message and block the mobile sender.',
      'If card details were entered, block the card in your bank app immediately and monitor transactions.',
    ],
    officialChannelHint: 'Track deliveries only inside the merchant order page or the official courier website typed manually.',
    learningPoint: 'Tiny "redelivery fees" in SMS links are bait to harvest full payment card details.',
  },
  {
    id: 'upi-collect-request',
    number: '08',
    title: 'UPI Collect Request Scam',
    shortTitle: 'UPI Collect Trap',
    channel: 'notification',
    channelLabel: 'Payment App Notification',
    difficulty: 'Essential',
    senderName: 'Buyer_QuickPay (Fictional)',
    senderHandle: 'buyer.refund.demo@upi-fict',
    timestamp: 'Today, 5:21 PM',
    fictionalNotice: 'Fictional training example — invented buyer & UPI handle.',
    contextBrief: 'After listing a bicycle online, the "buyer" says they are sending money and triggers this alert.',
    messageSegments: [
      { text: 'Payment Notification from ' },
      { text: 'buyer.refund.demo@upi-fict', hotspotId: 'upi-sender' },
      { text: ': ' },
      {
        text: 'COLLECT REQUEST: Rs. 12,000 — "Receive refund / advance payment now".',
        hotspotId: 'upi-collect',
      },
      { text: ' Buyer message: "' },
      {
        text: 'Approve quickly before my session expires in 2 minutes',
        hotspotId: 'upi-urgency',
      },
      { text: ' and ' },
      {
        text: 'enter your UPI PIN to receive money into your account."',
        hotspotId: 'upi-pin',
      },
    ],
    hotspots: [
      {
        id: 'upi-sender',
        label: 'Unverified Buyer Handle',
        category: 'Unknown Sender',
        snippet: 'buyer.refund.demo@upi-fict',
        explanation:
          'Online marketplace scammers use deceptive handles containing words like "refund" or "advance" to disguise outgoing debits.',
        severity: 'high',
      },
      {
        id: 'upi-collect',
        label: 'Disguised Collect Request',
        category: 'QR Payment Trap',
        snippet: 'COLLECT REQUEST: Rs. 12,000',
        explanation:
          'A UPI Collect Request PULLS money OUT of your bank account — it never sends money IN.',
        severity: 'critical',
      },
      {
        id: 'upi-urgency',
        label: '2-Minute Pressure',
        category: 'Urgency & Threat',
        snippet: 'expires in 2 minutes',
        explanation:
          'Rushing prevents you from reading the app’s warning banner saying "You are paying Rs. 12,000".',
        severity: 'high',
      },
      {
        id: 'upi-pin',
        label: 'PIN Claimed Needed to Receive',
        category: 'OTP / Credential Theft',
        snippet: 'enter your UPI PIN to receive money',
        explanation:
          'Golden Rule of UPI: You NEVER need to enter your UPI PIN to receive money. A PIN only authorizes money leaving your account.',
        severity: 'critical',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      'This is a UPI collect-request fraud. Approving the prompt and entering your PIN immediately deducts Rs. 12,000 from your own account.',
    safeActions: [
      'Decline the collect request immediately inside your UPI app.',
      'Remember: UPI PIN is ONLY for sending money, never for receiving refunds or payments.',
      'Report the fraudster UPI handle to your payment app and cybercrime helpline 1930.',
      'Verify any incoming payment by checking your bank statement balance directly.',
    ],
    officialChannelHint: 'Incoming UPI credits appear automatically in your bank balance with zero PIN entry required.',
    learningPoint: 'Entering your UPI PIN always sends money out — never trust anyone who says it lets you receive cash.',
  },
  {
    id: 'screen-sharing-app-scam',
    number: '09',
    title: 'Malicious Screen-Sharing Application Scam',
    shortTitle: 'Screen-Share Support',
    channel: 'whatsapp',
    channelLabel: 'WhatsApp Message',
    difficulty: 'Intermediate',
    senderName: 'Support Desk (Unverified)',
    senderHandle: '+91-90000-90909',
    timestamp: 'Today, 2:14 PM',
    fictionalNotice: 'Fictional training example — invented support chat & tool name.',
    contextBrief: 'You searched online for a refund helpline and received this follow-up message.',
    messageSegments: [
      { text: 'Hello from ' },
      { text: '+91-90000-90909', hotspotId: 'ss-sender' },
      { text: ' (' },
      { text: 'Ticket #FICT-REFUND-44 — Instant Refund Team', hotspotId: 'ss-authority' },
      { text: '). To process your Rs. 4,200 cashback before the portal closes, please ' },
      {
        text: 'install "QuickView Remote Helper" and read us the 9-digit session code.',
        hotspotId: 'ss-remote',
      },
      { text: ' Then ' },
      {
        text: 'open your net-banking app while we stay connected to guide you.',
        hotspotId: 'ss-banking',
      },
    ],
    hotspots: [
      {
        id: 'ss-sender',
        label: 'Unverified WhatsApp Helpline',
        category: 'Unknown Sender',
        snippet: '+91-90000-90909',
        explanation:
          'Fake customer care numbers often show up in search ads and shift victims onto personal WhatsApp chats.',
        severity: 'high',
      },
      {
        id: 'ss-authority',
        label: 'Fake Refund Desk Claim',
        category: 'Fake Authority',
        snippet: 'Instant Refund Team',
        explanation:
          'Mentioning a generic ticket number and "instant cashback" creates false legitimacy.',
        severity: 'high',
      },
      {
        id: 'ss-remote',
        label: 'Remote Screen-Sharing Code',
        category: 'Remote Access Risk',
        snippet: 'QuickView Remote Helper',
        explanation:
          'Sharing a remote-access code lets attackers watch every keystroke, read incoming OTP notifications, and even control your phone.',
        severity: 'critical',
      },
      {
        id: 'ss-banking',
        label: 'Opening Banking App While Watched',
        category: 'OTP / Credential Theft',
        snippet: 'open your net-banking app while we stay connected',
        explanation:
          'Once they observe your screen and SMS OTPs simultaneously, they can hijack your account and approve transfers in seconds.',
        severity: 'critical',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      'This is a remote-access customer-care scam. No genuine bank, merchant, or refund desk needs to mirror your phone screen to issue a refund.',
    safeActions: [
      'Never install screen-sharing or remote-control apps at the request of a caller or chat agent.',
      'Never open banking, UPI, or SMS apps while any screen-share session is active.',
      'Look up customer support numbers strictly inside the official merchant app or website.',
      'Uninstall any unauthorized remote-control tool immediately and change banking passwords from another device.',
    ],
    officialChannelHint: 'Initiate refunds only inside your official order history — no remote app is ever required.',
    learningPoint: 'Screen-sharing lets scammers silently watch your PINs and SMS OTPs in real time.',
  },
  {
    id: 'ai-voice-emergency-scam',
    number: '10',
    title: 'AI Voice Impersonation Emergency Payment',
    shortTitle: 'AI Voice Emergency',
    channel: 'voice_call',
    channelLabel: 'Voice Call / Voice Note',
    difficulty: 'Advanced',
    senderName: 'Unknown Number ("Rohan")',
    senderHandle: '+91-90000-01010',
    timestamp: 'Today, 11:52 PM',
    fictionalNotice: 'Fictional training example — invented relative name & scenario.',
    contextBrief: 'A frantic late-night voice note sounds remarkably like your cousin asking for emergency cash.',
    messageSegments: [
      { text: 'Call from new number ' },
      { text: '+91-90000-01010', hotspotId: 'ai-sender' },
      { text: ' — Voice sounds like your cousin: "' },
      {
        text: 'Phone broke in an accident! Please don’t call Mom or Dad — I’m at a clinic.',
        hotspotId: 'ai-impersonate',
      },
      { text: ' The doctor needs ' },
      {
        text: 'Rs. 35,000 RIGHT NOW to my friend’s account before surgery begins.',
        hotspotId: 'ai-payment',
      },
      { text: ' ' },
      {
        text: 'I can’t talk long, audio is cutting out — send urgently!"',
        hotspotId: 'ai-urgency',
      },
    ],
    hotspots: [
      {
        id: 'ai-sender',
        label: 'Unrecognized Caller Number',
        category: 'Unknown Sender',
        snippet: '+91-90000-01010',
        explanation:
          'A sudden claim of "my phone broke, using someone else’s number" prevents your phone from showing the real contact warning.',
        severity: 'high',
      },
      {
        id: 'ai-impersonate',
        label: 'Possible AI Voice Clone & Secrecy',
        category: 'Impersonation / AI Voice',
        snippet: 'Phone broke in an accident! Please don’t call Mom or Dad',
        explanation:
          'Modern AI voice cloning can mimic a relative using just a few seconds of social media audio. Telling you not to call parents blocks independent verification.',
        severity: 'critical',
      },
      {
        id: 'ai-payment',
        label: 'Third-Party Account Transfer',
        category: 'Money / Fee Request',
        snippet: 'Rs. 35,000 RIGHT NOW to my friend’s account',
        explanation:
          'Requests to rush money to a stranger or "friend’s" account without verifiable hospital details are classic emergency impersonation scams.',
        severity: 'critical',
      },
      {
        id: 'ai-urgency',
        label: 'Short Choppy Audio & Panic',
        category: 'Urgency & Threat',
        snippet: 'I can’t talk long, audio is cutting out',
        explanation:
          'Short urgent voice clips mask unnatural AI phrasing and prevent you from asking a personal verification question.',
        severity: 'high',
      },
    ],
    correctVerdict: 'scam',
    verdictExplanation:
      'This demonstrates an AI voice-cloning emergency scam. Always pause and verify through the relative’s saved contact number or another family member before transferring money.',
    safeActions: [
      'Hang up and call the family member directly on their previously saved phone number.',
      'Ask a private family verification question that cannot be found on social media.',
      'Cross-check with another family member or the actual hospital reception before sending funds.',
      'Establish a private family safe-word for genuine emergencies.',
    ],
    officialChannelHint: 'Verify using your saved contact book or call a trusted relative independently before transferring cash.',
    learningPoint: 'A familiar voice on an unknown number is no longer proof of identity — verify independently first.',
  },
];

export interface ScenarioAttempt {
  discoveredHotspotIds: string[];
  verdict: SimulationVerdict | null;
}

export interface ScoredScenarioResult {
  completed: boolean;
  verdictCorrect: boolean | null;
  hotspotsFound: number;
  hotspotsTotal: number;
  verdictPoints: number;
  hotspotPoints: number;
  totalPoints: number;
  maxPoints: number;
}

export const VERDICT_POINTS = 10;
export const HOTSPOT_POINTS = 2;

export function scoreInteractiveScenario(
  scenario: InteractiveScamScenario,
  attempt?: ScenarioAttempt
): ScoredScenarioResult {
  const validIds = new Set(scenario.hotspots.map((h) => h.id));
  const uniqueFound = new Set(
    (attempt?.discoveredHotspotIds || []).filter((id) => validIds.has(id))
  );
  const verdict = attempt?.verdict ?? null;
  const completed = verdict !== null;
  const verdictCorrect = completed ? verdict === scenario.correctVerdict : null;
  const verdictPoints = verdictCorrect ? VERDICT_POINTS : 0;
  const hotspotPoints = uniqueFound.size * HOTSPOT_POINTS;
  const maxPoints = VERDICT_POINTS + scenario.hotspots.length * HOTSPOT_POINTS;

  return {
    completed,
    verdictCorrect,
    hotspotsFound: uniqueFound.size,
    hotspotsTotal: scenario.hotspots.length,
    verdictPoints,
    hotspotPoints,
    totalPoints: verdictPoints + hotspotPoints,
    maxPoints,
  };
}

export interface SimulationSuiteSummary {
  completedCount: number;
  totalCount: number;
  correctVerdicts: number;
  hotspotsFound: number;
  hotspotsTotal: number;
  totalPoints: number;
  maxPoints: number;
  accuracyPercent: number;
  allCompleted: boolean;
}

export function summarizeInteractiveSuite(
  attempts: Record<string, ScenarioAttempt | undefined>
): SimulationSuiteSummary {
  let completedCount = 0;
  let correctVerdicts = 0;
  let hotspotsFound = 0;
  let hotspotsTotal = 0;
  let totalPoints = 0;
  let maxPoints = 0;

  for (const scenario of INTERACTIVE_SCAM_SCENARIOS) {
    const scored = scoreInteractiveScenario(scenario, attempts[scenario.id]);
    if (scored.completed) completedCount += 1;
    if (scored.verdictCorrect) correctVerdicts += 1;
    hotspotsFound += scored.hotspotsFound;
    hotspotsTotal += scored.hotspotsTotal;
    totalPoints += scored.totalPoints;
    maxPoints += scored.maxPoints;
  }

  return {
    completedCount,
    totalCount: INTERACTIVE_SCAM_SCENARIOS.length,
    correctVerdicts,
    hotspotsFound,
    hotspotsTotal,
    totalPoints,
    maxPoints,
    accuracyPercent:
      completedCount > 0 ? Math.round((correctVerdicts / completedCount) * 100) : 0,
    allCompleted: completedCount === INTERACTIVE_SCAM_SCENARIOS.length,
  };
}
