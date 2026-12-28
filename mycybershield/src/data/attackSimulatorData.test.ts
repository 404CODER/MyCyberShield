import test from 'node:test';
import assert from 'node:assert/strict';
import { ATTACK_SIMULATOR_SCENARIOS, scoreSimulatorScenario } from './attackSimulatorData';

test('ATTACK_SIMULATOR_SCENARIOS includes all 6 requested scenarios with safe/unsafe explanations', () => {
  assert.deepEqual(
    ATTACK_SIMULATOR_SCENARIOS.map((s) => s.id),
    [
      'phishing_messages',
      'digital_arrest',
      'fake_kyc',
      'qr_phishing',
      'malicious_apk',
      'payment_fraud',
    ]
  );

  for (const scenario of ATTACK_SIMULATOR_SCENARIOS) {
    assert.ok(scenario.steps.length >= 2);
    for (const step of scenario.steps) {
      assert.ok(step.choices.some((c) => c.isSafe), `${step.id} needs a safe choice`);
      assert.ok(step.choices.some((c) => !c.isSafe), `${step.id} needs an unsafe choice`);
      for (const c of step.choices) {
        assert.ok(c.explanation.length > 15);
      }
    }
  }
});

test('scoreSimulatorScenario calculates completion and accuracy accurately', () => {
  const scenario = ATTACK_SIMULATOR_SCENARIOS[0];
  assert.deepEqual(scoreSimulatorScenario(scenario, {}), {
    correct: 0,
    total: 2,
    percent: 0,
    complete: false,
  });

  const allSafe: Record<string, string> = {};
  for (const step of scenario.steps) {
    const safe = step.choices.find((c) => c.isSafe)!;
    allSafe[step.id] = safe.id;
  }
  assert.deepEqual(scoreSimulatorScenario(scenario, allSafe), {
    correct: 2,
    total: 2,
    percent: 100,
    complete: true,
  });
});
