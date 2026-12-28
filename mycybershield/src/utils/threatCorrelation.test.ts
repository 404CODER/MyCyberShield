import test from 'node:test';
import assert from 'node:assert/strict';
import { buildThreatArtifact, correlateThreatArtifacts } from './threatCorrelation';

test('correlateThreatArtifacts links SMS message and URL sharing the same suspicious domain', () => {
  const sms = buildThreatArtifact({
    id: 'sms-1',
    source: 'message',
    label: 'KYC expiry SMS',
    text: 'Urgent KYC update! Verify at http://demo-kyc-alert.click/login or call +919876543210',
    riskScore: 62,
    riskLevel: 'high',
  });
  const urlCheck = buildThreatArtifact({
    id: 'url-1',
    source: 'url',
    label: 'URL inspection',
    url: 'http://demo-kyc-alert.click/verify',
    riskScore: 54,
    riskLevel: 'high',
  });

  const clusters = correlateThreatArtifacts([sms, urlCheck]);
  const domainCluster = clusters.find((c) => c.kind === 'domain' && c.value === 'demo-kyc-alert.click');
  assert.ok(domainCluster);
  assert.deepEqual(domainCluster.sources.sort(), ['message', 'url']);
  assert.equal(domainCluster.combinedRiskScore, 72);
});

test('correlateThreatArtifacts links QR UPI payload with message UPI ID', () => {
  const qr = buildThreatArtifact({
    id: 'qr-1',
    source: 'qr',
    label: 'QR scan',
    text: 'upi://pay?pa=refund-demo@okaxis&am=4999',
    riskScore: 70,
    riskLevel: 'high',
  });
  const msg = buildThreatArtifact({
    id: 'msg-1',
    source: 'message',
    label: 'Refund WhatsApp',
    text: 'Scan QR or send to refund-demo@okaxis to receive your refund',
    riskScore: 48,
    riskLevel: 'medium',
  });

  const clusters = correlateThreatArtifacts([qr, msg]);
  assert.ok(clusters.some((c) => c.kind === 'upi' && c.value === 'refund-demo@okaxis'));
});

test('correlateThreatArtifacts links APK cue across message and app permission audit', () => {
  const msg = buildThreatArtifact({
    id: 'm1',
    source: 'message',
    label: 'Delivery APK',
    text: 'Install parcel-tracker.apk to confirm address',
    riskScore: 65,
    riskLevel: 'high',
  });
  const perm = buildThreatArtifact({
    id: 'p1',
    source: 'permissions',
    label: 'Courier App audit',
    text: 'Permissions audit',
    hasApkCue: true,
    riskScore: 75,
    riskLevel: 'critical',
  });

  const clusters = correlateThreatArtifacts([msg, perm]);
  const apkCluster = clusters.find((c) => c.kind === 'apk');
  assert.ok(apkCluster);
  assert.equal(apkCluster.combinedRiskScore, 85);
});

test('correlateThreatArtifacts returns empty when fewer than 2 artifacts or no shared cues', () => {
  const single = buildThreatArtifact({
    id: 's1',
    source: 'url',
    label: 'Example',
    url: 'https://example.com',
    riskScore: 5,
    riskLevel: 'low',
  });
  assert.deepEqual(correlateThreatArtifacts([single]), []);

  const other = buildThreatArtifact({
    id: 's2',
    source: 'message',
    label: 'Appointment reminder',
    text: 'Reminder for your clinic visit tomorrow at 10 AM',
    riskScore: 5,
    riskLevel: 'low',
  });
  assert.deepEqual(correlateThreatArtifacts([single, other]), []);
});
