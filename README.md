# 🛡️ CyberShield
### Cybercrime Prevention, Protection & Awareness Platform

<p align="center">
  <strong>Recognise Threats. Verify Before You Trust. Stay Cyber Safe.</strong>
</p>

<p align="center">
  A unified cybersecurity awareness platform designed to help users identify, understand, and respond to common digital threats such as phishing attacks, digital arrest scams, and malicious applications.
</p>

---

## 📌 Project Overview

**CyberShield** is a web-based cybersecurity awareness and assistance platform developed to improve digital safety among everyday internet users.

As digital services become an essential part of daily life, cyber threats such as phishing messages, fraudulent websites, digital arrest scams, and malicious mobile applications are becoming increasingly concerning.

Many users lack the technical knowledge required to recognise suspicious digital activities or understand the appropriate steps to take when they encounter a potential cyber threat.

CyberShield addresses this gap by bringing cybersecurity education, suspicious-content assessment, interactive learning, and incident-reporting guidance together in one accessible platform.

The platform focuses on three core pillars:

- **Prevention** – Educating users about common cyber threats and how to avoid them.
- **Protection** – Helping users assess suspicious links, messages, QR codes, and application permissions.
- **Awareness** – Improving cybersecurity knowledge through interactive simulations, quizzes, and learning resources.

---

## 🎯 Problem Statement

The increasing use of smartphones, online banking, social media, digital payments, and internet-based services has created new opportunities for cybercriminals.

Users are frequently exposed to:

- Phishing messages and fraudulent websites.
- Digital arrest scams involving impersonation of police officers and government authorities.
- Malicious mobile applications requesting excessive or suspicious permissions.
- Fake QR codes and misleading payment links.
- Social engineering attacks designed to manipulate users into sharing confidential information or transferring money.

Existing cybersecurity resources are often distributed across multiple platforms. Many users do not know how to evaluate suspicious content or where to seek help after encountering a cyber incident.

There is a need for a unified, user-friendly platform that combines cybersecurity awareness, basic threat assessment, interactive education, and reporting assistance.

---

## 💡 Proposed Solution

CyberShield provides a centralized web platform that helps users understand cyber threats and make safer digital decisions.

It combines educational resources with interactive tools to help users:

1. Understand common cybersecurity threats.
2. Assess suspicious messages and URLs.
3. Learn about risky mobile application permissions.
4. Identify warning signs through realistic scam simulations.
5. Improve cybersecurity knowledge through quizzes and learning modules.
6. Find appropriate official channels for reporting cyber incidents.

CyberShield is an awareness and assistance platform. It is not intended to replace antivirus software, professional security tools, law enforcement, or official cybercrime reporting systems.

---

## ✨ Key Features

### 1. Phishing Awareness
Provides educational information about phishing attacks, common warning signs, suspicious messages, fraudulent websites, and methods used by attackers to deceive users.

### 2. Digital Arrest Scam Awareness
Explains digital arrest scams, impersonation tactics, fake legal threats, and psychological manipulation techniques. Helps users recognise warning signs and understand safe response steps.

### 3. Malicious Application Awareness
Provides educational assessment of mobile application permissions and explains why certain permissions may present privacy or security risks.

### 4. AI-Assisted Threat Analysis
Where the Gemini integration is configured, suspicious messages or URLs can be analysed to provide explanations and awareness-oriented guidance.

Analysis results should be treated as advisory, not as a guarantee that content is safe or malicious.

### 5. URL Inspection
Helps users examine suspicious URLs using available inspection rules and indicators, such as unusual URL structures, suspicious patterns, and other configured checks.

Website inspection may be limited by browser restrictions, inaccessible websites, and server-side protections.

### 6. QR Code / Quishing Awareness
Helps users understand QR-code phishing (quishing) risks and inspect decoded QR destinations before deciding whether to open them.

### 7. Interactive Cybersecurity Simulations
Provides scenario-based learning experiences that demonstrate how phishing and other cyber scams work.

Users can identify suspicious elements, make decisions, and learn from the resulting explanations.

### 8. Cybersecurity Quiz
Interactive quizzes help users evaluate their cybersecurity knowledge and reinforce safe online practices.

### 9. Learning Hub
A centralized learning area containing cybersecurity awareness material, prevention tips, and educational resources.

### 10. Reporting Assistance
Provides guidance for responding to cyber incidents and directs users to relevant official reporting channels.

For India:

- National Cyber Crime Reporting Portal: https://cybercrime.gov.in/
- Financial cyber fraud helpline: **1930**
- CEIR – Lost or stolen mobile reporting: https://www.ceir.gov.in/
- Sanchar Saathi: https://sancharsaathi.gov.in/
- Emergency response: **112**

CyberShield provides guidance and links to official services. It does not independently register police complaints or submit reports on behalf of users.

### 11. User Dashboard and Progress Tracking
Where implemented and connected to persistent storage, users can view their cybersecurity learning progress, assessment results, and activity information.

### 12. Cybersecurity Chatbot
Where implemented, the chatbot provides conversational cybersecurity awareness assistance and helps users understand common threats and safe practices.

---

## 🧰 Technology Stack

The following table describes the technologies associated with the project. Confirm each item against the actual source code and configuration before treating it as a verified implementation detail.

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | Component-based user interface |
| Programming Language | TypeScript | Type-safe application development |
| Styling | Tailwind CSS / CSS | Responsive interface and styling |
| Development Environment | Google AI Studio | AI-assisted application development |
| AI Integration | Gemini API (if configured) | AI-assisted explanations and threat analysis |
| Backend / Database | Supabase (if configured) | Authentication and persistent data storage |
| Icons | Lucide (if present) | Interface icons |
| Data Visualization | Recharts (if present) | Charts and progress visualizations |

**Note:** The exact installed libraries and configured services should be confirmed using the repository's dependency files and environment configuration.

---

## 🏗️ System Architecture

CyberShield follows a modular web-application approach.

```text
                  ┌──────────────────────────┐
                  │          USER            │
                  └────────────┬─────────────┘
                               │
                               ▼
                  ┌──────────────────────────┐
                  │      CYBERSHIELD UI      │
                  │       React Frontend     │
                  └────────────┬─────────────┘
                               │
                               ▼
                  ┌──────────────────────────┐
                  │     FEATURE MODULES      │
                  ├──────────────────────────┤
                  │ Phishing Awareness       │
                  │ Digital Arrest Awareness │
                  │ URL Inspection           │
                  │ QR Code Analysis         │
                  │ App Permission Analysis  │
                  │ Quizzes & Simulations    │
                  │ Learning Hub             │
                  │ Reporting Assistance     │
                  └────────────┬─────────────┘
                               │
                               ▼
                  ┌──────────────────────────┐
                  │   ANALYSIS / APP LOGIC   │
                  ├──────────────────────────┤
                  │ Rule-based Checks        │
                  │ URL / QR Processing      │
                  │ Permission Risk Checks   │
                  │ Optional AI Integration │
                  └────────────┬─────────────┘
                               │
                               ▼
                  ┌──────────────────────────┐
                  │     RESULT & GUIDANCE    │
                  │                          │
                  │ Risk Indicators          │
                  │ Explanations             │
                  │ Safety Recommendations  │
                  │ Learning Resources       │
                  └──────────────────────────┘
```

Optional integrations, such as Gemini API and Supabase, are used only where configured in the application.

---

## 🔄 Application Workflow

1. **User Interaction:** The user accesses CyberShield through a web browser.
2. **Feature Selection:** The user selects an awareness module or analysis tool.
3. **Input Processing:** The application receives the relevant input, such as a URL, message, QR code, or permission information.
4. **Analysis:** The application performs the configured checks using its analysis logic and optional external services.
5. **Result Generation:** The platform displays relevant indicators, explanations, and safety recommendations.
6. **Awareness and Prevention:** The user receives guidance to make a safer digital decision.

---

## 🔐 Security and Privacy Considerations

CyberShield is designed around responsible cybersecurity awareness.

- Suspicious URLs should not be opened automatically.
- Suspicious application files should not be executed by the platform.
- API keys and sensitive credentials should not be committed to public repositories.
- External API integrations should be configured securely.
- User inputs should be validated before processing.
- AI-generated assessments should be treated as advisory.
- The platform should clearly communicate analysis limitations.
- Users should be directed to official reporting channels for actual cyber incidents.

**Important:** CyberShield is not a full antivirus, malware sandbox, forensic investigation system, or guaranteed malicious-URL detection engine.

---

## 📊 Expected Impact

CyberShield aims to:

- Improve awareness of common cyber threats.
- Help users recognise suspicious digital communication.
- Encourage safer browsing and application-permission practices.
- Educate users about digital arrest scams and social engineering.
- Improve cybersecurity knowledge through interactive learning.
- Help users identify appropriate official reporting channels.
- Promote responsible digital behaviour.

---

## 🚀 Future Enhancements

Potential future improvements include:

- Expanded threat intelligence integration.
- More advanced URL reputation analysis.
- Improved QR-code destination assessment.
- Additional regional-language support.
- More realistic interactive cybersecurity simulations.
- Enhanced learning analytics and progress tracking.
- Secure incident evidence management.
- Improved accessibility and mobile experience.
- Expanded cybersecurity awareness content.
- More comprehensive reporting guidance.

These are future enhancement areas and should not be interpreted as currently implemented features.

---

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm or another supported package manager
- Git
- A compatible code editor

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/CyberShield.git
```

### 2. Navigate to the Project

```bash
cd CyberShield
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

If the application uses external services such as Gemini API or Supabase, configure the required environment variables.

Create a local `.env` file using the variable names expected by the application.

Example placeholders:

```env
GEMINI_API_KEY=your_gemini_api_key
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Important:**
- These are example names, not a guarantee that the current code uses them.
- Check the source code for the exact variable names.
- Do not commit `.env` files or secret API keys.
- Use a secure server-side endpoint for private API credentials.
- Public client-side configuration must never contain privileged service-role keys.

### 5. Run the Development Server

```bash
npm run dev
```

The exact development command may vary depending on the build tool and scripts defined in `package.json`.

---

## 📁 Suggested Repository Structure

```text
CyberShield/
│
├── public/
│   ├── images/
│   └── assets/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── modules/
│   ├── services/
│   ├── hooks/
│   ├── utils/
│   ├── assets/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

This is an illustrative structure. The actual repository structure may differ.

---

## 🧪 Testing and Validation

Before using CyberShield for real-world decisions, test the implemented features with controlled examples.

Suggested validation areas:

- Phishing-message examples.
- Suspicious and legitimate URL examples.
- QR codes containing known test destinations.
- Mobile application permission scenarios.
- Digital arrest scam awareness scenarios.
- Quiz scoring and feedback.
- Official reporting links.
- Responsive behaviour on desktop and mobile devices.
- Error handling when external services are unavailable.

Do not use real victims' private information or execute suspicious links and files during testing.

---

## ⚠️ Limitations

- URL analysis cannot guarantee the detection of every malicious website.
- Website content inspection may be restricted by browser security policies or website access controls.
- Permission assessment is educational and does not constitute a complete malware scan.
- AI-generated explanations may be inaccurate or incomplete.
- QR-code analysis depends on successful decoding and destination inspection.
- Reporting assistance does not replace official police or government procedures.
- The platform's capabilities depend on the integrations and features actually configured in the deployed version.

---

## 👥 Project Team

**Institution:** RNS Institute of Technology (RNSIT), Bengaluru  
**Department:** Computer Science and Engineering – Cyber Security  
**Academic Year:** 2026–2027

| Team Member | USN |
|---|---|
| Raghava BC | 1RN25CY021 |
| Gautam M | 1RN25CY040 |
| Druva D | 1RN25CY037 |
| Manoj K | 1RN25CY061 |

**Project Guide:** Ms. Bhavana M  
Assistant Professor

---

## 🎓 Academic Project

This project is developed as part of the Community Project initiative at RNS Institute of Technology.

**Project Title:**

CYBER SECURITY AWARENESS PLATFORM FOR PHISHING, DIGITAL ARREST SCAMS, AND MALICIOUS APPLICATIONS

**Project Name:** CyberShield

---

## 🤝 Contributions

Suggestions, feedback, and contributions that improve cybersecurity awareness, accessibility, usability, and responsible digital safety practices are welcome.

For major changes, please discuss the proposed improvements before submitting a pull request.

---

## 📜 License

Choose and add an appropriate open-source license before publishing this repository.

If no license is included, the project remains under its default copyright terms and should not be assumed to permit reuse or redistribution.

---

<p align="center">
  <strong>CYBERSHIELD</strong>
  <br/>
  Prevention. Protection. Awareness.
  <br/>
  <em>Building a safer digital environment, one informed user at a time.</em>
</p>
