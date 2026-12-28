import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeMessageInput,
  buildUnifiedThreatReport,
  buildUrlIndicators,
  classifyQrPayload,
  extractMessageEntities,
  extractPermissionsFromManifestText,
  normalizeUrlCandidate,
  scoreToRiskLevel,
} from './threatEngine.ts';
import { isBlockedIpAddress, validateSafePublicTarget } from '../server/websiteInspector.ts';

test('scoreToRiskLevel maps 0-100 thresholds accurately', () => {
  assert.equal(scoreToRiskLevel(0), 'low');
  assert.equal(scoreToRiskLevel(24), 'low');
  assert.equal(scoreToRiskLevel(25), 'medium');
  assert.equal(scoreToRiskLevel(49), 'medium');
  assert.equal(scoreToRiskLevel(50), 'high');
  assert.equal(scoreToRiskLevel(74), 'high');
  assert.equal(scoreToRiskLevel(75), 'critical');
  assert.equal(scoreToRiskLevel(140), 'critical');
});

test('extractMessageEntities extracts URLs, phones, and emails safely', () => {
  const entities = extractMessageEntities(
    'Urgent KYC alert from support@fake-bank.xyz. Call +91-9876543210 or visit http://verify-demo.click/login?id=1'
  );
  assert.ok(entities.urls.some((u) => u.includes('verify-demo.click')));
  assert.ok(entities.phones.some((p) => p.includes('9876543210')));
  assert.deepEqual(entities.emails, ['support@fake-bank.xyz']);
});

test('analyzeMessageInput detects digital arrest and OTP theft cues', () => {
  const res = analyzeMessageInput(
    'URGENT: You are under Digital Arrest by CBI. Share your OTP immediately and transfer security deposit within 30 minutes. Do not tell family.'
  );
  assert.equal(res.categoryHint.includes('Credential') || res.categoryHint.includes('Digital Arrest'), true);
  assert.ok(res.indicators.some((i) => i.id === 'msg-digital-arrest'));
  assert.ok(res.indicators.some((i) => i.id === 'msg-otp-request'));
  assert.ok(res.indicators.some((i) => i.id === 'msg-secrecy'));
});

test('normalizeUrlCandidate blocks dangerous schemes and normalizes bare hosts', () => {
  assert.equal(normalizeUrlCandidate('javascript:alert(1)').blockedScheme, true);
  assert.equal(normalizeUrlCandidate('data:text/html,hi').blockedScheme, true);
  const bare = normalizeUrlCandidate('example.com/help');
  assert.equal(bare.valid, true);
  assert.equal(bare.normalized, 'https://example.com/help');
});

test('buildUrlIndicators flags suspicious schemes, raw IP, and APK downloads', () => {
  const jsUrl = buildUrlIndicators('javascript:alert(1)');
  assert.ok(jsUrl.indicators.some((i) => i.id === 'url-dangerous-scheme'));

  const apkUrl = buildUrlIndicators('http://198.51.100.10/bank-update.apk?token=abc');
  assert.ok(apkUrl.indicators.some((i) => i.id === 'url-executable-download'));
  assert.ok(apkUrl.indicators.some((i) => i.id === 'url-suspicious-query'));
});

test('buildUnifiedThreatReport deduplicates indicators and caps score at 100', () => {
  const report = buildUnifiedThreatReport({
    message:
      'URGENT CBI Digital Arrest! Share your OTP now, install update.apk, transfer security deposit within 10 minutes, do not tell anyone! http://bit.ly/demo-kyc',
    url: 'http://bit.ly/demo-kyc',
  });
  assert.ok(report.score <= 100);
  assert.equal(report.riskLevel, 'critical');
  const ids = report.indicators.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(report.limitations.length >= 2);
});

test('classifyQrPayload flags UPI payment traps and dangerous schemes', () => {
  const upi = classifyQrPayload('upi://pay?pa=demo@okaxis&am=5000');
  assert.equal(upi.type, 'upi');
  assert.ok(upi.indicators.some((i) => i.id === 'qr-upi-payment'));

  const unsafe = classifyQrPayload('javascript:alert(1)');
  assert.equal(unsafe.type, 'text');
  assert.ok(unsafe.indicators.some((i) => i.id === 'qr-dangerous-scheme'));

  const url = classifyQrPayload('https://example.org/docs');
  assert.equal(url.type, 'url');
  assert.equal(url.extractedUrl, 'https://example.org/docs');
});

test('extractPermissionsFromManifestText parses Android permission strings', () => {
  const parsed = extractPermissionsFromManifestText(`
    <uses-permission android:name="android.permission.READ_SMS" />
    <uses-permission android:name="android.permission.BIND_ACCESSIBILITY_SERVICE" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_PHONE_STATE" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
  `);
  assert.deepEqual(parsed.rawPermissions, [
    'android.permission.BIND_ACCESSIBILITY_SERVICE',
    'android.permission.CAMERA',
    'android.permission.READ_PHONE_STATE',
    'android.permission.READ_SMS',
    'android.permission.SYSTEM_ALERT_WINDOW',
  ]);
  assert.ok(parsed.matchedAppKeys.includes('sms'));
  assert.ok(parsed.matchedAppKeys.includes('accessibility'));
  assert.ok(parsed.matchedAppKeys.includes('camera'));
  assert.ok(parsed.matchedAppKeys.includes('phone'));
  assert.ok(parsed.matchedAppKeys.includes('overlay'));
});

test('isBlockedIpAddress blocks private, loopback, link-local, metadata, and mapped IPv6', () => {
  for (const blocked of [
    '127.0.0.1',
    '10.0.0.5',
    '172.16.0.1',
    '192.168.1.1',
    '169.254.169.254',
    '100.64.0.10',
    '0.0.0.0',
    '224.0.0.1',
    '::1',
    'fe80::1',
    'fd00::1',
    '::ffff:127.0.0.1',
    'not-an-ip',
  ]) {
    assert.equal(isBlockedIpAddress(blocked), true, `Expected ${blocked} to be blocked`);
  }
  assert.equal(isBlockedIpAddress('93.184.216.34'), false);
  assert.equal(isBlockedIpAddress('8.8.8.8'), false);
});

test('validateSafePublicTarget rejects localhost, metadata, and non-HTTP schemes', async () => {
  await assert.rejects(() => validateSafePublicTarget('http://localhost:3000'));
  await assert.rejects(() => validateSafePublicTarget('http://127.0.0.1:3000'));
  await assert.rejects(() => validateSafePublicTarget('http://169.254.169.254/latest/meta-data/'));
  await assert.rejects(() => validateSafePublicTarget('http://metadata.google.internal/'));
  await assert.rejects(() => validateSafePublicTarget('javascript:alert(1)'));
  await assert.rejects(() => validateSafePublicTarget('http://user:pass@example.com'));
});
