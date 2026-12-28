import React from 'react';
import { ExternalLink, PhoneCall } from 'lucide-react';
import {
  OFFICIAL_CYBERCRIME_PORTAL,
  formatTelHref,
} from '../data/indianEmergencySupport';
import { isSafeHttpUrl } from '../utils/security';
import { useAccessibility } from '../context/AccessibilityContext';

export function EmergencySupportBar() {
  const { language } = useAccessibility();
  const isKn = language === 'kn';
  const safePortal = isSafeHttpUrl(OFFICIAL_CYBERCRIME_PORTAL)
    ? OFFICIAL_CYBERCRIME_PORTAL
    : 'https://cybercrime.gov.in/';

  return (
    <div
      role="region"
      aria-label="Indian Cyber Emergency Support"
      className="w-full border-b border-[rgba(244,240,232,0.12)] bg-[#171A19] text-[#F4F0E8] lg:sticky lg:top-0 lg:z-40"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3 py-1.5 text-[11px] leading-tight sm:px-6 lg:h-9 lg:flex-nowrap lg:px-5 lg:py-0">
        {/* Urgent financial fraud message */}
        <p className="min-w-0 font-medium text-[#E9E6DD] sm:text-xs">
          {isKn ? (
            <>
              ಆರ್ಥಿಕ ಸೈಬರ್ ವಂಚನೆಯಾಗಿದೆಯೇ? ತಕ್ಷಣ{' '}
              <a
                href={formatTelHref('1930')}
                className="font-mono font-semibold tabular-nums text-[#A9C9A3] underline decoration-[#A9C9A3]/50 underline-offset-2 transition-colors hover:text-[#F4F0E8]"
              >
                1930
              </a>{' '}
              ಗೆ ಕರೆ ಮಾಡಿ.
            </>
          ) : (
            <>
              Victim of financial cyber fraud? Call{' '}
              <a
                href={formatTelHref('1930')}
                className="font-mono font-semibold tabular-nums text-[#A9C9A3] underline decoration-[#A9C9A3]/50 underline-offset-2 transition-colors hover:text-[#F4F0E8]"
              >
                1930
              </a>{' '}
              immediately.
            </>
          )}
        </p>

        {/* Clickable helplines + official portal CTA */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 shrink-0">
          <a
            href={formatTelHref('1930')}
            aria-label="Call 1930 National Cyber Crime Helpline"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-[#F4F0E8] transition-colors hover:text-[#A9C9A3]"
          >
            <PhoneCall className="h-3 w-3 shrink-0 text-[#A9C9A3]" aria-hidden="true" />
            <span className="font-mono font-semibold tabular-nums">1930</span>
            <span className="hidden xl:inline text-[#B1B5AE]">
              {isKn ? '– ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಅಪರಾಧ ಸಹಾಯವಾಣಿ' : '– National Cyber Crime Helpline'}
            </span>
            <span className="hidden sm:inline xl:hidden text-[#B1B5AE]">
              {isKn ? 'ಸೈಬರ್' : 'Cyber Crime'}
            </span>
          </a>

          <span className="hidden h-3 w-px bg-[rgba(244,240,232,0.18)] sm:inline-block" aria-hidden="true" />

          <a
            href={formatTelHref('112')}
            aria-label="Call 112 National Emergency Response Support System"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-[#F4F0E8] transition-colors hover:text-[#D4AD86]"
          >
            <PhoneCall className="h-3 w-3 shrink-0 text-[#D4AD86]" aria-hidden="true" />
            <span className="font-mono font-semibold tabular-nums">112</span>
            <span className="hidden xl:inline text-[#B1B5AE]">
              {isKn ? '– ರಾಷ್ಟ್ರೀಯ ತುರ್ತು ಸಹಾಯ' : '– National Emergency Support'}
            </span>
            <span className="hidden sm:inline xl:hidden text-[#B1B5AE]">
              {isKn ? 'ತುರ್ತು' : 'Emergency'}
            </span>
          </a>

          <a
            href={safePortal}
            target="_blank"
            rel="noopener noreferrer"
            className="cs-press inline-flex items-center gap-1 rounded border border-[#A9C9A3]/45 bg-[#A9C9A3]/14 px-2.5 py-1 text-[11px] font-semibold text-[#A9C9A3] whitespace-nowrap shrink-0 transition-colors hover:bg-[#A9C9A3] hover:text-[#171A19]"
          >
            <span>{isKn ? 'ದೂರು ದಾಖಲಿಸಿ' : 'Report Cybercrime'}</span>
            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
