import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const folder = await mkdtemp(join(tmpdir(), 'mep-pump-head-'));
after(() => rm(folder, { recursive: true, force: true }));
const outfile = join(folder, 'engine.mjs');
await build({
  entryPoints: ['src/components/calculators/engines/pumpHeadLoss.jsx'],
  bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'silent'
});
const { calculatePumpHeadLoss: calculate } = await import(pathToFileURL(outfile).href);

const zeroLosses = {
  pipeLength: 0,
  frictionLoss: 0,
  fittingsLoss: 0,
  equipmentLoss: 0,
  elevationHead: 0
};

test('metric head sums friction, fittings, equipment, and open-system lift', () => {
  // 125 m at 2.4 m per 100 m gives 3 m. Adding 1, 2, and 4 m
  // gives 10 m, or 11.5 m with margin. At 0.098 bar/m this is 1.127 bar.
  const result = calculate({
    pipeLength: 125, frictionLoss: 2.4, fittingsLoss: 1,
    equipmentLoss: 2, elevationHead: 4
  });
  assert.deepEqual(result, {
    outputs: { pipeFrictionHead: 3, totalHead: 10, withSafety: 11.5, pressureBar: 1.13 },
    warnings: []
  });
});

test('imperial friction head is entered in feet per 100 metres', () => {
  // Half the reference distance gives 5 ft of friction head.
  // Adding 5 ft of fittings and 10 ft of equipment loss gives 20 ft.
  // With margin, 23 ft of water is approximately 9.96 psi.
  const result = calculate({
    pipeLength: 50 / 0.3048, frictionLoss: 10, fittingsLoss: 5,
    equipmentLoss: 10, elevationHead: 0
  }, 'imperial');
  assert.deepEqual(result, {
    outputs: { pipeFrictionHead: 5, totalHead: 20, withSafety: 23, pressureBar: 10 },
    warnings: []
  });
});

test('explicit zero inputs give zero head and pressure in both unit modes', () => {
  for (const units of ['metric', 'imperial']) {
    assert.deepEqual(calculate(zeroLosses, units), {
      outputs: { pipeFrictionHead: 0, totalHead: 0, withSafety: 0, pressureBar: 0 },
      warnings: []
    });
  }
});

test('high-head warning uses unrounded head before the safety margin', () => {
  assert.deepEqual(calculate({ ...zeroLosses, elevationHead: 50 }).warnings, []);

  const above = calculate({ ...zeroLosses, elevationHead: 50.01 });
  assert.equal(above.outputs.totalHead, 50);
  assert.equal(above.warnings.length, 1);
});
