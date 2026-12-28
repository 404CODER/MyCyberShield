import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CYBER_SAFETY_TIPS,
  GOVERNMENT_HELPLINES,
  OFFICIAL_CYBERCRIME_PORTAL,
  OFFICIAL_GOVERNMENT_RESOURCES,
  QUICK_INCIDENT_GUIDES,
  formatTelHref,
  getTipIndexForDate,
} from './indianEmergencySupport';
import { isSafeHttpUrl } from '../utils/security';

test('GOVERNMENT_HELPLINES contains exact 5 official Indian numbers with accurate scope flags', () => {
  const numbers = GOVERNMENT_HELPLINES.map((h) => h.number);
  assert.deepEqual(numbers, ['1930', '112', '181', '1098', '14567']);

  for (const line of GOVERNMENT_HELPLINES) {
    assert.match(formatTelHref(line.number), /^tel:\d+$/);
    assert.ok(line.description.length > 20);
  }

  const cyberOnly = GOVERNMENT_HELPLINES.filter((h) => h.cybercrimeOnly).map((h) => h.number);
  assert.deepEqual(cyberOnly, ['1930']);

  const generalHelplines = GOVERNMENT_HELPLINES.filter((h) => !h.cybercrimeOnly);
  assert.equal(generalHelplines.length, 4);
  for (const h of generalHelplines) {
    assert.match(h.description.toLowerCase(), /not exclusively a cybercrime helpline/);
  }
});

test('QUICK_INCIDENT_GUIDES covers all 6 requested scenarios with clear steps and 1930 guidance', () => {
  const ids = QUICK_INCIDENT_GUIDES.map((g) => g.id);
  assert.deepEqual(ids, [
    'money_transferred',
    'otp_shared',
    'suspicious_apk',
    'phishing_clicked',
    'digital_arrest',
    'social_compromised',
  ]);

  for (const guide of QUICK_INCIDENT_GUIDES) {
    assert.ok(guide.steps.length >= 4, `Expected >= 4 steps for ${guide.id}`);
    assert.ok(guide.avoid.length > 10);
  }

  const financial = QUICK_INCIDENT_GUIDES.filter((g) => g.financialFraudRecommended);
  assert.deepEqual(
    financial.map((g) => g.id),
    ['money_transferred', 'otp_shared']
  );
  assert.ok(financial[0].steps[0].includes('1930'));
});

test('CYBER_SAFETY_TIPS covers requested core topics and rotates deterministically by day', () => {
  assert.ok(CYBER_SAFETY_TIPS.length >= 6);
  const combined = CYBER_SAFETY_TIPS.map((t) => `${t.topic} ${t.tip}`.toLowerCase()).join(' ');
  assert.ok(combined.includes('otp'));
  assert.ok(combined.includes('apk'));
  assert.ok(combined.includes('payment'));
  assert.ok(combined.includes('video-call arrest'));
  assert.ok(combined.includes('domain'));
  assert.ok(combined.includes('two-factor'));

  const day1 = new Date('2026-12-27T00:00:00Z');
  const day2 = new Date('2026-12-28T00:00:00Z');
  const idx1 = getTipIndexForDate(day1, CYBER_SAFETY_TIPS.length);
  const idx2 = getTipIndexForDate(day2, CYBER_SAFETY_TIPS.length);
  assert.equal(idx2, (idx1 + 1) % CYBER_SAFETY_TIPS.length);
  assert.equal(getTipIndexForDate(day1, 0), 0);
});

test('OFFICIAL_GOVERNMENT_RESOURCES exposes only the 3 verified safe HTTPS portals', () => {
  assert.equal(OFFICIAL_CYBERCRIME_PORTAL, 'https://cybercrime.gov.in/');
  assert.deepEqual(
    OFFICIAL_GOVERNMENT_RESOURCES.map((r) => r.url),
    [
      'https://cybercrime.gov.in/',
      'https://www.cert-in.org.in/',
      'https://www.india.gov.in/',
    ]
  );
  for (const res of OFFICIAL_GOVERNMENT_RESOURCES) {
    assert.equal(isSafeHttpUrl(res.url), true);
  }
});
