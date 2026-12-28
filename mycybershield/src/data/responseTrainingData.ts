import type { VerifiedDestination } from './incidentRoutingData';

export interface ResponseTrainingChoice {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ResponseTrainingScenario {
  id: string;
  number: number;
  title: string;
  categoryLabel: string;
  fictionalSituation: string;
  prompt: string;
  choices: ResponseTrainingChoice[];
  officialDestinationId: VerifiedDestination['id'];
  secondaryDestinationId?: VerifiedDestination['id'];
  show1930?: boolean;
  show112?: boolean;
  immediateSafetySteps: string[];
  evidenceToPreserve: string[];
}

export const CYBER_RESPONSE_TRAINING_SCENARIOS: ResponseTrainingScenario[] = [
  {
    id: 'rt-upi-fraud',
    number: 1,
    title: 'Money Lost Through UPI Fraud',
    categoryLabel: 'Financial Fraud',
    fictionalSituation:
      'A fictional online seller asks you to approve a ₹12,500 UPI prompt saying it is a "refund verification". Seconds later, ₹12,500 is debited from your bank account.',
    prompt: 'What is the most effective immediate action?',
    choices: [
      {
        id: 'a',
        label: 'Call the seller again and pay a second "reversal fee"',
        isCorrect: false,
        feedback: 'Paying again always causes additional loss. Scammers use fake reversal fees to steal more money.',
      },
      {
        id: 'b',
        label: 'Call 1930 immediately, notify your bank’s official fraud desk, and file on cybercrime.gov.in',
        isCorrect: true,
        feedback: 'Fast reporting through 1930 and your bank gives authorities the best window to attempt freezing the fraudulent transaction trail.',
      },
      {
        id: 'c',
        label: 'Wait two days to see if the amount returns automatically',
        isCorrect: false,
        feedback: 'Waiting allows scammers to withdraw or layer funds across multiple accounts. Report immediately.',
      },
    ],
    officialDestinationId: 'ncrp',
    show1930: true,
    immediateSafetySteps: [
      'Call 1930 immediately and keep your UTR/RRN transaction reference ready.',
      'Notify your bank’s official fraud desk from the number on your card or official banking app.',
      'Never enter your UPI PIN to receive money or refunds.',
    ],
    evidenceToPreserve: [
      'UTR / RRN transaction reference, amount, date, and exact time',
      'Payee UPI ID and seller phone number',
      'Screenshots of the debit SMS, payment receipt, and chat messages',
    ],
  },
  {
    id: 'rt-lost-phone',
    number: 2,
    title: 'Lost or Stolen Smartphone',
    categoryLabel: 'Mobile Handset',
    fictionalSituation:
      'Your smartphone with banking apps and your primary SIM card is stolen on a crowded bus.',
    prompt: 'Which official portal should you use to request blocking the stolen handset’s IMEI?',
    choices: [
      {
        id: 'a',
        label: 'Pay a private website claiming to GPS-track stolen phones for ₹499',
        isCorrect: false,
        feedback: 'Third-party tracking sites are frequently scams and cannot legally block an IMEI across Indian telecom networks.',
      },
      {
        id: 'b',
        label: 'Block the old SIM, file a police report, get a re-issued SIM, and submit a blocking request on CEIR (www.ceir.gov.in)',
        isCorrect: true,
        feedback: 'CEIR is the Department of Telecommunications’ official service for blocking lost or stolen phone IMEIs across Indian operators.',
      },
      {
        id: 'c',
        label: 'Do nothing because buying a new phone automatically blocks the old one',
        isCorrect: false,
        feedback: 'Buying a new phone does not disable your old SIM or handset IMEI.',
      },
    ],
    officialDestinationId: 'ceir',
    secondaryDestinationId: 'ncrp',
    immediateSafetySteps: [
      'Ask your telecom operator to block the SIM and issue a duplicate SIM.',
      'Remotely lock your device and change email and banking passwords from another device.',
    ],
    evidenceToPreserve: [
      'IMEI 1 and IMEI 2 numbers from the phone box or purchase invoice',
      'Police complaint / lost-report number and copy',
      'Date, time, and location where the phone went missing',
    ],
  },
  {
    id: 'rt-private-photo',
    number: 3,
    title: 'Private Photograph Leaked Online',
    categoryLabel: 'Image Abuse',
    fictionalSituation:
      'A fictional acquaintance threatens to share a private photograph publicly unless money is sent, and uploads a copy to a social media account.',
    prompt: 'What is the safest and most responsible next step?',
    choices: [
      {
        id: 'a',
        label: 'Transfer the demanded money so they delete the image',
        isCorrect: false,
        feedback: 'Paying extortionists rarely stops them and almost always leads to higher repeated demands.',
      },
      {
        id: 'b',
        label: 'Upload the private photo to a random "safety check" site',
        isCorrect: false,
        feedback: 'Never upload intimate or private images to third-party sites or awareness apps.',
      },
      {
        id: 'c',
        label: 'Save the offending URL and threat screenshots, report on cybercrime.gov.in, and use the platform’s official takedown report',
        isCorrect: true,
        feedback: 'cybercrime.gov.in handles the criminal complaint (including Women/Children reporting categories), while the platform removes the content.',
      },
    ],
    officialDestinationId: 'ncrp',
    show112: true,
    immediateSafetySteps: [
      'Do not pay extortion demands or confront the offender.',
      'Call 112 if there is any immediate physical threat.',
      'Seek support from a trusted friend, family member, or official helpline.',
    ],
    evidenceToPreserve: [
      'Direct URL and username of the account posting or threatening',
      'Screenshots of threat/extortion messages (keep private media off third-party websites)',
      'Dates, times, and any phone number or email linked to the offender',
    ],
  },
  {
    id: 'rt-deepfake-blackmail',
    number: 4,
    title: 'Deepfake Video Used for Blackmail',
    categoryLabel: 'Deepfake / AI Abuse',
    fictionalSituation:
      'A stranger sends a fabricated AI-generated video using your face and threatens to send it to your workplace contacts unless you pay ₹25,000.',
    prompt: 'How should you respond?',
    choices: [
      {
        id: 'a',
        label: 'Negotiate calmly with the blackmailer for a lower fee',
        isCorrect: false,
        feedback: 'Negotiating or paying encourages further extortion and does not guarantee deletion.',
      },
      {
        id: 'b',
        label: 'Do not pay; preserve the link and threat messages, report on cybercrime.gov.in, and request removal on the hosting platform',
        isCorrect: true,
        feedback: 'Official reporting documents AI impersonation and extortion while platform reporting helps stop further spread.',
      },
      {
        id: 'c',
        label: 'Delete your phone contacts and ignore any threats indefinitely',
        isCorrect: false,
        feedback: 'Preserving evidence and reporting officially protects you and helps authorities act.',
      },
    ],
    officialDestinationId: 'ncrp',
    secondaryDestinationId: 'instagram_impersonation',
    show1930: true,
    immediateSafetySteps: [
      'Refuse to pay or reply to blackmail demands.',
      'Tighten privacy settings on your professional and social profiles.',
      'If money was already paid, call 1930 immediately.',
    ],
    evidenceToPreserve: [
      'Hosting URL, uploader handle, and timestamps',
      'Screenshots of extortion messages and demanded payment details',
      'Reference notes showing the video is fabricated',
    ],
  },
  {
    id: 'rt-threatening-calls',
    number: 5,
    title: 'Repeated Threatening Phone Calls',
    categoryLabel: 'Harassment & Threats',
    fictionalSituation:
      'An unknown caller repeatedly phones you late at night using abusive language and threatening harm.',
    prompt: 'Which reporting route matches repeated threatening calls (not ordinary promotional spam)?',
    choices: [
      {
        id: 'a',
        label: 'Treat it as harmless advertising spam and only mute notifications',
        isCorrect: false,
        feedback: 'Threats and intimidation are serious offences, not promotional telemarketing.',
      },
      {
        id: 'b',
        label: 'Call 112 for immediate danger and report the harassment/threats on cybercrime.gov.in after saving call logs',
        isCorrect: true,
        feedback: 'TRAI DND handles commercial spam only, whereas threats, stalking, and intimidation go to 112 (urgent danger) and cybercrime.gov.in.',
      },
      {
        id: 'c',
        label: 'Post your home address online asking the caller to meet in person',
        isCorrect: false,
        feedback: 'Never confront suspected offenders or expose personal location details.',
      },
    ],
    officialDestinationId: 'ncrp',
    secondaryDestinationId: 'trai_anubhav',
    show112: true,
    immediateSafetySteps: [
      'Dial 112 immediately if you feel in physical danger.',
      'Alert a trusted family member or neighbour and avoid confronting the caller.',
      'Save call logs before blocking the number.',
    ],
    evidenceToPreserve: [
      'Call logs showing phone numbers, dates, times, and durations',
      'Screenshots of accompanying threatening SMS or chat messages',
      'Brief chronological timeline of repeated incidents',
    ],
  },
  {
    id: 'rt-fake-instagram',
    number: 6,
    title: 'Fake Instagram Profile Impersonating You',
    categoryLabel: 'Impersonation',
    fictionalSituation:
      'Friends inform you that a new Instagram account using your photo and name is messaging them asking for an urgent loan.',
    prompt: 'What combination of actions protects your contacts best?',
    choices: [
      {
        id: 'a',
        label: 'Report the fake account via Instagram’s official impersonation form, warn friends not to send money, and file on cybercrime.gov.in if fraud is involved',
        isCorrect: true,
        feedback: 'Platform reporting speeds up takedown of the fake profile, warning contacts prevents financial loss, and cybercrime.gov.in handles fraud offences.',
      },
      {
        id: 'b',
        label: 'Message the impersonator offering money to close the page',
        isCorrect: false,
        feedback: 'Never pay impersonators — they may keep the money and open another fake profile.',
      },
      {
        id: 'c',
        label: 'Create a second fake account to argue publicly in their comments',
        isCorrect: false,
        feedback: 'Arguing boosts visibility of the scam page instead of having it removed officially.',
      },
    ],
    officialDestinationId: 'instagram_impersonation',
    secondaryDestinationId: 'ncrp',
    immediateSafetySteps: [
      'Alert family and close friends via a verified group or call not to transfer money.',
      'Enable 2FA on your genuine account and verify privacy settings.',
    ],
    evidenceToPreserve: [
      'Fake profile URL and exact @username',
      'Screenshots of the fake bio and loan-request messages sent to friends',
      'URL of your genuine Instagram account for verification',
    ],
  },
  {
    id: 'rt-hacked-social',
    number: 7,
    title: 'Hacked Social Media Account',
    categoryLabel: 'Account Takeover',
    fictionalSituation:
      'You receive an email saying your Instagram or Facebook password and phone number were changed from an unfamiliar city.',
    prompt: 'Where should you start account recovery?',
    choices: [
      {
        id: 'a',
        label: 'Hire an unverified "recovery expert" found in social media comments',
        isCorrect: false,
        feedback: 'Comment-section "recovery hackers" are recovery scammers trying to steal fees or more credentials.',
      },
      {
        id: 'b',
        label: 'Secure your linked email first, then use the platform’s official recovery page (e.g., instagram.com/hacked or facebook.com/hacked) and enable 2FA',
        isCorrect: true,
        feedback: 'Securing the linked email stops further resets, and only official platform pages can safely restore account access.',
      },
      {
        id: 'c',
        label: 'Share your old password and OTP on a public help forum',
        isCorrect: false,
        feedback: 'Never share passwords or OTPs anywhere publicly or with strangers.',
      },
    ],
    officialDestinationId: 'instagram_hacked',
    secondaryDestinationId: 'ncrp',
    immediateSafetySteps: [
      'Change the password on your linked email account immediately and enable app-based 2FA.',
      'Disconnect unknown devices and review active login sessions.',
      'Report on cybercrime.gov.in if the hijacker defrauds your contacts.',
    ],
    evidenceToPreserve: [
      'Screenshots of password-change and unfamiliar login alert emails',
      'Date and time you lost access',
      'Any scam messages sent from your account to contacts',
    ],
  },
  {
    id: 'rt-fake-kyc',
    number: 8,
    title: 'Fake KYC SMS or WhatsApp Message',
    categoryLabel: 'Suspicious Communication',
    fictionalSituation:
      'An unknown number sends a WhatsApp message claiming your electricity or bank KYC expires tonight, with a link to update it. You have NOT clicked or lost money.',
    prompt: 'Which official government service is specifically meant for reporting this suspected fraud message before any loss?',
    choices: [
      {
        id: 'a',
        label: 'Click the link to check whether the website looks realistic',
        isCorrect: false,
        feedback: 'Opening phishing links can expose your device or trick you into entering OTPs.',
      },
      {
        id: 'b',
        label: 'Report the suspected fraudulent communication through Sanchar Saathi — Chakshu (sancharsaathi.gov.in)',
        isCorrect: true,
        feedback: 'Chakshu lets citizens report suspected scam calls, SMS, and WhatsApp messages before financial loss happens. If money had been lost, you would call 1930 and use cybercrime.gov.in.',
      },
      {
        id: 'c',
        label: 'Forward the suspicious link to family groups so they can test it',
        isCorrect: false,
        feedback: 'Forwarding active phishing links spreads the risk to others.',
      },
    ],
    officialDestinationId: 'sanchar_saathi',
    secondaryDestinationId: 'ncrp',
    immediateSafetySteps: [
      'Do not tap the link, call the number back, or share any OTP.',
      'Block the sender after saving a screenshot for reporting.',
      'Verify KYC status only inside your official banking or utility app.',
    ],
    evidenceToPreserve: [
      'Sender phone number or SMS header',
      'Screenshot of the full message including timestamp',
      'Suspicious URL copied as plain text only',
    ],
  },
  {
    id: 'rt-digital-arrest',
    number: 9,
    title: 'Digital Arrest Video-Call Scam',
    categoryLabel: 'Impersonation Scam',
    fictionalSituation:
      'Someone in a police-style uniform calls you on video claiming a parcel linked to your ID contains contraband and orders you to stay on camera and transfer a "verification deposit".',
    prompt: 'What is the truth about "digital arrest" in India, and what should you do?',
    choices: [
      {
        id: 'a',
        label: 'Indian law enforcement does NOT conduct arrests or collect deposits over video calls — hang up calmly and report via cybercrime.gov.in / Sanchar Saathi',
        isCorrect: true,
        feedback: 'Video-call "digital arrests" are entirely fabricated scams using fear and urgency to extort money.',
      },
      {
        id: 'b',
        label: 'Stay on video call for 6 hours and transfer funds to a "safe government account"',
        isCorrect: false,
        feedback: 'There is no "safe verification account" — any transfer goes directly to scammers.',
      },
      {
        id: 'c',
        label: 'Show your bank cards and Aadhaar details to the webcam to prove innocence',
        isCorrect: false,
        feedback: 'Showing IDs or cards on an unverified video call enables further identity theft.',
      },
    ],
    officialDestinationId: 'ncrp',
    secondaryDestinationId: 'sanchar_saathi',
    show1930: true,
    immediateSafetySteps: [
      'Disconnect the call immediately and do not isolate yourself from family.',
      'Never transfer money or show ID cards on camera.',
      'If money was already transferred, call 1930 right away.',
    ],
    evidenceToPreserve: [
      'Caller phone numbers and video-call account IDs',
      'Screenshots of forged warrants, notices, or chats (if received)',
      'Transaction UTR/RRN details if any payment occurred',
    ],
  },
  {
    id: 'rt-malicious-apk',
    number: 10,
    title: 'Malicious APK Installed From Chat',
    categoryLabel: 'Malicious App',
    fictionalSituation:
      'After installing a courier-tracking .apk file received on WhatsApp, your phone starts slowing down and showing unknown Accessibility permission prompts.',
    prompt: 'What should you do immediately to limit damage?',
    choices: [
      {
        id: 'a',
        label: 'Keep using the phone for banking because antivirus apps always catch everything',
        isCorrect: false,
        feedback: 'Sideloaded malware with SMS or Accessibility access can capture OTPs and hijack banking screens.',
      },
      {
        id: 'b',
        label: 'Disconnect Wi-Fi and mobile data, revoke Accessibility/SMS access, uninstall the APK, check bank statements, and change passwords from another clean device',
        isCorrect: true,
        feedback: 'Cutting network access halts remote data theft and commands while you remove the app and protect financial accounts.',
      },
      {
        id: 'c',
        label: 'Send the .apk file to a friend so they can inspect it on their phone',
        isCorrect: false,
        feedback: 'Never redistribute suspected malicious APK files.',
      },
    ],
    officialDestinationId: 'ncrp',
    show1930: true,
    immediateSafetySteps: [
      'Turn on Airplane Mode (disconnect Wi-Fi and mobile data) right away.',
      'Revoke suspicious Accessibility permissions and uninstall the unknown app.',
      'From a separate trusted device, check bank activity and call 1930 if unauthorised debits appear.',
    ],
    evidenceToPreserve: [
      'App name, file name, and sender phone number/chat screenshot',
      'Date and time the APK was installed',
      'Bank debit alerts or UTR numbers if financial loss occurred',
    ],
  },
];
