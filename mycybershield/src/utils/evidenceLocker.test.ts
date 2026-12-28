import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEvidenceRecord,
  formatEvidenceExportJson,
  formatEvidenceExportText,
  getEvidenceStorageKey,
  sortEvidenceChronologically,
  validateEvidenceInput,
} from './evidenceLocker';

test('validateEvidenceInput rejects empty entries, dangerous URL schemes, and flags OTPs', () => {
  const empty = validateEvidenceInput({
    title: 'ab',
    notes: '',
    suspiciousUrlInput: '',
    messageText: '',
    incidentTimestamp: '',
  });
  assert.equal(empty.ok, false);
  assert.ok(empty.errors.length >= 2);

  const dangerousUrl = validateEvidenceInput({
    title: 'Fake login',
    notes: 'Clicked link',
    suspiciousUrlInput: 'javascript:alert(1)',
    messageText: '',
    incidentTimestamp: '2026-12-27T10:00',
  });
  assert.equal(dangerousUrl.ok, false);

  const otpSample = validateEvidenceInput({
    title: 'OTP call',
    notes: 'Caller asked for my OTP 492817',
    suspiciousUrlInput: 'http://demo-bank.click',
    messageText: '',
    incidentTimestamp: '2026-12-27T10:00',
  });
  assert.equal(otpSample.ok, true);
  assert.ok(otpSample.sensitiveWarnings.length > 0);
});

test('buildEvidenceRecord redacts sensitive text and blocks non-image data URLs', () => {
  const rec = buildEvidenceRecord({
    title: 'Phishing SMS',
    category: 'phishing',
    incidentTimestamp: '2026-12-27T11:30',
    notes: 'Shared OTP 123456 briefly',
    urls: ['http://fake-bank.click'],
    messageText: 'Your OTP is 654321',
    redactBeforeSave: true,
    attachmentDataUrl: 'data:text/html,<script>alert(1)</script>',
    attachmentName: 'evil.html',
  });
  assert.equal(rec.redactedSensitive, true);
  assert.equal(rec.attachmentDataUrl, undefined);
  assert.ok(!rec.notes.includes('123456'));
  assert.ok(!rec.messageText.includes('654321'));
});

test('sortEvidenceChronologically orders newest first and exporters preserve 1930 guidance', () => {
  const older = buildEvidenceRecord({
    title: 'Older event',
    category: 'phishing',
    incidentTimestamp: '2026-12-25T09:00',
    notes: 'First SMS',
    urls: [],
    messageText: '',
    redactBeforeSave: false,
  });
  const newer = buildEvidenceRecord({
    title: 'Newer event',
    category: 'financial_fraud',
    incidentTimestamp: '2026-12-27T14:00',
    notes: 'UPI alert',
    urls: ['https://example.org'],
    messageText: '',
    redactBeforeSave: false,
  });

  const sorted = sortEvidenceChronologically([older, newer]);
  assert.equal(sorted[0].title, 'Newer event');
  assert.equal(sorted[1].title, 'Older event');

  const txt = formatEvidenceExportText(sorted);
  assert.ok(txt.includes('CYBERSHIELD'));
  assert.ok(txt.includes('1930'));
  assert.ok(txt.includes('https://cybercrime.gov.in/'));

  const jsonParsed = JSON.parse(formatEvidenceExportJson(sorted)) as { count: number; records: Array<{ title: string }> };
  assert.equal(jsonParsed.count, 2);
  assert.equal(jsonParsed.records[0].title, 'Newer event');
  assert.match(getEvidenceStorageKey('user/123'), /^cybershield_evidence_locker_v1_user123$/);
});
