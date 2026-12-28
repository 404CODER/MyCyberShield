import type { DigitalArrestBranchNode } from '../types/cybershield';

export interface DigitalArrestScenarioPack {
  id: string;
  title: string;
  badge: string;
  shortDesc: string;
  scammerGoal: string;
  startNodeId: string;
  nodes: Record<string, DigitalArrestBranchNode>;
}

export const EXTRA_DIGITAL_ARREST_SCENARIOS: DigitalArrestScenarioPack[] = [
  {
    id: 'cbi-ed-video',
    title: 'Fake CBI / ED Video-Call Intimidation',
    badge: 'Fictional · High Pressure',
    shortDesc: 'Impersonators on a messaging video call display a staged desk and demand you stay isolated.',
    scammerGoal: 'Isolate you from family using fear of an immediate warrant, then extract a "verification transfer" into a mule account.',
    startNodeId: 'ed_1',
    nodes: {
      ed_1: {
        id: 'ed_1',
        stepLabel: 'Stage 1 of 2',
        channel: 'Video Call',
        callerLabel: 'Fictional Video ID: "CBI_HQ_DESK_04"',
        fictionalQuote:
          'You are under Digital Arrest for alleged money laundering linked to your bank account. Do not disconnect or tell anyone in your house while I record your statement.',
        contextNote:
          'A caller wears a generic uniform in front of a printed emblem banner and sends a blurry PDF letter claiming to be from a central agency.',
        tacticHighlighted: 'Authority Impersonation + Isolation + Fake Legal Term',
        choices: [
          {
            key: 'A',
            label: 'End the video call immediately and check with family or local police',
            subtext: 'Refuse to stay isolated or show ID documents on camera.',
            verdict: 'safe',
            scoreValue: 100,
            nextNodeId: null,
            explanation:
              'Excellent decision. There is NO legal concept called "digital arrest" in India. Real CBI, ED, or police officers never interrogate, detain, or demand secrecy over video calls.',
          },
          {
            key: 'B',
            label: 'Stay on the call and explain you are innocent while showing your PAN',
            subtext: 'Try to clear your name quickly so they close the case.',
            verdict: 'unsafe',
            scoreValue: 20,
            nextNodeId: 'ed_2',
            explanation:
              'Staying on the call keeps you inside the scammer’s coercion script, and displaying identity documents exposes you to future identity theft.',
          },
          {
            key: 'C',
            label: 'Ask them to email the warrant and keep talking until it arrives',
            subtext: 'Wait for a PDF letter to verify whether they are real.',
            verdict: 'caution',
            scoreValue: 45,
            nextNodeId: 'ed_2',
            explanation:
              'Scammers easily forge PDF letters and badges. Never verify an authority using files sent by the caller themselves — hang up and verify independently.',
          },
        ],
      },
      ed_2: {
        id: 'ed_2',
        stepLabel: 'Stage 2 of 2',
        channel: 'Messaging Notice',
        callerLabel: 'Fictional Chat: "Senior Officer Verification"',
        fictionalQuote:
          'To pause the arrest warrant during financial audit, transfer 80% of your savings into our "RBI Safe Custody Account". It will be refunded after clearance.',
        contextNote:
          'They send a bank account number belonging to an unknown private entity or individual and demand a transfer within 20 minutes.',
        tacticHighlighted: 'Urgency Deadline + Fake "Safe Custody" Deposit',
        choices: [
          {
            key: 'A',
            label: 'Refuse, disconnect, block the number, and report at cybercrime.gov.in',
            subtext: 'Inform a trusted family member immediately.',
            verdict: 'safe',
            scoreValue: 85,
            nextNodeId: null,
            explanation:
              'Smart recovery. Neither RBI nor any investigative agency asks citizens to transfer savings into a "verification" or "safe custody" account.',
          },
          {
            key: 'B',
            label: 'Transfer a small amount first to prove cooperation',
            subtext: 'Send a partial deposit hoping they stop threatening you.',
            verdict: 'unsafe',
            scoreValue: 5,
            nextNodeId: null,
            explanation:
              'Sending any money confirms you are responsive to threats and almost always leads to escalating demands for more funds. Call 1930 immediately if money was sent.',
          },
          {
            key: 'C',
            label: 'Install their suggested screen-sharing app so they can "check your balance"',
            subtext: 'Allow them to verify your banking app directly.',
            verdict: 'unsafe',
            scoreValue: 0,
            nextNodeId: null,
            explanation:
              'Remote-access apps let scammers view OTPs, steal passwords, and drain accounts silently. Uninstall immediately and switch on Airplane Mode if installed.',
          },
        ],
      },
    },
  },
  {
    id: 'fake-parcel-customs',
    title: 'Fake Parcel / Customs Illegal-Item Demand',
    badge: 'Fictional · IVR Escalation',
    shortDesc: 'An automated call claims a courier in your name was seized at customs and transfers you to "cyber police".',
    scammerGoal: 'Use shock over an imaginary illegal parcel to push you into sharing Aadhaar details, staying on a call, and paying a "clearance bail fee".',
    startNodeId: 'pr_1',
    nodes: {
      pr_1: {
        id: 'pr_1',
        stepLabel: 'Stage 1 of 2',
        channel: 'Voice Call',
        callerLabel: 'Fictional Caller: "+91-XXXX-000192 (IVR Alert)"',
        fictionalQuote:
          'This is International Customs. A parcel booked with your Aadhaar was stopped containing illegal passports and restricted items. Press 1 to speak to Cyber Police right now.',
        contextNote:
          'You never ordered or shipped any international parcel. The call uses an automated voice prompt to create panic.',
        tacticHighlighted: 'Fear of Legal Trouble + Fake IVR Transfer',
        choices: [
          {
            key: 'A',
            label: 'Hang up immediately and ignore the prompt',
            subtext: 'Check real courier apps manually only if you actually ordered something.',
            verdict: 'safe',
            scoreValue: 100,
            nextNodeId: null,
            explanation:
              'Well handled. Legitimate customs and courier agencies never connect surprise robocalls directly to "cyber police" or demand instant online fines.',
          },
          {
            key: 'B',
            label: 'Press 1 to explain you never sent any parcel',
            subtext: 'Want to clear the misunderstanding right away.',
            verdict: 'caution',
            scoreValue: 40,
            nextNodeId: 'pr_2',
            explanation:
              'Pressing 1 connects you directly to a trained impersonator who will try to scare you with fake FIR threats. Hanging up early is always safer.',
          },
          {
            key: 'C',
            label: 'Read out your Aadhaar and bank details so they can confirm identity',
            subtext: 'Cooperate fully to avoid a complaint.',
            verdict: 'unsafe',
            scoreValue: 10,
            nextNodeId: 'pr_2',
            explanation:
              'Giving personal ID numbers to an unknown caller hands scammers the exact data they need to make their threats seem more believable.',
          },
        ],
      },
      pr_2: {
        id: 'pr_2',
        stepLabel: 'Stage 2 of 2',
        channel: 'Video Call',
        callerLabel: 'Fictional Transfer: "Mumbai Cyber Desk"',
        fictionalQuote:
          'To keep your bank accounts from being frozen today, pay a refundable ₹25,000 clearance bond via UPI right now and stay on video until we confirm.',
        contextNote:
          'The caller threatens immediate arrest if you leave the room or tell anyone about the parcel.',
        tacticHighlighted: 'Threat of Account Freeze + Advance Fee Demand',
        choices: [
          {
            key: 'A',
            label: 'Disconnect, block, and report the attempted scam on cybercrime.gov.in',
            subtext: 'Tell family and never send money.',
            verdict: 'safe',
            scoreValue: 85,
            nextNodeId: null,
            explanation:
              'Correct response. Government agencies do not charge refundable UPI bonds over video calls. Save the caller ID and report it on the official portal.',
          },
          {
            key: 'B',
            label: 'Pay the clearance bond expecting a refund in two hours',
            subtext: 'Settle quickly to avoid police coming home.',
            verdict: 'unsafe',
            scoreValue: 0,
            nextNodeId: null,
            explanation:
              'There is no refund. Scammers immediately invent a second "penalty fee". If money was lost, call 1930 and your bank fraud desk immediately.',
          },
          {
            key: 'C',
            label: 'Keep arguing with the caller to prove the parcel is fake',
            subtext: 'Refuse to pay but stay connected on video.',
            verdict: 'caution',
            scoreValue: 50,
            nextNodeId: null,
            explanation:
              'Even without paying, staying on video risks emotional exhaustion and accidental screen/face recording. End the call calmly.',
          },
        ],
      },
    },
  },
];
