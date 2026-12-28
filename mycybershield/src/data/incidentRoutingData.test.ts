import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INCIDENT_CATEGORIES,
  VERIFIED_DESTINATIONS,
  getVerifiedDestination,
  isVerifiedOfficialDestination,
} from './incidentRoutingData.ts';
import { INCIDENT_REPORTING_GUIDES } from './incidentReportingGuides.ts';
import { CYBER_RESPONSE_TRAINING_SCENARIOS } from './responseTrainingData.ts';

test('all 9 incident categories (A-I) resolve to verified HTTPS official destinations', () => {
  assert.equal(INCIDENT_CATEGORIES.length, 9);
  const expectedCodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
  assert.deepEqual(
    INCIDENT_CATEGORIES.map((c) => c.code),
    expectedCodes
  );

  for (const cat of INCIDENT_CATEGORIES) {
    const primary = getVerifiedDestination(cat.primaryDestinationId);
    assert.ok(primary, `Missing or invalid primary destination for ${cat.id}`);
    assert.ok(primary.domain.length > 3);
    assert.ok(cat.documentsRequired.length >= 3, `Missing documents for ${cat.id}`);
    assert.ok(cat.safetyPrecautions.length >= 2, `Missing safety precautions for ${cat.id}`);
    assert.ok(cat.evidenceChecklist.length >= 3, `Missing checklist items for ${cat.id}`);

    for (const secId of cat.secondaryDestinationIds) {
      assert.ok(getVerifiedDestination(secId), `Invalid secondary destination ${secId} on ${cat.id}`);
    }
  }
});

test('every incident category has a complete beginner-friendly step-by-step reporting guide', () => {
  for (const cat of INCIDENT_CATEGORIES) {
    const guide = INCIDENT_REPORTING_GUIDES[cat.id];
    assert.ok(guide, `Missing guide for ${cat.id}`);
    assert.equal(guide.categoryId, cat.id);
    assert.ok(guide.understand.explanation.length > 40);
    assert.ok(guide.understand.simpleExamples.length >= 3);
    assert.ok(guide.understand.whenToCall1930Or112.includes('1930') || guide.understand.whenToCall1930Or112.includes('112'));
    assert.ok(guide.beforeOpening.itemsToPrepare.length >= 4);
    assert.ok(guide.beforeOpening.whereToFindHints.length >= 2);
    assert.ok(guide.navigationSteps.length >= 4, `Need at least 4 steps for ${cat.id}`);
    guide.navigationSteps.forEach((step, idx) => {
      assert.equal(step.stepNumber, idx + 1, `Step numbering mismatch in ${cat.id}`);
      assert.ok(step.title.length > 4);
      assert.ok(step.instruction.length > 25);
    });
    assert.ok(guide.afterReporting.preserveRefNote.length > 20);
    assert.ok(guide.afterReporting.trackingSteps.length >= 1);
    assert.ok(guide.afterReporting.immediateSafetyAdvice.length >= 2);
    if (guide.afterReporting.trackingDestinationId) {
      assert.ok(
        getVerifiedDestination(guide.afterReporting.trackingDestinationId),
        `Invalid tracking destination for ${cat.id}`
      );
    }
  }

  // Hacked accounts must include all 4 platform recovery guides
  const hackedGuide = INCIDENT_REPORTING_GUIDES.hacked_accounts;
  assert.ok(hackedGuide.platformRecoveryGuides);
  assert.deepEqual(
    hackedGuide.platformRecoveryGuides.map((p) => p.id),
    ['google', 'instagram', 'facebook', 'whatsapp']
  );
  for (const plat of hackedGuide.platformRecoveryGuides) {
    assert.ok(getVerifiedDestination(plat.destinationId));
    assert.ok(plat.steps.length >= 3);
  }
});

test('official destination allowlist rejects spoofed, HTTP, and javascript URLs', () => {
  for (const dest of Object.values(VERIFIED_DESTINATIONS)) {
    assert.equal(isVerifiedOfficialDestination(dest.url), true, `Expected valid: ${dest.url}`);
  }
  assert.equal(isVerifiedOfficialDestination('https://cybercrime.gov.in/Webform/chkackstatus.aspx'), true);
  assert.equal(isVerifiedOfficialDestination('http://cybercrime.gov.in/'), false);
  assert.equal(isVerifiedOfficialDestination('https://cybercrime-gov-in.fake.example/'), false);
  assert.equal(isVerifiedOfficialDestination('https://ceir.gov.in.evil.org/'), false);
  assert.equal(isVerifiedOfficialDestination('javascript:alert(1)'), false);
  assert.equal(isVerifiedOfficialDestination(''), false);
});

test('all 10 cyber response training scenarios have valid choices, explanations, and verified links', () => {
  assert.equal(CYBER_RESPONSE_TRAINING_SCENARIOS.length, 10);
  for (const scenario of CYBER_RESPONSE_TRAINING_SCENARIOS) {
    assert.ok(scenario.choices.length >= 3, `Too few choices on ${scenario.id}`);
    const correctCount = scenario.choices.filter((c) => c.isCorrect).length;
    assert.equal(correctCount, 1, `Scenario ${scenario.id} must have exactly 1 correct answer`);
    assert.ok(scenario.immediateSafetySteps.length >= 2);
    assert.ok(scenario.evidenceToPreserve.length >= 2);
    assert.ok(
      getVerifiedDestination(scenario.officialDestinationId),
      `Invalid destination ${scenario.officialDestinationId} in scenario ${scenario.id}`
    );
    if (scenario.secondaryDestinationId) {
      assert.ok(
        getVerifiedDestination(scenario.secondaryDestinationId),
        `Invalid secondary destination ${scenario.secondaryDestinationId} in scenario ${scenario.id}`
      );
    }
  }
});
