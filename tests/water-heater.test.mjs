import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const source = await readFile(
  new URL('../src/components/calculators/engines/waterHeater.jsx', import.meta.url),
  'utf8'
);
const { calculateWaterHeater } = await import(
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
);

const household = {
  occupants: 4, usagePerPerson: 60, inletTemp: 20, outletTemp: 60, recoveryTime: 1
};

// Reference balance using 1 kg/L and 4.186 kJ/(kg K).
// 240 L/day at the engine's 35% peak fraction needs 84 L, rounded up to 90 L.
// A 40 K rise takes 15,069.6 kJ per tank and 40,185.6 kJ per day.
// At 90% efficiency the daily input is 44,650.67 kJ (12.403 kWh).
test('one-hour recovery heats one additional tank in the first hour', () => {
  const { outputs } = calculateWaterHeater(household);
  assert.deepEqual(outputs, {
    tankVolume: 90, heatingPower: 4.2, firstHourRating: 180, dailyEnergy: 12.4
  });
});

test('two-hour recovery halves required power while daily energy stays fixed', () => {
  const { outputs } = calculateWaterHeater({ ...household, recoveryTime: 2 });
  assert.equal(outputs.heatingPower, 2.1);
  assert.equal(outputs.dailyEnergy, 12.4);
});

test('tank sizing rounds up only after crossing a 10 L increment', () => {
  for (const [usagePerPerson, expected] of [[49.99, 70], [50, 70], [50.01, 80]]) {
    const { outputs } = calculateWaterHeater({ ...household, usagePerPerson });
    assert.equal(outputs.tankVolume, expected, String(usagePerPerson));
  }
});

test('US gallons and Fahrenheit yield gallons, BTU/h and daily kWh', () => {
  // 64 US gal/day ≈ 242.27 L/day, still a 90 L tank. 72 °F rise = 40 K.
  // 4.186 kW × 3412.14 BTU/h per kW ≈ 14,283 BTU/h.
  const { outputs } = calculateWaterHeater({
    ...household, usagePerPerson: 16, inletTemp: 68, outletTemp: 140
  }, 'imperial');
  assert.deepEqual(outputs, {
    tankVolume: 24, heatingPower: 14283, firstHourRating: 48, dailyEnergy: 12.5
  });
});
