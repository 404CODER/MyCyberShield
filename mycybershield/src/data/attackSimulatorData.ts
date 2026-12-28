export interface SimulatorChoice {
  id: string;
  label: string;
  isSafe: boolean;
  explanation: string;
}

export interface SimulatorStep {
  id: string;
  prompt: string;
  snippet?: string;
  choices: SimulatorChoice[];
}

export interface SimulatorScenario {
  id:
    | 'phishing_messages'
    | 'digital_arrest'
    | 'fake_kyc'
    | 'qr_phishing'
    | 'malicious_apk'
    | 'payment_fraud';
  title: string;
  shortTitle: string;
  categoryLabel: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Essential';
  summary: string;
  fictionalNotice: string;
  steps: SimulatorStep[];
  takeaway: string;
}

export const ATTACK_SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'phishing_messages',
    title: 'Phishing Message Exercise',
    shortTitle: 'Phishing Messages',
    categoryLabel: 'Email / SMS',
    difficulty: 'Beginner',
    summary: 'Spot urgent delivery fees, spoofed sender domains, and fake sign-in links.',
    fictionalNotice: 'Fictional training scenario using non-real sender names and URLs.',
    takeaway: 'Urgency plus a lookalike domain is the classic phishing pattern. Always navigate directly through official bookmarks or apps.',
    steps: [
      {
        id: 'pm-1',
        prompt: 'You receive an SMS claiming a parcel is stuck at customs and will be returned in 2 hours unless you pay ₹49.',
        snippet: 'SwiftPost-Demo: Address incomplete. Pay ₹49 fee immediately: http://swiftp0st-fee.click/pay',
        choices: [
          {
            id: 'pm-1a',
            label: 'Tap the link quickly and pay ₹49 so the parcel arrives',
            isSafe: false,
            explanation: 'Attackers rely on tiny fees and tight deadlines to bypass caution. The link uses HTTP and a lookalike domain ("swiftp0st-fee.click").',
          },
          {
            id: 'pm-1b',
            label: 'Ignore the link and check tracking only in the official courier app or website',
            isSafe: true,
            explanation: 'Safe decision. Checking independently inside the official app avoids exposing card or UPI details on spoofed pages.',
          },
          {
            id: 'pm-1c',
            label: 'Reply "STOP" or ask the sender which parcel it is',
            isSafe: false,
            explanation: 'Replying confirms your phone number is active and may trigger more targeted scam calls or messages.',
          },
        ],
      },
      {
        id: 'pm-2',
        prompt: 'Later, an email arrives from "Security Desk <alert@northbank-verify.xyz>" warning your account password expires tonight.',
        snippet: 'From: Security Desk <alert@northbank-verify.xyz> · Subject: Action Required Within 30 Min',
        choices: [
          {
            id: 'pm-2a',
            label: 'Inspect the real domain after @, treat it as spoofed, and report/block it',
            isSafe: true,
            explanation: 'Display names are easily forged. Checking the domain after @ immediately exposes an unofficial address.',
          },
          {
            id: 'pm-2b',
            label: 'Click "Reset Password" inside the email to stay safe',
            isSafe: false,
            explanation: 'A reset link inside a spoofed email leads straight to a credential-harvesting page.',
          },
        ],
      },
    ],
  },
  {
    id: 'digital_arrest',
    title: 'Digital Arrest Scam Exercise',
    shortTitle: 'Digital Arrest Scams',
    categoryLabel: 'Voice / Video Call',
    difficulty: 'Essential',
    summary: 'Practise calm exits from fake police, customs, or agency video-call threats.',
    fictionalNotice: 'Fictional awareness simulation — Indian agencies never arrest citizens over video calls.',
    takeaway: 'There is no legal procedure called "digital arrest" in India. Hang up, tell family, and verify only via official channels.',
    steps: [
      {
        id: 'da-1',
        prompt: 'A caller posing as a customs officer claims a package linked to your ID contains illegal items and transfers you to a "video interrogation room".',
        snippet: 'Caller: "Do not disconnect or tell anyone in your home. Show your ID on camera now."',
        choices: [
          {
            id: 'da-1a',
            label: 'Stay silent on the video call to cooperate and prove innocence',
            isSafe: false,
            explanation: 'Isolation and fear are core manipulation tactics. Scammers keep targets on camera so family members cannot intervene.',
          },
          {
            id: 'da-1b',
            label: 'End the call calmly, speak to a trusted family member, and verify independently',
            isSafe: true,
            explanation: 'Real law enforcement never conducts arrests, trials, or interrogations over WhatsApp or video calls.',
          },
        ],
      },
      {
        id: 'da-2',
        prompt: 'The caller sends a forged PDF warrant and demands a "refundable verification deposit" to a bank account.',
        snippet: 'PDF Header: "Urgent Digital Clearance Notice — Deposit ₹85,000 for verification."',
        choices: [
          {
            id: 'da-2a',
            label: 'Refuse payment, block the caller, keep screenshots, and report at cybercrime.gov.in (call 1930 if money was sent)',
            isSafe: true,
            explanation: 'No genuine agency collects bail or verification deposits online. Keeping evidence helps official reporting.',
          },
          {
            id: 'da-2b',
            label: 'Transfer a small amount first to test if the officer is real',
            isSafe: false,
            explanation: 'Any transfer sends money directly to fraudsters and encourages further extortion.',
          },
        ],
      },
    ],
  },
  {
    id: 'fake_kyc',
    title: 'Fake Banking KYC Exercise',
    shortTitle: 'Fake Banking KYC',
    categoryLabel: 'Banking / OTP',
    difficulty: 'Essential',
    summary: 'Identify fabricated KYC suspension alerts designed to capture OTPs or logins.',
    fictionalNotice: 'Fictional banking alert for safe educational practice.',
    takeaway: 'Banks never threaten instant account closure over random links or ask for OTPs to complete KYC.',
    steps: [
      {
        id: 'kyc-1',
        prompt: 'You receive a message: "Dear Customer, your bank account will be blocked today. Complete KYC via kyc-update-demo.in."',
        snippet: 'SMS Sender: +91-90000-00112 · "Account frozen at 6 PM. Update PAN + OTP online."',
        choices: [
          {
            id: 'kyc-1a',
            label: 'Ignore the personal mobile number and verify status inside your official banking app or branch',
            isSafe: true,
            explanation: 'Legitimate banks do not send urgent KYC links from ordinary personal mobile numbers.',
          },
          {
            id: 'kyc-1b',
            label: 'Call the number in the SMS to ask them to help finish KYC',
            isSafe: false,
            explanation: 'Calling the scammer’s number connects you straight to an impersonation desk trying to capture OTPs or install remote apps.',
          },
        ],
      },
      {
        id: 'kyc-2',
        prompt: 'A caller claims to be updating your KYC and asks you to read out the 6-digit SMS code just sent to your phone.',
        choices: [
          {
            id: 'kyc-2a',
            label: 'Read out the OTP because they already knew my name',
            isSafe: false,
            explanation: 'Knowing your name or last 4 card digits does not prove identity. An OTP authorizes real transactions or logins.',
          },
          {
            id: 'kyc-2b',
            label: 'Refuse to share the OTP, hang up, and dial the official number printed on the back of your card',
            isSafe: true,
            explanation: 'Never share OTPs, PINs, or CVVs over a call, even with someone claiming to be bank staff.',
          },
        ],
      },
    ],
  },
  {
    id: 'qr_phishing',
    title: 'QR-Code Phishing (Quishing) Exercise',
    shortTitle: 'QR-Code Phishing',
    categoryLabel: 'QR / UPI',
    difficulty: 'Intermediate',
    summary: 'Recognise tampered QR stickers and fake "scan to receive money" payment traps.',
    fictionalNotice: 'Fictional UPI/QR awareness drill — no real payment links included.',
    takeaway: 'You never scan a QR code or enter your UPI PIN to receive money — PIN entry only sends funds out.',
    steps: [
      {
        id: 'qr-1',
        prompt: 'An online buyer agrees to buy your used bicycle and sends a QR image saying: "Scan this and enter your UPI PIN to receive ₹8,500."',
        snippet: 'Decoded QR preview: upi://pay?pa=demo-buyer@okaxis&am=8500&cu=INR',
        choices: [
          {
            id: 'qr-1a',
            label: 'Scan the QR and enter your UPI PIN to collect the money',
            isSafe: false,
            explanation: 'A `upi://pay` QR with a PIN prompt always debits YOUR account. Receiving money never requires entering a UPI PIN.',
          },
          {
            id: 'qr-1b',
            label: 'Refuse immediately — explain that you never enter a PIN to receive money',
            isSafe: true,
            explanation: 'Correct! Legitimate payments only require sharing your UPI ID or letting the buyer scan your receive-only merchant QR without you entering a PIN.',
          },
        ],
      },
      {
        id: 'qr-2',
        prompt: 'A café menu sticker has a second crooked QR sticker pasted on top of the original printed sheet.',
        choices: [
          {
            id: 'qr-2a',
            label: 'Do not scan it — alert the staff about a possible tampered QR overlay',
            isSafe: true,
            explanation: 'Overlay stickers are a real quishing technique used to redirect payments or open fake web pages.',
          },
          {
            id: 'qr-2b',
            label: 'Scan it anyway and enter details if the logo looks familiar',
            isSafe: false,
            explanation: 'Fake landing pages easily copy restaurant or brand logos.',
          },
        ],
      },
    ],
  },
  {
    id: 'malicious_apk',
    title: 'Malicious APK Installation Exercise',
    shortTitle: 'Malicious APK',
    categoryLabel: 'Mobile Apps',
    difficulty: 'Intermediate',
    summary: 'Spot risky sideloaded .apk files and excessive permission requests.',
    fictionalNotice: 'Fictional mobile security drill for Android safety awareness.',
    takeaway: 'Never install .apk files received via chat apps. Fake utility apps abuse SMS and Accessibility permissions to intercept OTPs.',
    steps: [
      {
        id: 'apk-1',
        prompt: 'On WhatsApp, an unknown contact claiming to be a delivery agent sends Courier_Confirm.apk saying the address cannot load on a normal website.',
        choices: [
          {
            id: 'apk-1a',
            label: 'Download it and enable "Install unknown apps" just for today',
            isSafe: false,
            explanation: 'Enabling sideloading for chat-sent APKs bypasses official app-store checks and commonly installs SMS-stealing trojans.',
          },
          {
            id: 'apk-1b',
            label: 'Refuse to install the APK, block the sender, and track only on the official app or website',
            isSafe: true,
            explanation: 'Real courier companies never require sideloaded APK files over WhatsApp to confirm a delivery.',
          },
        ],
      },
      {
        id: 'apk-2',
        prompt: 'A simple "QR Scanner & Torch" app requests SMS reading, Contacts, Call Logs, and Accessibility Service permissions.',
        choices: [
          {
            id: 'apk-2a',
            label: 'Grant all permissions so the app opens faster',
            isSafe: false,
            explanation: 'Accessibility and SMS permissions allow rogue apps to read OTPs and control your screen silently.',
          },
          {
            id: 'apk-2b',
            label: 'Deny the requests and uninstall the app — a torch or scanner only needs Camera access',
            isSafe: true,
            explanation: 'Always apply least-privilege thinking: excessive permissions that do not match an app’s core job are a major red flag.',
          },
        ],
      },
    ],
  },
  {
    id: 'payment_fraud',
    title: 'Online Payment Fraud Exercise',
    shortTitle: 'Payment Fraud',
    categoryLabel: 'UPI / Cards',
    difficulty: 'Essential',
    summary: 'Recognise fake cashback links, remote support scams, and urgent first-hour response steps.',
    fictionalNotice: 'Fictional financial fraud response drill.',
    takeaway: 'If unauthorized money leaves your account, call 1930 and your bank immediately, then report on https://cybercrime.gov.in/.',
    steps: [
      {
        id: 'pf-1',
        prompt: 'While trying to reach customer support for a failed order, you find a number on a search result ad. The caller asks you to install a screen-sharing app to "issue a refund".',
        choices: [
          {
            id: 'pf-1a',
            label: 'Install the screen-sharing app briefly so they can check the refund screen',
            isSafe: false,
            explanation: 'Screen-sharing lets scammers watch your UPI PIN, OTPs, and banking screens in real time.',
          },
          {
            id: 'pf-1b',
            label: 'Hang up immediately — reach customer support only from inside the official order app',
            isSafe: true,
            explanation: 'Fraudsters frequently run fake helpline ads in search results. Never install remote-control apps for refunds.',
          },
        ],
      },
      {
        id: 'pf-2',
        prompt: 'You receive an unexpected bank debit SMS of ₹12,500 that you did not authorize.',
        choices: [
          {
            id: 'pf-2a',
            label: 'Call 1930 immediately, notify your bank fraud desk, block the card/UPI, and file at https://cybercrime.gov.in/',
            isSafe: true,
            explanation: 'Rapid reporting with your UTR/RRN improves the chance that suspect accounts can be flagged and frozen early.',
          },
          {
            id: 'pf-2b',
            label: 'Wait 3–4 days to see if the amount comes back automatically',
            isSafe: false,
            explanation: 'Delaying reduces the critical window for freezing fraudulent transfers.',
          },
        ],
      },
    ],
  },
];

export function scoreSimulatorScenario(
  scenario: SimulatorScenario,
  selectedChoices: Record<string, string>
): { correct: number; total: number; percent: number; complete: boolean } {
  let correct = 0;
  let answered = 0;
  for (const step of scenario.steps) {
    const choiceId = selectedChoices[step.id];
    if (!choiceId) continue;
    answered += 1;
    const choice = step.choices.find((c) => c.id === choiceId);
    if (choice?.isSafe) correct += 1;
  }
  const total = scenario.steps.length;
  return {
    correct,
    total,
    percent: total > 0 ? Math.round((correct / total) * 100) : 0,
    complete: answered === total && total > 0,
  };
}
