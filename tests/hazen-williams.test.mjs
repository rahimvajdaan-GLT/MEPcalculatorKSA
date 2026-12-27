import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';

const { outputFiles } = await build({
  entryPoints: ['src/components/calculators/engines/hazenWilliams.jsx'],
  bundle: true, write: false, platform: 'node', format: 'esm'
});
const { calculateHazenWilliams: calculate } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
);

// Synthetic arithmetic fixture, not a design recommendation. At 120 US gpm
// and C = 120 the flow and roughness powers cancel. A 1 in bore gives
// 4.52 psi/ft. Velocity from flow divided by area is 49.02 ft/s.
const input = { flowRate: 120, pipeDiameter: 1, pipeLength: 100, cFactor: 120 };

test('100 ft reference run triggers both warnings in each language', () => {
  for (const language of ['en', 'ar']) {
    const { outputs, warnings } = calculate(input, 'imperial', language);
    assert.deepEqual(outputs, {
      frictionLossPer100: 452, totalFrictionLoss: 452, velocity: 49, headLoss: 1044.1
    });
    assert.equal(warnings.length, 2);
    for (const warning of warnings) {
      assert.match(warning, language === 'ar' ? /\p{Script=Arabic}/u : /[A-Za-z]/);
    }
  }
});

test('zero length removes accumulated loss while preserving flow and gradient', () => {
  const { outputs } = calculate({ ...input, pipeLength: 0 }, 'imperial');
  assert.deepEqual(outputs, {
    frictionLossPer100: 452, totalFrictionLoss: 0, velocity: 49, headLoss: 0
  });
});

test('4 in bore gives 0.528575 psi per 100 ft and one sixteenth the velocity', () => {
  const { outputs, warnings } = calculate({ ...input, pipeDiameter: 4 }, 'imperial');
  assert.deepEqual(outputs, {
    frictionLossPer100: 0.53, totalFrictionLoss: 0.53, velocity: 3.1, headLoss: 1.2
  });
  assert.deepEqual(warnings, []);
});

test('metric run converts pressure, head and velocity at display precision', () => {
  // 10 ft run using the engine's nominal 3.785 L/US gal conversion.
  // 45.2 psi × 0.068947573 bar/psi and 45.2 × 2.31 ft × 0.3048 m/ft.
  const { outputs } = calculate({
    flowRate: 454.2, pipeDiameter: 25.4, pipeLength: 3.048, cFactor: 120
  }, 'metric');
  assert.equal(outputs.totalFrictionLoss, 3.12);
  assert.equal(outputs.headLoss, 31.8);
  assert.equal(outputs.velocity, 14.9);
});
