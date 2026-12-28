import type { IncidentCategoryId, VerifiedDestination } from './incidentRoutingData';

export interface GuideWhereToFindHint {
  label: string;
  whereToFind: string;
}

export interface GuideNavigationStep {
  stepNumber: number;
  title: string;
  portalLabel?: string;
  highlightedOption?: string;
  instruction: string;
  fieldsToEnter?: string[];
  tip?: string;
}

export interface PlatformRecoveryGuide {
  id: 'google' | 'instagram' | 'facebook' | 'whatsapp';
  platformName: string;
  domain: string;
  destinationId: VerifiedDestination['id'];
  steps: string[];
  afterNote: string;
}

export interface DetailedIncidentGuide {
  categoryId: IncidentCategoryId;
  guideTitle: string;
  officialPortalSummary: string;
  understand: {
    explanation: string;
    simpleExamples: string[];
    whenToCall1930Or112: string;
  };
  beforeOpening: {
    intro: string;
    itemsToPrepare: string[];
    whereToFindHints: GuideWhereToFindHint[];
  };
  navigationSteps: GuideNavigationStep[];
  platformRecoveryGuides?: PlatformRecoveryGuide[];
  afterReporting: {
    preserveRefTitle: string;
    preserveRefNote: string;
    trackingSteps: string[];
    trackingDestinationId?: VerifiedDestination['id'];
    immediateSafetyAdvice: string[];
  };
  verificationNote: string;
}

export const INCIDENT_REPORTING_GUIDES: Record<IncidentCategoryId, DetailedIncidentGuide> = {
  financial_fraud: {
    categoryId: 'financial_fraud',
    guideTitle: 'Step-by-Step Guide: Financial Fraud & UPI Scams',
    officialPortalSummary: 'Call 1930 first, then file on cybercrime.gov.in (Ministry of Home Affairs).',
    understand: {
      explanation:
        'Use this guide if someone tricked you into sending money, took money without your permission from your bank account, card, wallet, or UPI app, or cheated you through a fake investment, shopping, or job offer.',
      simpleExamples: [
        'You entered your UPI PIN thinking you would receive money, and money was deducted instead.',
        'You received an unauthorised debit SMS for a credit card, debit card, or net-banking transaction.',
        'You paid money to a fake trading app, part-time task group, or online seller who disappeared.',
        'A caller claiming to be from a bank, courier, or police forced you to transfer money.',
      ],
      whenToCall1930Or112:
        'Call 1930 immediately for any financial cyber fraud — reporting within the first hour gives banks and police the best chance to freeze stolen funds before they are withdrawn. Call 112 only if you are also facing immediate physical danger or someone is threatening you in person.',
    },
    beforeOpening: {
      intro:
        'Keep these details in front of you before calling 1930 or starting the online form. Do not worry if you cannot find every single item right away — call 1930 first.',
      itemsToPrepare: [
        'Your active mobile number and email address (to receive the verification OTP).',
        'A valid government-issued photo ID (such as Aadhaar, PAN, or Passport) as JPG/PNG if you want to upload ID proof on the portal.',
        'Exact amount lost, date, and time of every transaction.',
        'Transaction ID / UTR / RRN number for each debit.',
        'Scammer details you have (UPI ID, bank account number, phone number, website link, or app name).',
        'Unedited screenshots of bank debit SMS alerts, UPI payment receipts, and chat conversations.',
      ],
      whereToFindHints: [
        {
          label: 'UPI Transaction ID / UTR / RRN',
          whereToFind:
            'Open your UPI app (GPay, PhonePe, Paytm, BHIM, etc.) → go to Transaction History → tap the payment → look for "UPI Transaction ID", "UTR", or "Reference No." (usually 12 digits).',
        },
        {
          label: 'Bank Debit Reference & Time',
          whereToFind:
            'Check the debit SMS alert from your bank or download the latest mini-statement inside your official banking app.',
        },
        {
          label: 'Recipient UPI ID or Phone Number',
          whereToFind:
            'Shown inside the same UPI payment receipt or call log where the scammer contacted you.',
        },
        {
          label: 'Scam Website Link',
          whereToFind:
            'Copy the text of the link from your SMS or chat without tapping or opening it again.',
        },
      ],
    },
    navigationSteps: [
      {
        stepNumber: 1,
        title: 'Call 1930 Immediately (Before the Form)',
        portalLabel: 'Helpline 1930',
        highlightedOption: 'Dial 1930 (Toll-Free National Cyber Crime Helpline)',
        instruction:
          'Speak calmly to the helpline operator and share the transaction time, amount, bank name, and UTR/transaction ID. Ask them to note your details so participating banks can be alerted to freeze the funds.',
        tip: 'Keep a pen and paper or note ready to write down any reference number given by the operator.',
      },
      {
        stepNumber: 2,
        title: 'Open the Official Portal & Check the Address Bar',
        portalLabel: 'cybercrime.gov.in',
        highlightedOption: 'https://cybercrime.gov.in/',
        instruction:
          'Click "Open Official Reporting Website" below to open the National Cyber Crime Reporting Portal in a new tab. Confirm the address bar ends in cybercrime.gov.in (Government of India) and choose your preferred language (English or Hindi).',
      },
      {
        stepNumber: 3,
        title: 'Select Complaint Option & Sign In with OTP',
        portalLabel: 'cybercrime.gov.in Homepage',
        highlightedOption: 'File a Complaint / Report Other Cyber Crime',
        instruction:
          'Select the financial fraud / other cyber crime complaint option, read and accept the declaration terms, then log in using your active mobile number. New users can register on the same flow using their mobile number and state, then verify with the OTP sent to their phone.',
        fieldsToEnter: ['State / UT', 'Active Mobile Number', 'OTP Verification Code', 'Captcha'],
        tip: 'Only enter the OTP on the verified cybercrime.gov.in page — never read OTPs to unknown callers.',
      },
      {
        stepNumber: 4,
        title: 'Choose the Financial Fraud Category & Enter Incident Details',
        portalLabel: 'Complaint Form',
        highlightedOption: 'Financial Frauds',
        instruction:
          'Select the financial fraud category that matches your situation (for example UPI fraud, card fraud, or online fraud). Enter the exact date, approximate time, and a clear factual summary of what happened.',
        fieldsToEnter: [
          'Category & sub-category (Financial Fraud)',
          'Date and time of incident',
          'Short clear description (avoid unusual symbols if the form asks)',
          'Bank / wallet name, amount lost, and transaction ID / UTR',
        ],
      },
      {
        stepNumber: 5,
        title: 'Add Suspect Details & Upload Evidence',
        portalLabel: 'Evidence Upload',
        highlightedOption: 'Attach supporting screenshots & ID proof',
        instruction:
          'Add any phone number, UPI ID, bank account, website URL, or social media link used by the scammer. Upload clear screenshots of payment receipts, SMS alerts, or chats (and your ID proof if requested by the form).',
        tip: 'Never upload pictures of your ATM card CVV, UPI PIN, or banking passwords.',
      },
      {
        stepNumber: 6,
        title: 'Review, Submit & Save Your Acknowledgement Number',
        portalLabel: 'Final Submission',
        highlightedOption: 'Submit → Save 14-digit Acknowledgement Number',
        instruction:
          'Check every amount, date, and transaction ID carefully. Submit the complaint and immediately save the generated acknowledgement number by taking a screenshot and writing it down.',
      },
    ],
    afterReporting: {
      preserveRefTitle: 'Save Your Acknowledgement Number',
      preserveRefNote:
        'Keep your 14-digit cybercrime.gov.in acknowledgement number, bank complaint reference number, and unedited payment screenshots together. Local cyber police or your bank may ask for this number during follow-up.',
      trackingSteps: [
        'Visit the official NCRP complaint tracking page (cybercrime.gov.in/Webform/chkackstatus.aspx) or choose "Track Your Complaint" on cybercrime.gov.in.',
        'Enter your acknowledgement number, complete the Captcha, and verify using the OTP sent to your registered mobile number.',
        'Check the displayed status updates from police or participating banks/wallets.',
      ],
      trackingDestinationId: 'ncrp_track',
      immediateSafetyAdvice: [
        'Call your bank’s official fraud helpline (printed on the back of your card or inside its official app) to block compromised cards, net banking, or UPI.',
        'Ignore any caller, WhatsApp message, or social media page promising to "recover your lost money" for a fee — those are secondary scams.',
        'Change your banking password and UPI PIN from a safe device, and delete any suspicious remote-control or APK app the scammer asked you to install.',
      ],
    },
    verificationNote:
      'Steps reflect publicly documented flows on cybercrime.gov.in and Helpline 1930. Simulated portal screenshots are intentionally omitted so you always verify the live official site.',
  },

  lost_mobile: {
    categoryId: 'lost_mobile',
    guideTitle: 'Step-by-Step Guide: Lost or Stolen Mobile Phone (CEIR)',
    officialPortalSummary: 'Block the handset IMEI on www.ceir.gov.in (Department of Telecommunications).',
    understand: {
      explanation:
        'Use this guide when your mobile phone is lost or stolen in India. Blocking the phone’s IMEI through CEIR prevents the handset from being used on Indian telecom networks with any SIM card, and helps authorities trace it if a new SIM is inserted.',
      simpleExamples: [
        'Your smartphone slipped out of your pocket in a bus, train, auto, or market.',
        'Your mobile phone was snatched or stolen along with your SIM card.',
        'You found your previously blocked phone and need to unblock it so it works again.',
      ],
      whenToCall1930Or112:
        'Call 112 immediately if your phone was snatched or stolen in an incident where you are in danger or need urgent police help. Call 1930 right away if thieves also start transferring money from your bank or UPI apps using the stolen phone.',
    },
    beforeOpening: {
      intro:
        'CEIR requires a police report and a re-issued (duplicate) SIM card before it can accept a blocking request. Complete those two steps first.',
      itemsToPrepare: [
        'A copy and number of your police complaint / lost-article report (filed online where your state supports it, or at a local police station).',
        'A re-issued (duplicate) SIM card for the lost mobile number inserted in another phone so you can receive the official verification OTP.',
        'IMEI 1 (and IMEI 2 if your phone was dual-SIM) — both are 15-digit numbers.',
        'Device brand, model name, and purchase invoice (optional on CEIR, but helpful).',
        'A valid identity proof (Aadhaar, Voter ID, PAN, Driving Licence, etc.) to upload.',
        'An active alternate mobile number and email ID for status updates.',
      ],
      whereToFindHints: [
        {
          label: '15-Digit IMEI Number',
          whereToFind:
            'Look at the white barcode sticker on your original phone box, your purchase invoice/bill (PDF or printed), or inside Google Find My Device / Apple ID device list if the phone was linked.',
        },
        {
          label: 'Police Complaint / Lost-Report Number',
          whereToFind:
            'Printed on the stamped paper copy from your local police station or inside the downloadable PDF from your state police’s official lost-report / e-FIR portal.',
        },
        {
          label: 'Duplicate SIM Card',
          whereToFind:
            'Visit your telecom operator’s official store (Airtel, Jio, Vi, BSNL) with your ID proof to block the stolen SIM and issue a replacement with the same number.',
        },
      ],
    },
    navigationSteps: [
      {
        stepNumber: 1,
        title: 'Block Your Old SIM & Get a Duplicate SIM',
        portalLabel: 'Telecom Operator',
        highlightedOption: 'Request SIM block + replacement SIM',
        instruction:
          'Call your mobile operator immediately to block the stolen SIM so thieves cannot receive your bank OTPs. Collect a duplicate SIM with the same number and insert it into a safe spare phone.',
      },
      {
        stepNumber: 2,
        title: 'File a Police Complaint / Lost Report',
        portalLabel: 'Local Police / State Portal',
        highlightedOption: 'Save complaint copy & number',
        instruction:
          'Report the lost or stolen handset to the police and keep a digital photo/PDF of the complaint copy along with the exact complaint number and police station name.',
      },
      {
        stepNumber: 3,
        title: 'Open the Official CEIR Portal',
        portalLabel: 'www.ceir.gov.in',
        highlightedOption: 'Block lost / stolen mobile handset',
        instruction:
          'Click "Open Official Reporting Website" below to visit www.ceir.gov.in in a new tab. Confirm the address bar shows www.ceir.gov.in, then select "Block lost / stolen mobile handset".',
      },
      {
        stepNumber: 4,
        title: 'Enter Device & Loss Information',
        portalLabel: 'CEIR Blocking Form',
        highlightedOption: 'Device Information & Lost Information sections',
        instruction:
          'Carefully enter the 15-digit IMEI numbers, mobile number(s), device brand and model, and upload the purchase invoice if you have it. Under Lost Information, enter the state, district, police station, date of loss, police complaint number, and upload the complaint document.',
        fieldsToEnter: [
          'Mobile Number 1 (and Mobile Number 2 if dual-SIM)',
          'IMEI 1 (and IMEI 2 if dual-SIM)',
          'Device Brand, Model & optional Purchase Invoice',
          'Lost State, District, Police Station, Date of Loss & Complaint Copy',
        ],
      },
      {
        stepNumber: 5,
        title: 'Enter Owner Details & Verify via OTP',
        portalLabel: 'CEIR Owner Details',
        highlightedOption: 'Mobile Owner Personal Information → Get OTP',
        instruction:
          'Fill in your name, address, email ID, and upload your identity proof. Enter your active mobile number for the OTP declaration, type the OTP you receive on your phone, tick the declaration box, and submit.',
        fieldsToEnter: [
          'Owner Name, Address & Email ID',
          'Identity Proof Type & Upload',
          'Mobile Number for OTP + OTP Code',
        ],
        tip: 'Only enter OTPs inside www.ceir.gov.in — never share them with anyone over a phone call.',
      },
      {
        stepNumber: 6,
        title: 'Save Your CEIR Request ID',
        portalLabel: 'Confirmation Screen',
        highlightedOption: 'Unique Request ID (also sent by SMS)',
        instruction:
          'Write down and screenshot the Request ID shown after submission. You will need this ID to track progress or unblock the handset if the police recover it.',
      },
    ],
    afterReporting: {
      preserveRefTitle: 'Save Your CEIR Request ID',
      preserveRefNote:
        'Keep both the CEIR Request ID and the police complaint copy safely. If you ever misplace the Request ID, CEIR provides a recovery option using the mobile number verified during blocking.',
      trackingSteps: [
        'Return to www.ceir.gov.in and select "Check lost / stolen mobile handset request status".',
        'Enter your Request ID (or Police Complaint/FIR number) and the Captcha code, then submit to check the latest status.',
        'If your phone is recovered, select "Unblock found mobile handset" on www.ceir.gov.in, enter your Request ID and Mobile Number 1, choose the reason, verify via OTP, and submit to restore network access.',
      ],
      trackingDestinationId: 'ceir',
      immediateSafetyAdvice: [
        'Use Google Find My Device (Android) or Apple Find My (iPhone) from another trusted device to lock or remotely erase your lost phone if it has banking apps or private photos.',
        'Change passwords for your primary email, UPI/banking, and social media accounts from a safe device.',
        'If you notice any unauthorised bank or UPI transfers from the stolen device, call 1930 immediately and file on cybercrime.gov.in.',
      ],
    },
    verificationNote:
      'Form sections and fields reflect official guidance published on www.ceir.gov.in. Simulated screenshots are omitted so you always match against the live official portal.',
  },

  deepfake_ai: {
    categoryId: 'deepfake_ai',
    guideTitle: 'Step-by-Step Guide: Deepfake & AI-Generated Content Abuse',
    officialPortalSummary:
      'Report criminal misuse on cybercrime.gov.in and request takedown directly from the hosting platform.',
    understand: {
      explanation:
        'Use this guide when someone creates or shares fake videos, photos, or cloned voice clips made with AI to impersonate you, damage your reputation, trick your family for money, or blackmail you.',
      simpleExamples: [
        'A fake video puts your face onto someone else’s body or makes it look like you said things you never said.',
        'An AI-cloned voice calls your relatives pretending to be you in an emergency asking for money.',
        'Someone sends you an edited photo or video and threatens to publish it unless you pay them.',
      ],
      whenToCall1930Or112:
        'Call 1930 immediately if you or a relative already sent money because of a deepfake scam or blackmail demand. Call 112 if the offender is threatening immediate physical harm or stalking you.',
    },
    beforeOpening: {
      intro:
        'Take clean, unedited evidence before asking platforms to delete the fake post — once removed, it becomes harder to collect URLs and handles.',
      itemsToPrepare: [
        'Direct URLs (links) to the fake video, post, reel, or uploader profile.',
        'Account username / @handle and any visible phone number or email ID.',
        'Unedited screenshots of the post, comments, and any threatening or blackmail messages (showing timestamps and usernames).',
        'A brief timeline stating when the content appeared and where it was shared.',
        'Transaction ID / UTR only if money was demanded and already transferred.',
      ],
      whereToFindHints: [
        {
          label: 'Direct Post / Video URL',
          whereToFind:
            'Open the post in the app or browser → tap Share or the three dots (⋯) → choose "Copy link" and paste it into a private note.',
        },
        {
          label: 'Uploader @Username',
          whereToFind:
            'Shown directly below or beside the profile name. Note it down even if the person later renames the account.',
        },
        {
          label: 'Original Genuine Reference',
          whereToFind:
            'If police ask later, keep a link or copy of your genuine photo/video that was altered — do not upload it to third-party sites.',
        },
      ],
    },
    navigationSteps: [
      {
        stepNumber: 1,
        title: 'Save Links & Screenshots Before Blocking',
        portalLabel: 'Local Evidence Note',
        highlightedOption: 'Copy link + full-screen screenshots',
        instruction:
          'Save the exact URL, username, date/time, and screenshots of threats on your own device before reporting or blocking the uploader.',
        tip: 'Do not confront, argue with, or pay the blackmailer — paying usually triggers more demands.',
      },
      {
        stepNumber: 2,
        title: 'Open the Official Reporting Portal',
        portalLabel: 'cybercrime.gov.in',
        highlightedOption: 'https://cybercrime.gov.in/',
        instruction:
          'Click "Open Official Reporting Website" below to launch cybercrime.gov.in in a new tab. Confirm the address bar ends in cybercrime.gov.in.',
      },
      {
        stepNumber: 3,
        title: 'Choose the Right Reporting Section',
        portalLabel: 'cybercrime.gov.in Homepage',
        highlightedOption: 'Report Crime related to Women/Child OR Report Other Cyber Crime',
        instruction:
          'Choose "Report Crime related to Women/Child" (with "Report & Track" for follow-up) if the fake media targets a woman or child. Otherwise choose "Report Other Cyber Crime". Sign in using your mobile number and OTP.',
        fieldsToEnter: ['State / UT', 'Active Mobile Number', 'OTP Verification Code'],
      },
      {
        stepNumber: 4,
        title: 'Describe the AI/Deepfake Incident & Add Suspect Links',
        portalLabel: 'Complaint Form',
        highlightedOption: 'Incident Details & Suspect Details',
        instruction:
          'Clearly state that the video, photo, or voice clip is AI-generated/manipulated without your consent. Include the date/time discovered, platform name, exact URLs, uploader username, and any threat or extortion demand.',
        fieldsToEnter: [
          'Date and time discovered',
          'Clear description explaining it is fake/AI-manipulated',
          'Suspect URL, @handle, phone number, or email',
          'Supporting screenshots (keep intimate media off third-party apps)',
        ],
      },
      {
        stepNumber: 5,
        title: 'Submit & Request Removal on the Hosting Platform',
        portalLabel: 'Parallel Takedown',
        highlightedOption: 'Use official Instagram / Facebook report forms',
        instruction:
          'Submit the portal complaint and save your 14-digit acknowledgement number. Then use the hosting platform’s official impersonation/report link (shown beside this guide) so the fake media can be reviewed for removal faster.',
      },
    ],
    afterReporting: {
      preserveRefTitle: 'Keep Your Acknowledgement Number & Platform Ticket',
      preserveRefNote:
        'Save your cybercrime.gov.in acknowledgement number along with any email confirmation or report ID from the social media platform.',
      trackingSteps: [
        'Use the official NCRP complaint tracker (cybercrime.gov.in/Webform/chkackstatus.aspx) with your acknowledgement number, Captcha, and OTP.',
        'Check your email or the app’s Support Inbox for updates on your takedown request.',
      ],
      trackingDestinationId: 'ncrp_track',
      immediateSafetyAdvice: [
        'Alert close family and friends over a trusted voice call if someone is using a cloned voice or video to ask them for money.',
        'Set your genuine social media profiles to private and turn on two-factor authentication (2FA).',
        'Never send money or additional photos/videos to stop a blackmailer.',
      ],
    },
    verificationNote:
      'Navigation matches verified menu options on cybercrime.gov.in and official Meta reporting links. No simulated screenshots are shown.',
  },

  private_images: {
    categoryId: 'private_images',
    guideTitle: 'Step-by-Step Guide: Private Photos or Videos Shared Without Consent',
    officialPortalSummary:
      'Report immediately on cybercrime.gov.in (Ministry of Home Affairs) and request removal on the hosting platform.',
    understand: {
      explanation:
        'Use this guide if someone shared, leaked, morphed, or threatened to share your private or intimate photos/videos without your permission. You are not alone and this is a serious offence — official help is available.',
      simpleExamples: [
        'An ex-partner, acquaintance, or stranger threatens to post your private photos online.',
        'Private images or videos were uploaded to a social media page, website, or group chat without consent.',
        'Someone altered (morphed) your normal photograph to look inappropriate or embarrassing.',
      ],
      whenToCall1930Or112:
        'Call 112 immediately if you are in physical danger, someone is coming to your home/workplace, or you need urgent police protection. Call 1930 if someone blackmailed you into transferring money.',
    },
    beforeOpening: {
      intro:
        'Keep sensitive media strictly off third-party apps or awareness websites like CyberShield. Gather only safe tracking details before opening cybercrime.gov.in.',
      itemsToPrepare: [
        'Direct URLs (links) to the post, profile, or website where the content or threats appeared.',
        'Username, phone number, email ID, or profile details of the offender.',
        'Screenshots of threatening messages, blackmail demands, and timestamps (without needing to store extra copies of intimate images on unsafe apps).',
        'An active mobile number if you choose "Report & Track" so you can receive status updates.',
      ],
      whereToFindHints: [
        {
          label: 'Post or Profile Link',
          whereToFind:
            'Tap Share or the three dots (⋯) on the post or profile → select "Copy link" and save it in a locked/private note.',
        },
        {
          label: 'Sender Phone Number / Email',
          whereToFind:
            'Look inside the chat profile info or call details screen before muting or blocking the contact.',
        },
      ],
    },
    navigationSteps: [
      {
        stepNumber: 1,
        title: 'Do Not Pay & Confide in Someone Safe',
        portalLabel: 'Immediate Safety',
        highlightedOption: 'Zero payment · Call 112 if unsafe',
        instruction:
          'Never pay a blackmailer or send more photos hoping they will stop. If you feel physically unsafe, call 112 immediately or speak with a trusted family member, friend, or counsellor.',
      },
      {
        stepNumber: 2,
        title: 'Open the Official National Cyber Crime Reporting Portal',
        portalLabel: 'cybercrime.gov.in',
        highlightedOption: 'https://cybercrime.gov.in/',
        instruction:
          'Click "Open Official Reporting Website" below to open cybercrime.gov.in in a new tab. Verify that the browser address bar shows cybercrime.gov.in.',
      },
      {
        stepNumber: 3,
        title: 'Choose Women/Child or Other Cyber Crime',
        portalLabel: 'cybercrime.gov.in Homepage',
        highlightedOption: 'Report Crime related to Women/Child → Report & Track (or Report Anonymously)',
        instruction:
          'On cybercrime.gov.in, cases involving women or children appear under "Report Crime related to Women/Child". "Report & Track" lets you follow progress using OTP login. "Report Anonymously" is provided for specific sensitive categories (such as non-consensual sexually explicit content / CSEAM) without disclosing your identity. Otherwise use "Report Other Cyber Crime".',
        tip: 'Note: Anonymous reports cannot be tracked later with an acknowledgement login, so choose "Report & Track" when you need direct follow-up.',
      },
      {
        stepNumber: 4,
        title: 'Submit Incident Details & Threat Evidence',
        portalLabel: 'Complaint Form',
        highlightedOption: 'Describe incident + paste offending URLs',
        instruction:
          'Enter the date, time, platform name, exact offending URLs, suspect username/phone/email, and a factual summary of what happened or what was threatened. Attach screenshots of threats directly inside the official government portal only.',
        fieldsToEnter: [
          'Category & sub-category',
          'Date and time of incident',
          'Offending URLs and suspect contact/handle',
          'Short factual summary',
        ],
      },
      {
        stepNumber: 5,
        title: 'Save Acknowledgement & Report for Platform Removal',
        portalLabel: 'Submission & Takedown',
        highlightedOption: 'Save 14-digit Acknowledgement Number + report on platform',
        instruction:
          'After submitting on cybercrime.gov.in, save your acknowledgement number (if using "Report & Track"). Separately use the social media platform’s official reporting tools to request urgent takedown of the post or account.',
      },
    ],
    afterReporting: {
      preserveRefTitle: 'Keep Your Acknowledgement Number Confidential',
      preserveRefNote:
        'Store your acknowledgement number safely on your own device or notebook. Share it only with authorised cyber police or a trusted family member helping you.',
      trackingSteps: [
        'If you filed using "Report & Track", open cybercrime.gov.in/Webform/chkackstatus.aspx.',
        'Enter your acknowledgement number, Captcha, and OTP to check progress.',
      ],
      trackingDestinationId: 'ncrp_track',
      immediateSafetyAdvice: [
        'If there is any risk of physical harm, call 112 immediately.',
        'Never upload private or intimate images to CyberShield or any unofficial "image removal agent" website.',
        'Tighten account privacy settings, turn on two-factor authentication (2FA), and change passwords on all personal accounts.',
      ],
    },
    verificationNote:
      'Options match verified categories on cybercrime.gov.in ("Report Crime related to Women/Child" with "Report Anonymously" / "Report & Track", and "Report Other Cyber Crime"). No simulated screenshots are shown.',
  },

  cyberbullying_harassment: {
    categoryId: 'cyberbullying_harassment',
    guideTitle: 'Step-by-Step Guide: Cyberbullying, Stalking, Blackmail & Threats',
    officialPortalSummary:
      'File criminal complaints on cybercrime.gov.in (call 112 in immediate danger). Do NOT confuse with TRAI DND marketing spam.',
    understand: {
      explanation:
        'Use this guide when someone repeatedly harasses, bullies, stalks, blackmails, intimidates, or sends threatening calls/messages to you online or by phone. These are offences handled by cyber police — not ordinary promotional spam.',
      simpleExamples: [
        'Repeated abusive or threatening calls from unknown or hidden numbers.',
        'Online bullying, cruel comments, or coordinated harassment targeting you or a child.',
        'Someone tracking your location, creating accounts to message you after being blocked, or threatening harm.',
      ],
      whenToCall1930Or112:
        'Call 112 immediately if someone threatens physical violence, says they are nearby, or makes you feel unsafe right now. Call 1930 if blackmail or harassment resulted in you sending money.',
    },
    beforeOpening: {
      intro:
        'Keep a clear timeline so police can quickly see how the harassment started and escalated.',
      itemsToPrepare: [
        'Call log screenshots showing phone numbers, dates, times, and call durations.',
        'Unedited screenshots of threatening messages, emails, comments, or direct messages.',
        'Profile links (URLs) and @usernames of the harassing accounts.',
        'A short list of dates showing how often the harassment happened.',
      ],
      whereToFindHints: [
        {
          label: 'Call Log History',
          whereToFind:
            'Open your Phone app → Recents → tap the suspicious number or info icon (i) → screenshot the full call history showing dates and times.',
        },
        {
          label: 'Profile or Comment URL',
          whereToFind:
            'Open the harasser’s profile or post → tap Share / three dots (⋯) → "Copy link".',
        },
      ],
    },
    navigationSteps: [
      {
        stepNumber: 1,
        title: 'Capture Evidence Before Blocking',
        portalLabel: 'Phone & Social Apps',
        highlightedOption: 'Screenshot sender ID + message timestamps',
        instruction:
          'Save clear screenshots showing both the harassing content and the sender’s phone number or username before you block or mute them. Do not reply to threats or insults.',
      },
      {
        stepNumber: 2,
        title: 'Check Whether It Is Threats/Stalking vs. Marketing Spam',
        portalLabel: 'Portal Selection',
        highlightedOption: 'cybercrime.gov.in (crimes) vs anubhav.trai.gov.in (ads only)',
        instruction:
          'If the calls or messages are abusive, threatening, blackmail, or stalking, continue to cybercrime.gov.in below. Only use TRAI DND (anubhav.trai.gov.in or 1909) for ordinary marketing/sales spam.',
      },
      {
        stepNumber: 3,
        title: 'Open cybercrime.gov.in & Sign In',
        portalLabel: 'cybercrime.gov.in',
        highlightedOption: 'Report Crime related to Women/Child OR Report Other Cyber Crime',
        instruction:
          'Click "Open Official Reporting Website" below, confirm cybercrime.gov.in in the address bar, select the category matching the victim/offence, accept the terms, and sign in with your mobile number and OTP.',
        fieldsToEnter: ['State / UT', 'Active Mobile Number', 'OTP Code'],
      },
      {
        stepNumber: 4,
        title: 'Enter Timeline, Suspect Numbers & Upload Screenshots',
        portalLabel: 'Complaint Form',
        highlightedOption: 'Incident summary + call logs / message screenshots',
        instruction:
          'Write a clear chronological summary describing the threats, bullying, or stalking. Add every known phone number, email, and social media URL used by the offender, attach your screenshots, and submit.',
        fieldsToEnter: [
          'Dates, times & brief timeline',
          'Caller phone numbers / usernames / URLs',
          'Screenshots of threatening texts or call logs',
        ],
      },
      {
        stepNumber: 5,
        title: 'Save Your Acknowledgement Number',
        portalLabel: 'Confirmation Screen',
        highlightedOption: '14-digit Acknowledgement Number',
        instruction:
          'Screenshot and write down the acknowledgement number right after submitting so you can track updates or share it with your local police station.',
      },
    ],
    afterReporting: {
      preserveRefTitle: 'Save Your Acknowledgement Number & Ongoing Evidence',
      preserveRefNote:
        'If the harassment continues from new numbers or accounts after filing, save those new screenshots separately and keep your original acknowledgement number ready.',
      trackingSteps: [
        'Open cybercrime.gov.in/Webform/chkackstatus.aspx or click "Track Your Complaint" on cybercrime.gov.in.',
        'Enter your acknowledgement number, Captcha, and OTP to view the status.',
      ],
      trackingDestinationId: 'ncrp_track',
      immediateSafetyAdvice: [
        'Call 112 immediately if you feel in physical danger at any point.',
        'Block/mute harassing numbers and set social media accounts to private after preserving screenshots.',
        'For children or students facing cyberbullying, involve a parent, guardian, or trusted school counsellor right away.',
      ],
    },
    verificationNote:
      'Menu names reflect verified cybercrime.gov.in categories. Simulated portal screenshots are omitted so you compare directly against the live official website.',
  },

  fake_profiles_identity: {
    categoryId: 'fake_profiles_identity',
    guideTitle: 'Step-by-Step Guide: Fake Profiles & Identity Theft',
    officialPortalSummary:
      'Report impersonation fraud on cybercrime.gov.in and request removal through Instagram/Facebook impersonation forms.',
    understand: {
      explanation:
        'Use this guide when someone creates a fake profile using your name, photo, or personal details to impersonate you, ask your friends for money, or damage your reputation.',
      simpleExamples: [
        'A fake Instagram or Facebook account copies your display picture and sends money requests to your contacts.',
        'Someone creates a fake profile pretending to be a colleague, boss, or family member.',
        'Your name, ID details, or photos are misused to open fake accounts or deceive people.',
      ],
      whenToCall1930Or112:
        'Call 1930 immediately if any friend, relative, or victim already transferred money to the fake profile. Call 112 if the impersonator is threatening you with physical harm.',
    },
    beforeOpening: {
      intro:
        'Collecting both the fake profile link and your genuine profile link helps authorities and platforms compare them quickly.',
      itemsToPrepare: [
        'Exact URL and @username of the fake/impersonating account.',
        'URL and @username of your real/genuine account for comparison.',
        'Screenshots of the fake profile page, bio, posts, and any messages sent to your friends.',
        'Payment details/UTR if any contact sent money to the scammer.',
        'Government photo ID (only if directly requested inside the official platform/portal verification step).',
      ],
      whereToFindHints: [
        {
          label: 'Fake Profile URL',
          whereToFind:
            'Open the fake profile → tap the three dots (⋯) in the top corner → select "Copy profile URL" / "Copy link".',
        },
        {
          label: 'Screenshots of Fraud Messages',
          whereToFind:
            'Ask friends or family who received DMs from the fake account to take full screenshots showing the fake @username and send them to you.',
        },
      ],
    },
    navigationSteps: [
      {
        stepNumber: 1,
        title: 'Warn Your Contacts & Save Screenshots',
        portalLabel: 'Personal Safety',
        highlightedOption: 'Post a warning from your genuine account',
        instruction:
          'Quickly alert family and friends (for example via phone call, WhatsApp status, or a story on your real account) not to send money or OTPs to the fake profile. Save its URL and screenshots.',
      },
      {
        stepNumber: 2,
        title: 'Report the Fake Account Directly Inside the Platform',
        portalLabel: 'Instagram / Facebook',
        highlightedOption: 'Report → Pretending to be someone else → Me / Someone I know',
        instruction:
          'Open the fake profile in the app, tap the three dots (⋯) or menu icon, select "Report", choose "Pretending to be someone else", and follow the prompts. You can also use the official Instagram or Facebook impersonation links beside this guide.',
        tip: 'Platform forms remove fake profiles fastest, while cybercrime.gov.in documents criminal impersonation and fraud.',
      },
      {
        stepNumber: 3,
        title: 'Open cybercrime.gov.in to File the Official Complaint',
        portalLabel: 'cybercrime.gov.in',
        highlightedOption: 'https://cybercrime.gov.in/',
        instruction:
          'Click "Open Official Reporting Website" below to open cybercrime.gov.in in a new tab. Verify the domain ends in cybercrime.gov.in, choose the appropriate category ("Report Crime related to Women/Child" or "Report Other Cyber Crime"), and sign in with your mobile number and OTP.',
      },
      {
        stepNumber: 4,
        title: 'Enter Fake & Genuine Profile Details and Submit',
        portalLabel: 'Complaint Form',
        highlightedOption: 'Incident summary + Suspect profile URLs',
        instruction:
          'Paste both the fake profile URL and your real profile link, mention if the impersonator asked contacts for money, attach screenshots, review your entries, and submit.',
        fieldsToEnter: [
          'Date discovered',
          'Fake profile URL & @username',
          'Your genuine profile URL',
          'Screenshots of fake profile and money requests',
        ],
      },
      {
        stepNumber: 5,
        title: 'Save Your 14-Digit Acknowledgement Number',
        portalLabel: 'Confirmation Screen',
        highlightedOption: 'Acknowledgement Number',
        instruction:
          'Screenshot and note down the generated acknowledgement number for follow-up and tracking.',
      },
    ],
    afterReporting: {
      preserveRefTitle: 'Save Both Your NCRP Acknowledgement & Platform Ticket',
      preserveRefNote:
        'Keep the cybercrime.gov.in acknowledgement number along with any removal-review email or support confirmation from Instagram/Facebook.',
      trackingSteps: [
        'Track your police complaint on cybercrime.gov.in/Webform/chkackstatus.aspx using your acknowledgement number, Captcha, and OTP.',
        'Check your email or the platform’s Support Inbox to see if additional identity verification is requested.',
      ],
      trackingDestinationId: 'ncrp_track',
      immediateSafetyAdvice: [
        'Turn on two-factor authentication (2FA) and use a strong unique password on your real accounts.',
        'Do not reply to or argue with the impersonator in comments or direct messages.',
        'If anyone already sent money to the fake profile, encourage them to call 1930 immediately.',
      ],
    },
    verificationNote:
      'Steps reflect verified options on cybercrime.gov.in and official Meta/Instagram & Facebook impersonation reporting guides. No simulated screenshots are displayed.',
  },

  hacked_accounts: {
    categoryId: 'hacked_accounts',
    guideTitle: 'Step-by-Step Guide: Hacked Accounts & Official Recovery',
    officialPortalSummary:
      'Recover access on the official platform (Google, Instagram, Facebook, WhatsApp) AND report fraud/threats on cybercrime.gov.in.',
    understand: {
      explanation:
        'Use this guide if someone logged into your Gmail/Google, Instagram, Facebook, or WhatsApp account without permission, changed your password, locked you out, or started messaging people as you.',
      simpleExamples: [
        'You received a "password changed" or unfamiliar device login alert you did not make.',
        'Your Instagram, Facebook, or Gmail password suddenly stopped working.',
        'WhatsApp logged you out with a message saying your number is registered on another phone.',
      ],
      whenToCall1930Or112:
        'Call 1930 immediately if the hacker accessed payment apps, stole money, or scammed your friends using your account. Call 112 if the hijacker is threatening immediate physical harm.',
    },
    beforeOpening: {
      intro:
        'Only the official platform can restore your account login — never pay third-party "recovery agents". Prepare these details first and use a familiar phone/computer and home Wi-Fi if possible.',
      itemsToPrepare: [
        'The email address, username, or phone number linked to the hacked account.',
        'Your previous password (or the last password you remember).',
        'Access to your recovery email or mobile SIM card for OTP codes.',
        'Screenshots of suspicious "password changed" or unfamiliar-login alert emails/SMS.',
        'Date and approximate time you lost access.',
      ],
      whereToFindHints: [
        {
          label: 'Login / Password Change Alerts',
          whereToFind:
            'Search your email inbox for "security alert", "new sign-in", "email changed", or "password changed" — keep those emails intact as evidence.',
        },
        {
          label: 'Trusted Recovery Device',
          whereToFind:
            'Whenever possible, start account recovery from a phone or laptop you regularly used to log in before the hack — platforms recognise familiar devices more reliably.',
        },
      ],
    },
    navigationSteps: [
      {
        stepNumber: 1,
        title: 'Secure Your Primary Email & SIM First',
        portalLabel: 'Priority Check',
        highlightedOption: 'Recover Google / Gmail + verify your mobile SIM',
        instruction:
          'Attackers often reset social media passwords through your email. If your email was also hacked, start Google recovery first and confirm your mobile SIM still receives SMS codes.',
      },
      {
        stepNumber: 2,
        title: 'Follow the Official Platform Recovery Flow Below',
        portalLabel: 'Official Platform Support',
        highlightedOption: 'Use ONLY Google / Instagram / Facebook / WhatsApp official links',
        instruction:
          'Select your platform card in the Official Platform Recovery section below and complete the official automated steps. Never trust DMs, Telegram channels, or paid websites offering "guaranteed account recovery".',
      },
      {
        stepNumber: 3,
        title: 'Kick Out Unknown Devices & Enable 2FA Once Back In',
        portalLabel: 'Account Security Settings',
        highlightedOption: 'Sign out of all unfamiliar sessions + turn on 2FA',
        instruction:
          'As soon as you regain access, change the password to a brand-new strong one, sign out of unfamiliar devices/linked sessions, remove unknown recovery emails or forwarding rules, and turn on two-factor authentication (2FA).',
      },
      {
        stepNumber: 4,
        title: 'File on cybercrime.gov.in If Fraud, Threats, or Extortion Occurred',
        portalLabel: 'cybercrime.gov.in',
        highlightedOption: 'Report Other Cyber Crime (or Women/Child where applicable)',
        instruction:
          'If the hacker scammed your contacts, stole money, leaked private content, or sent threats, click "Open Official Reporting Website" below to file on cybercrime.gov.in with screenshots of alerts, timestamps, and any transaction IDs.',
        fieldsToEnter: [
          'Date and time access was lost',
          'Account email / username / phone number (NEVER your password)',
          'Screenshots of suspicious logins, messages, or fraud alerts',
        ],
      },
    ],
    platformRecoveryGuides: [
      {
        id: 'google',
        platformName: 'Google / Gmail Account',
        domain: 'accounts.google.com',
        destinationId: 'google_recovery',
        steps: [
          'Open accounts.google.com/signin/recovery on a device and Wi-Fi network you usually use.',
          'Enter your email address and tap Next, then answer prompts (such as the last password you remember, recovery phone/email code, or trusted device prompt).',
          'Do not skip questions — give your closest accurate answer if unsure.',
          'Once verified, create a strong new password, then review devices, recovery info, and turn on 2-Step Verification.',
        ],
        afterNote: 'Google notes that consumer accounts rely strictly on this automated recovery flow — there is no manual phone/email recovery desk.',
      },
      {
        id: 'instagram',
        platformName: 'Instagram Account',
        domain: 'www.instagram.com',
        destinationId: 'instagram_hacked',
        steps: [
          'Open instagram.com/hacked on your mobile browser or computer.',
          'Enter your username, email address, or phone number and request a login link or security code.',
          'If you received an email from security@mail.instagram.com saying your email was changed, tap "Secure my account" inside that email to undo it.',
          'If your contact details were changed, follow "Can’t access this email?" / "Need more help?" to verify ownership (Meta may request a video selfie check).',
        ],
        afterNote: 'After recovery, check Accounts Center → Password and Security → Where you’re logged in, remove unknown devices, and enable 2FA.',
      },
      {
        id: 'facebook',
        platformName: 'Facebook Account',
        domain: 'www.facebook.com',
        destinationId: 'facebook_hacked',
        steps: [
          'Open facebook.com/hacked in your browser on a familiar device.',
          'Click "My account is compromised" and search for your account using your email or phone number.',
          'Enter your current or last known password and follow the guided prompts to secure your login, remove unauthorised email changes, and set a new password.',
        ],
        afterNote: 'Check Security settings to log out of unfamiliar devices and turn on Two-Factor Authentication.',
      },
      {
        id: 'whatsapp',
        platformName: 'WhatsApp Account',
        domain: 'faq.whatsapp.com',
        destinationId: 'whatsapp_recovery',
        steps: [
          'Open WhatsApp and re-register using your own phone number.',
          'Enter the 6-digit verification code sent to you by SMS or phone call — this immediately logs out whoever else was using your account.',
          'If asked for a two-step verification PIN you never set, the intruder may have enabled it: WhatsApp requires waiting 7 days to sign back in without that PIN (the intruder stays logged out after step 2).',
          'If your SIM/phone was stolen, block the SIM and get a replacement from your operator first, then re-register.',
        ],
        afterNote: 'Once inside, open Linked Devices and log out of unknown computers, set your own Two-Step Verification PIN, and warn contacts not to respond to earlier fake messages.',
      },
    ],
    afterReporting: {
      preserveRefTitle: 'Save Recovery Emails & NCRP Acknowledgement',
      preserveRefNote:
        'If you filed a cybercrime.gov.in complaint for fraud or threats, save the 14-digit acknowledgement number alongside screenshots of the suspicious login alerts.',
      trackingSteps: [
        'For police complaints, track status at cybercrime.gov.in/Webform/chkackstatus.aspx using your acknowledgement number, Captcha, and OTP.',
        'Monitor your email for any follow-up verification instructions from the official platform.',
      ],
      trackingDestinationId: 'ncrp_track',
      immediateSafetyAdvice: [
        'Change any password that was reused on banking, shopping, or work accounts.',
        'Warn friends and family via another trusted channel so they ignore scam messages sent from your hacked account.',
        'Never enter your current password on any third-party help site or recovery tool.',
      ],
    },
    verificationNote:
      'Recovery workflows match official Google (support.google.com/accounts/answer/7682439), WhatsApp (faq.whatsapp.com/1118105695537597), Instagram (instagram.com/hacked), and Facebook (facebook.com/hacked) guides.',
  },

  suspicious_comms: {
    categoryId: 'suspicious_comms',
    guideTitle: 'Step-by-Step Guide: Suspicious Calls, SMS & WhatsApp (Chakshu)',
    officialPortalSummary:
      'Report suspected fraud attempts (before money is lost) on Sanchar Saathi — Chakshu (sancharsaathi.gov.in).',
    understand: {
      explanation:
        'Use this guide when you receive a suspicious call, SMS, or WhatsApp message trying to scam you — such as fake KYC alerts, electricity disconnection threats, police/CBI impersonation, fake job offers, or phishing links — and you have NOT lost money yet.',
      simpleExamples: [
        'An SMS says your bank KYC or SIM will be blocked tonight unless you click a link.',
        'A WhatsApp video call or voice call claims to be from Police, CBI, Customs, or TRAI threatening "digital arrest".',
        'A stranger messages about fake stock-market tips, lottery winnings, or part-time task jobs.',
      ],
      whenToCall1930Or112:
        'IMPORTANT: Chakshu is ONLY for reporting suspected fraud attempts where NO money was lost. If you already lost money or shared banking credentials, call 1930 immediately and file on cybercrime.gov.in. Call 112 if there is immediate physical danger.',
    },
    beforeOpening: {
      intro:
        'Chakshu works best when you report suspicious numbers within 30 days of receiving the call or message.',
      itemsToPrepare: [
        'The suspicious caller phone number (10-digit Indian or international with +) or SMS sender header.',
        'The exact medium: Call, SMS, or WhatsApp.',
        'A clear screenshot of the chat, SMS, or call log entry (under 2 MB).',
        'Your own active mobile number for OTP verification.',
        'A brief summary of what the scammer claimed or asked you to do.',
      ],
      whereToFindHints: [
        {
          label: 'SMS Header / Sender ID',
          whereToFind:
            'Displayed at the top of the SMS conversation (for example "AX-BANK" or a 10-digit number). Note whether it has a header or no header.',
        },
        {
          label: 'WhatsApp Number',
          whereToFind:
            'Tap the sender’s name/title at the top of the WhatsApp chat to view their full phone number including the country code (e.g. +91...).',
        },
      ],
    },
    navigationSteps: [
      {
        stepNumber: 1,
        title: 'Confirm No Money Was Lost & Take a Screenshot',
        portalLabel: 'Quick Check',
        highlightedOption: 'No money lost → Chakshu · Money lost → 1930 + cybercrime.gov.in',
        instruction:
          'Do not click links, install APK files, or share OTPs. Capture a clear screenshot showing the sender number/header and suspicious text (under 2 MB).',
      },
      {
        stepNumber: 2,
        title: 'Open the Official Sanchar Saathi Portal',
        portalLabel: 'sancharsaathi.gov.in',
        highlightedOption: 'Chakshu — Report Suspected Fraud Communication',
        instruction:
          'Click "Open Official Reporting Website" below to launch sancharsaathi.gov.in in a new tab. Confirm the address bar shows sancharsaathi.gov.in, then open the Chakshu section and choose "Report Suspected Fraud Communication".',
      },
      {
        stepNumber: 3,
        title: 'Choose Medium & Fraud Category',
        portalLabel: 'Chakshu Form',
        highlightedOption: 'Call / SMS / WhatsApp + matching scam category',
        instruction:
          'Select how the scam reached you (Call, SMS, or WhatsApp), then select the category that matches (for example KYC/Payment, Impersonation as Police/CBI/Customs/RBI/DoT/TRAI, Fake Customer Care, Job/Lottery/Loan offer, Sextortion, Investment/Trading, or Malicious link).',
        fieldsToEnter: [
          'Medium (Call, SMS, or WhatsApp)',
          'Fraud category',
          'Upload screenshot (up to 2 MB)',
        ],
        tip: 'Sanchar Saathi also offers an optional interactive chat option inside the portal to help fill in incident details.',
      },
      {
        stepNumber: 4,
        title: 'Enter Sender Details & Verify via OTP',
        portalLabel: 'Verification',
        highlightedOption: 'Suspect number/header + Your mobile number → OTP → Submit',
        instruction:
          'For SMS, indicate whether it had a header or not and enter the sender ID. For calls/WhatsApp, enter the full phone number. Add brief details, enter your own mobile number, complete the Captcha, verify using the OTP sent to your phone, and submit.',
        fieldsToEnter: [
          'Suspicious phone number or SMS header',
          'Date/time & brief description',
          'Your mobile number, Captcha & OTP',
        ],
      },
    ],
    afterReporting: {
      preserveRefTitle: 'Save Confirmation Details & Watch for Updates',
      preserveRefNote:
        'Take a screenshot of the submission confirmation on Sanchar Saathi. The Department of Telecommunications analyses reported numbers and takes action against misused telecom resources.',
      trackingSteps: [
        'Use the official sancharsaathi.gov.in portal if you need to check information or submit additional suspicious numbers.',
        'If the scammer later causes financial loss or sends threats, switch immediately to 1930 and cybercrime.gov.in.',
      ],
      trackingDestinationId: 'sanchar_saathi',
      immediateSafetyAdvice: [
        'Block and report the sender directly inside WhatsApp or your phone’s call/SMS app after saving screenshots.',
        'Remember: real Police, CBI, Customs, RBI, DoT, or TRAI officials never demand money over video calls or threaten "digital arrest".',
        'Check any bank or electricity claim independently by calling the official number printed on your card or bill.',
      ],
    },
    verificationNote:
      'Form options match official Chakshu documentation on sancharsaathi.gov.in. No simulated portal screenshots are displayed.',
  },

  promotional_spam: {
    categoryId: 'promotional_spam',
    guideTitle: 'Step-by-Step Guide: Unwanted Promotional Calls & SMS (TRAI DND)',
    officialPortalSummary:
      'Manage Do Not Disturb (DND) preferences and report commercial spam via anubhav.trai.gov.in, the TRAI DND app, or 1909.',
    understand: {
      explanation:
        'Use this guide for ordinary unwanted commercial or promotional marketing calls and SMS — like loan offers, credit cards, insurance ads, or real estate messages — that you did not consent to receive.',
      simpleExamples: [
        'Daily sales calls offering personal loans, credit cards, or property deals.',
        'Promotional SMS blasts from telemarketers even after enabling DND.',
        'Repeated commercial advertisements from companies you never signed up with.',
      ],
      whenToCall1930Or112:
        'Do NOT use TRAI DND alone for scams, threats, stalking, or money loss. If a caller tries to scam you (fake KYC, police impersonation), use Sanchar Saathi Chakshu. If money was lost, call 1930 immediately. For threats or immediate danger, use cybercrime.gov.in or call 112.',
    },
    beforeOpening: {
      intro:
        'TRAI encourages lodging spam complaints within 3 days of receiving the call or SMS so your telecom operator can take formal action against the telemarketer.',
      itemsToPrepare: [
        'Your active mobile number (to receive the verification OTP).',
        'The telemarketer phone number or SMS sender header.',
        'Exact date and time the spam call or SMS arrived (ideally within the last 3 days).',
        'Original SMS text or a brief description of the promotional call.',
      ],
      whereToFindHints: [
        {
          label: 'SMS Sender Header',
          whereToFind:
            'Look at the top of the message thread (for example a short alphanumeric code or 10-digit number) and keep the message in your inbox until reported.',
        },
        {
          label: 'Date & Time of Call/SMS',
          whereToFind:
            'Check your Phone Recents log or SMS message timestamp before deleting the spam entry.',
        },
      ],
    },
    navigationSteps: [
      {
        stepNumber: 1,
        title: 'First Activate or Check Your DND Preference (1909)',
        portalLabel: 'Toll-Free 1909',
        highlightedOption: 'Call 1909 or SMS "START 0" to 1909',
        instruction:
          'To block all commercial promotional calls and SMS, call toll-free 1909 or send an SMS with "START 0" (or "START DND") to 1909. You can also manage Full or Partial DND categories (such as Banking, Real Estate, or Education) inside TRAI Network Anubhav.',
      },
      {
        stepNumber: 2,
        title: 'Open TRAI Network Anubhav (anubhav.trai.gov.in)',
        portalLabel: 'anubhav.trai.gov.in',
        highlightedOption: 'https://anubhav.trai.gov.in/',
        instruction:
          'Click "Open Official Reporting Website" below to open TRAI’s Network Anubhav portal in a new tab. Confirm the address bar shows anubhav.trai.gov.in.',
      },
      {
        stepNumber: 3,
        title: 'Sign In Using Mobile OTP',
        portalLabel: 'Anubhav Login',
        highlightedOption: 'Mobile Number → OTP Verification',
        instruction:
          'Log in with your active mobile number using the OTP sent to your phone to access your DND preferences, submit spam complaints, and review past reports.',
        fieldsToEnter: ['Active Mobile Number', 'OTP Code'],
      },
      {
        stepNumber: 4,
        title: 'Submit the Unwanted Call / SMS Complaint',
        portalLabel: 'Spam Complaint / 1909 SMS',
        highlightedOption: 'Log details within 3 days of the spam call/SMS',
        instruction:
          'Enter the spam sender’s number or header, date, time, and brief summary — or use the official TRAI DND mobile app. Alternatively, forward the spam details by SMS to 1909 in the format: message text/header, sender number/header, date and time.',
        fieldsToEnter: [
          'Sender phone number or SMS header',
          'Date and time received',
          'Short summary / spam SMS text',
        ],
        tip: 'Reports filed after 3 days still help spam intelligence, while reports within 3 days enable faster formal action.',
      },
    ],
    afterReporting: {
      preserveRefTitle: 'Keep Your Complaint Confirmation',
      preserveRefNote:
        'Keep the SMS confirmation or complaint ID provided by 1909 or TRAI Network Anubhav until your telecom operator updates the action-taken status.',
      trackingSteps: [
        'Log in to anubhav.trai.gov.in (or open the official TRAI DND app) to view logged complaints and action-taken reports.',
      ],
      trackingDestinationId: 'trai_anubhav',
      immediateSafetyAdvice: [
        'Never share OTPs, bank details, or click unknown links inside promotional offers.',
        'Do not reply "STOP" to unknown 10-digit numbers — report them through 1909 or TRAI DND instead.',
        'If a promotional call sounds deceptive or tries to impersonate a bank or government agency, also report it on Sanchar Saathi Chakshu.',
      ],
    },
    verificationNote:
      'Steps reflect official TRAI guidance for Network Anubhav (anubhav.trai.gov.in), the TRAI DND app, and toll-free shortcode 1909. No simulated screenshots are shown.',
  },
};
