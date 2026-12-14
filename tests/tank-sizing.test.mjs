import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const folder = await mkdtemp(join(tmpdir(), 'mep-tank-sizing-'));
after(() => rm(folder, { recursive: true, force: true }));
const outfile = join(folder, 'engine.mjs');
await build({
  entryPoints: ['src/components/calculators/engines/tankSizing.jsx'],
  bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'silent'
});
const { calculateTankSizing } = await import(pathToFileURL(outfile).href);

// Reference model assumes water density 1000 kg/m³, constant gauge pressure,
// discharge coefficient 0.65 and no concurrent demand. Use pressure directly
// in Bernoulli's equation to avoid the engine's rounded pressure-head factors.
for (const [mode, demand, days, diameter, pressure] of [
  ['metric', 5000, 1, 25, 2],
  ['metric', 3200, 1.5, 12, 0.5],
  ['imperial', 1300, 1, 1, 30],
  ['imperial', 800, 2, 0.5, 15]
]) {
  test(`${mode} storage and refill for ${demand} per day over ${days} days`, () => {
    const { outputs } = calculateTankSizing({
      dailyDemand: demand, storageDays: days,
      inletPipeSize: diameter, supplyPressure: pressure
    }, mode);
    const us = mode === 'imperial';
    const radius = diameter * (us ? 0.0254 : 0.001) / 2;
    const pascals = pressure * (us ? 6894.757293 : 100000);
    const cubicMetersPerSecond = 0.65 * Math.PI * radius ** 2 * Math.sqrt(2 * pascals / 1000);
    const volume = demand * days;
    const cubicMeters = volume * (us ? 0.003785411784 : 0.001);
    const hours = cubicMeters / cubicMetersPerSecond / 3600;
    const perMinute = volume / (hours * 60);

    assert.equal(outputs.tankVolume, volume);
    // One decimal display precision plus 0.1% for approximate conversions.
    for (const [key, expected] of Object.entries({
      tankVolumeM3: us ? cubicMeters / 0.3048 ** 3 : cubicMeters,
      inletFlowRate: perMinute,
      refillTime: hours
    })) {
      assert.ok(Math.abs(outputs[key] - expected) <= 0.05 + expected * 0.001,
        `${key} expected near ${expected}, received ${outputs[key]}`);
    }
  });
}

test('storage warning clears at exactly one day', () => {
  for (const storageDays of [0.99, 1]) {
    const result = calculateTankSizing({ dailyDemand: 1000, storageDays });
    assert.equal(result.warnings.length, storageDays < 1 ? 1 : 0);
  }
});

test('eight-hour warning uses unrounded refill time', () => {
  // A 25 mm inlet at 2 bar delivers about 183.8 m³ in eight hours.
  for (const dailyDemand of [183000, 184500]) {
    const result = calculateTankSizing({ dailyDemand });
    assert.equal(result.outputs.refillTime, 8);
    assert.equal(result.warnings.length, dailyDemand === 183000 ? 0 : 1);
  }
});
