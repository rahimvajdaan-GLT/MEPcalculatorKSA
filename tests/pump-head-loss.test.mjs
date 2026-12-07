import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';

const { outputFiles } = await build({
  entryPoints: ['src/components/calculators/engines/pumpHeadLoss.jsx'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  logLevel: 'silent'
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`;
const { calculatePumpHeadLoss } = await import(moduleUrl);

const zeroLosses = {
  pipeLength: 0,
  frictionLoss: 0,
  fittingsLoss: 0,
  equipmentLoss: 0,
  elevationHead: 0
};

test('pump head includes fittings, equipment and elevation before adding the margin', () => {
  // 250 m at 2 m per 100 m gives 5 m of pipe loss. Adding 3 + 4 + 8
  // gives 20 m total. The 15% margin gives 23 m, equivalent to 2.254 bar.
  assert.deepEqual(calculatePumpHeadLoss({
    pipeLength: 250,
    frictionLoss: 2,
    fittingsLoss: 3,
    equipmentLoss: 4,
    elevationHead: 8
  }), {
    outputs: { pipeFrictionHead: 5, totalHead: 20, withSafety: 23, pressureBar: 2.25 },
    warnings: []
  });
});

test('equivalent metric and imperial inputs produce head and pressure in their selected units', () => {
  // The input rate is head per 100 m of pipe. A 100 ft run covers 0.3048
  // of that distance, giving 3.048 ft of loss (0.9290304 m).
  // With the margin the head is 3.5052 ft, or about 0.1047 bar (1.52 psi).
  assert.deepEqual(calculatePumpHeadLoss({
    ...zeroLosses, pipeLength: 30.48, frictionLoss: 3.048
  }).outputs, {
    pipeFrictionHead: 0.9, totalHead: 0.9, withSafety: 1.1, pressureBar: 0.1
  });
  assert.deepEqual(calculatePumpHeadLoss({
    ...zeroLosses, pipeLength: 100, frictionLoss: 10
  }, 'imperial').outputs, {
    pipeFrictionHead: 3, totalHead: 3, withSafety: 3.5, pressureBar: 1.5
  });
});

test('explicit zero losses yield zero head and pressure in both unit modes', () => {
  for (const units of ['metric', 'imperial']) {
    assert.deepEqual(calculatePumpHeadLoss(zeroLosses, units), {
      outputs: { pipeFrictionHead: 0, totalHead: 0, withSafety: 0, pressureBar: 0 },
      warnings: []
    });
  }
});
