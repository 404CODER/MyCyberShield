import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Gamepad2,
  LifeBuoy,
  ShieldCheck,
  SlidersHorizontal,
  Workflow,
} from 'lucide-react';
import { ASSETS, MALICIOUS_APP_CASES } from '../data/cybershieldData';
import { ModuleHeroBanner, ProgressBar } from '../components/CyberUI';
import {
  FakeAppGameSection,
  HowMaliciousAppsWorkSection,
  MobileSecurityChecklistSection,
  PermissionAnalyserSection,
  RemediationGuideSection,
  SafeInstallGuideSection,
  UnderstandingMaliciousAppsSection,
} from '../components/maliciousApps/MaliciousAppsSubsections';

type MaliciousAppsTab =
  | 'understanding'
  | 'how-it-works'
  | 'analyser'
  | 'safe-install'
  | 'checklist'
  | 'game'
  | 'remediation';

interface MaliciousAppsPageProps {
  completedIds: string[];
  onCompleteAudit: (appId: string, xpEarned: number) => void;
}

const TABS: Array<{
  id: MaliciousAppsTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'understanding', label: '1. Types', icon: BookOpen },
  { id: 'how-it-works', label: '2. How It Works', icon: Workflow },
  { id: 'analyser', label: '3. Analyser', icon: SlidersHorizontal },
  { id: 'safe-install', label: '4. Safe Install', icon: ShieldCheck },
  { id: 'checklist', label: '5. Checklist', icon: ClipboardCheck },
  { id: 'game', label: '6. Fake App Game', icon: Gamepad2 },
  { id: 'remediation', label: '7. If Installed', icon: LifeBuoy },
];

export function MaliciousAppsPage({
  completedIds,
  onCompleteAudit,
}: MaliciousAppsPageProps) {
  const [activeTab, setActiveTab] = useState<MaliciousAppsTab>('understanding');

  const auditedCaseCount = MALICIOUS_APP_CASES.filter((c) =>
    completedIds.includes(c.id)
  ).length;
  const gameCompleted = completedIds.includes('fake-app-game');

  const goToTab = (tab: MaliciousAppsTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8 pb-12">
      <ModuleHeroBanner
        imageSrc={ASSETS.maliciousApp}
        imageAlt="Isometric dark glass smartphone suspended above glowing permission grid nodes"
        kicker="Module 03 · Mobile Safety & Permission Lab"
        title="Malicious Application Awareness"
        description="Understand spyware, banking trojans, adware, ransomware, fake apps, and risky APK files. Inspect fictional permissions safely — CyberShield never downloads, installs, or executes apps."
      >
        <button
          type="button"
          onClick={() => goToTab('analyser')}
          className="inline-flex items-center gap-2 rounded-md bg-[#A9C9A3] px-5 py-2.5 text-sm font-semibold text-[#171A19] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Open Permission Analyser
        </button>
        <div className="min-w-[180px] max-w-xs flex-1">
          <ProgressBar
            value={auditedCaseCount}
            max={MALICIOUS_APP_CASES.length}
            label={`Apps Audited (${auditedCaseCount}/${MALICIOUS_APP_CASES.length})`}
            tone="sage"
            onDark
          />
        </div>
        {gameCompleted && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A9C9A3]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Game Completed
          </span>
        )}
      </ModuleHeroBanner>

      {/* Clean horizontal underline tab navigation */}
      <nav
        aria-label="Malicious application awareness sections"
        className="flex gap-1 overflow-x-auto border-b border-[var(--cs-border)] pb-px"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:px-3.5 sm:text-[13px] ${
                active
                  ? 'border-[var(--cs-bronze)] text-[var(--cs-bronze-deep)]'
                  : 'border-transparent text-[var(--cs-muted)] hover:border-[var(--cs-border)] hover:text-[var(--cs-ink)]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {activeTab === 'understanding' && (
        <UnderstandingMaliciousAppsSection onNext={() => goToTab('how-it-works')} />
      )}
      {activeTab === 'how-it-works' && (
        <HowMaliciousAppsWorkSection onNext={() => goToTab('analyser')} />
      )}
      {activeTab === 'analyser' && (
        <PermissionAnalyserSection
          completedIds={completedIds}
          onCompleteAudit={onCompleteAudit}
          onNext={() => goToTab('safe-install')}
        />
      )}
      {activeTab === 'safe-install' && (
        <SafeInstallGuideSection onNext={() => goToTab('checklist')} />
      )}
      {activeTab === 'checklist' && (
        <MobileSecurityChecklistSection onNext={() => goToTab('game')} />
      )}
      {activeTab === 'game' && (
        <FakeAppGameSection
          onCompleteAudit={onCompleteAudit}
          onNext={() => goToTab('remediation')}
        />
      )}
      {activeTab === 'remediation' && <RemediationGuideSection />}
    </div>
  );
}
