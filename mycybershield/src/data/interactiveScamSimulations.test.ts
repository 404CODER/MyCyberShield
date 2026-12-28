import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HOTSPOT_POINTS,
  INTERACTIVE_SCAM_SCENARIOS,
  VERDICT_POINTS,
  scoreInteractiveScenario,
  summarizeInteractiveSuite,
} from './interactiveScamSimulations.ts';

test('includes all 10 required realistic fictional incident scenarios', () => {
  assert.equal(INTERACTIVE_SCAM_SCENARIOS.length, 10);

  const ids = new Set(INTERACTIVE_SCAM_SCENARIOS.map((s) => s.id));
  assert.equal(ids.size, 10, 'scenario IDs must be unique');

  const requiredIds = [
    'electricity-bill-apk',
    'fake-echallan-qr',
    'bank-kyc-otp',
    'digital-arrest-scam',
    'fake-job-offer',
    'instagram-verification-phish',
    'fake-parcel-delivery-sms',
    'upi-collect-request',
    'screen-sharing-app-scam',
    'ai-voice-emergency-scam',
  ];

  for (const id of requiredIds) {
    assert.ok(ids.has(id), `missing required scenario: ${id}`);
  }
});

test('every scenario has valid hotspots, inline segment references, and safe actions', () => {
  for (const scenario of INTERACTIVE_SCAM_SCENARIOS) {
    assert.ok(scenario.title.length > 5);
    assert.ok(scenario.hotspots.length >= 3, `${scenario.id} should have at least 3 hotspots`);
    assert.ok(scenario.safeActions.length >= 3, `${scenario.id} should have at least 3 safe actions`);
    assert.ok(scenario.verdictExplanation.length > 20);
    assert.ok(scenario.fictionalNotice.toLowerCase().includes('fictional'));

    const hotspotIds = new Set(scenario.hotspots.map((h) => h.id));
    assert.equal(hotspotIds.size, scenario.hotspots.length, `duplicate hotspot ID in ${scenario.id}`);

    const referencedIds = new Set<string>();
    for (const seg of scenario.messageSegments) {
      if (seg.hotspotId) {
        assert.ok(
          hotspotIds.has(seg.hotspotId),
          `${scenario.id} segment references unknown hotspot ${seg.hotspotId}`
        );
        referencedIds.add(seg.hotspotId);
      }
    }
    assert.equal(
      referencedIds.size,
      hotspotIds.size,
      `${scenario.id} must link every hotspot in messageSegments`
    );

    // Ensure no real clickable protocol schemes slip into fictional simulation content
    const fullText = scenario.messageSegments.map((s) => s.text).join(' ');
    assert.ok(
      !/https?:\/\//i.test(fullText),
      `${scenario.id} should not embed live http(s) URLs`
    );
  }
});

test('scoring awards points accurately for both scam and safe verdicts and deduplicates hotspots', () => {
  const first = INTERACTIVE_SCAM_SCENARIOS[0];
  const h1 = first.hotspots[0].id;
  const h2 = first.hotspots[1].id;

  const wrongResult = scoreInteractiveScenario(first, {
    discoveredHotspotIds: [h1, h1, 'non-existent-id'],
    verdict: 'safe',
  });
  assert.equal(wrongResult.completed, true);
  assert.equal(wrongResult.verdictCorrect, false);
  assert.equal(wrongResult.hotspotsFound, 1);
  assert.equal(wrongResult.verdictPoints, 0);
  assert.equal(wrongResult.hotspotPoints, HOTSPOT_POINTS);
  assert.equal(wrongResult.totalPoints, HOTSPOT_POINTS);

  const rightResult = scoreInteractiveScenario(first, {
    discoveredHotspotIds: [h1, h2],
    verdict: 'scam',
  });
  assert.equal(rightResult.completed, true);
  assert.equal(rightResult.verdictCorrect, true);
  assert.equal(rightResult.hotspotsFound, 2);
  assert.equal(rightResult.verdictPoints, VERDICT_POINTS);
  assert.equal(rightResult.totalPoints, VERDICT_POINTS + 2 * HOTSPOT_POINTS);
});

test('suite summary calculates completion, accuracy, and final totals correctly', () => {
  const empty = summarizeInteractiveSuite({});
  assert.equal(empty.completedCount, 0);
  assert.equal(empty.totalCount, 10);
  assert.equal(empty.allCompleted, false);
  assert.equal(empty.accuracyPercent, 0);

  const fullAttempts = Object.fromEntries(
    INTERACTIVE_SCAM_SCENARIOS.map((s, idx) => [
      s.id,
      {
        discoveredHotspotIds: s.hotspots.map((h) => h.id),
        verdict: idx < 8 ? s.correctVerdict : ('safe' as const),
      },
    ])
  );
  const full = summarizeInteractiveSuite(fullAttempts);
  assert.equal(full.completedCount, 10);
  assert.equal(full.correctVerdicts, 8);
  assert.equal(full.accuracyPercent, 80);
  assert.equal(full.allCompleted, true);
  assert.equal(full.hotspotsFound, full.hotspotsTotal);
});
