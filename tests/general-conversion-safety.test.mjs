import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const folder = mkdtempSync(join(tmpdir(), 'mep-conversion-safety-'));
const outfile = join(folder, 'engine.mjs');
try {
  await build({ entryPoints: ['src/components/converters/ConversionEngine.jsx'], bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'silent' });
  const { convertUnits, formatConversionResult } = await import(pathToFileURL(outfile).href);
  const unit = (dimensionKey, factorToBase, offsetToBase = 0) => ({ dimensionKey, factorToBase, offsetToBase });
  const bar = unit('pressure', 100000);
  const psi = unit('pressure', 6894.757293168);
  const c = unit('temperature', 1, 273.15);
  const f = unit('temperature', 5 / 9, 255.3722222222222);

  test('valid conversion reference and signed temperature offsets', () => {
    assert.ok(Math.abs(convertUnits(1, bar, psi) - 14.5037738) < 1e-5);
    assert.ok(Math.abs(convertUnits(-40, c, f) + 40) < 1e-9);
    assert.equal(convertUnits(0, bar, psi), 0);
  });

  test('reject nonfinite inputs and intermediate overflow', () => {
    for (const value of [NaN, Infinity, -Infinity]) assert.equal(convertUnits(value, bar, psi), null);
    assert.equal(convertUnits(Number.MAX_VALUE, unit('pressure', 2), psi), null);
    assert.equal(convertUnits(Number.MAX_VALUE, unit('pressure', 1, Number.MAX_VALUE), psi), null);
    assert.equal(convertUnits(Number.MAX_VALUE, unit('pressure', 1), unit('pressure', 1e-300)), null);
  });

  test('reject invalid factors, offsets, and mismatched dimensions', () => {
    for (const factor of [0, -1, NaN, Infinity]) {
      assert.equal(convertUnits(1, unit('pressure', factor), psi), null);
      assert.equal(convertUnits(1, bar, unit('pressure', factor)), null);
    }
    assert.equal(convertUnits(1, unit('pressure', 1, Infinity), psi), null);
    assert.equal(convertUnits(1, bar, unit('temperature', 1)), null);
    assert.equal(convertUnits(1, null, psi), null);
  });

  test('never format nonfinite conversion outputs', () => {
    for (const value of [null, undefined, NaN, Infinity, -Infinity]) {
      assert.equal(formatConversionResult(value, 'pressure', 'psi'), '-');
    }
    assert.equal(formatConversionResult(14.5037738, 'pressure', 'psi'), '14.50');
  });
} finally {
  process.on('exit', () => rmSync(folder, { recursive: true, force: true }));
}
