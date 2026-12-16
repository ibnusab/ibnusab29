import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHollowPurpleFrame,
  estimatePalmOffset,
  HOLLOW_PURPLE_CYCLE_SECONDS,
} from './hollowPurpleTimeline';

test('computeHollowPurpleFrame outputs valid bounded values across the entire cycle', () => {
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * HOLLOW_PURPLE_CYCLE_SECONDS;
    const f = computeHollowPurpleFrame(t);

    assert.ok(f.progress >= 0 && f.progress < 1 || Math.abs(f.progress) < 1e-6);
    assert.ok(f.blueOpacity >= 0 && f.blueOpacity <= 1);
    assert.ok(f.redOpacity >= 0 && f.redOpacity <= 1);
    assert.ok(f.purpleOpacity >= 0 && f.purpleOpacity <= 1);
    assert.ok(f.flashIntensity >= 0 && f.flashIntensity <= 1);
    assert.ok(f.blueScale >= 0 && f.redScale >= 0 && f.purpleScale >= 0);
    assert.ok(Number.isFinite(f.rootRotY));
  }
});

test('timeline transitions through all 5 Hollow Purple phases cleanly', () => {
  const p0 = computeHollowPurpleFrame(0.02 * HOLLOW_PURPLE_CYCLE_SECONDS);
  const pBlue = computeHollowPurpleFrame(0.14 * HOLLOW_PURPLE_CYCLE_SECONDS);
  const pRed = computeHollowPurpleFrame(0.28 * HOLLOW_PURPLE_CYCLE_SECONDS);
  const pConv = computeHollowPurpleFrame(0.54 * HOLLOW_PURPLE_CYCLE_SECONDS);
  const pPurple = computeHollowPurpleFrame(0.80 * HOLLOW_PURPLE_CYCLE_SECONDS);

  assert.equal(p0.phaseId, 'invocation');
  assert.equal(pBlue.phaseId, 'blue');
  assert.ok(pBlue.blueOpacity > 0.7 && pBlue.bluePos[0] > 0.5);

  assert.equal(pRed.phaseId, 'red');
  assert.ok(pRed.redOpacity > 0.7 && pRed.redPos[0] < -0.5);
  assert.ok(pRed.blueOpacity > 0.7);

  assert.equal(pConv.phaseId, 'convergence');
  assert.ok(pConv.singularityOpacity > 0.4);
  assert.ok(pConv.lightningIntensity > 0.2);

  assert.equal(pPurple.phaseId, 'hollow_purple');
  assert.ok(pPurple.purpleOpacity > 0.8);
  assert.ok(pPurple.bladeOpacity > 0.7);
});

test('loop wraps smoothly from end of cycle back to t=0 prayer stance', () => {
  const start = computeHollowPurpleFrame(0);
  const nearEnd = computeHollowPurpleFrame(HOLLOW_PURPLE_CYCLE_SECONDS - 0.02);

  assert.ok(Math.abs(nearEnd.rootRotY - start.rootRotY) < 0.05);
  assert.ok(nearEnd.purpleOpacity < 0.02);
  assert.ok(nearEnd.flashIntensity < 0.02);
});

test('prayer seal brings both palms together in front of chest', () => {
  const frame = computeHollowPurpleFrame(0.05 * HOLLOW_PURPLE_CYCLE_SECONDS);
  const rightPalm = estimatePalmOffset(
    [0.29, 0.22, 0],
    frame.rightShoulderRot,
    frame.rightElbowRot,
    0.31,
    0.35,
  );
  const leftPalm = estimatePalmOffset(
    [-0.29, 0.22, 0],
    frame.leftShoulderRot,
    frame.leftElbowRot,
    0.31,
    0.35,
  );

  const dx = rightPalm[0] - leftPalm[0];
  const dy = rightPalm[1] - leftPalm[1];
  const dz = rightPalm[2] - leftPalm[2];
  const dist = Math.hypot(dx, dy, dz);

  assert.ok(dist < 0.14, `Expected palms close in prayer pose, got distance ${dist}`);
  assert.ok(rightPalm[2] > 0.22, `Expected palms in front of chest, got z=${rightPalm[2]}`);
});
