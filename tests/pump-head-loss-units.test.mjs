import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../src/components/calculators/engines/pumpHeadLoss.jsx', import.meta.url), 'utf8');
const { calculatePumpHeadLoss: calculate, pumpHeadLossConfig, pumpHeadLossDefaults } =
  await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const zero = { pipeLength: 0, frictionLoss: 0, fittingsLoss: 0, equipmentLoss: 0, elevationHead: 0 };
test('100 ft at 10 ft per 100 ft', () => {
  assert.deepEqual(calculate({...zero,pipeLength:100,frictionLoss:10},'imperial').outputs,
    {pipeFrictionHead:10,totalHead:10,withSafety:11.5,pressureBar:5});
});
test('100 m at 3 m per 100 m', () => {
  assert.deepEqual(calculate({...zero,pipeLength:100,frictionLoss:3}).outputs,
    {pipeFrictionHead:3,totalHead:3,withSafety:3.5,pressureBar:.34});
});
test('same physical pipe and loss gradient across modes', () => {
  const m = calculate({...zero,pipeLength:30.48,frictionLoss:10});
  const ft = calculate({...zero,pipeLength:100,frictionLoss:10},'imperial');
  assert.ok(Math.abs(m.outputs.totalHead-ft.outputs.totalHead*.3048) < .1);
  assert.ok(Math.abs(m.outputs.pressureBar-ft.outputs.pressureBar*.0689475729) < .01);
});
test('zero losses and input strings', () => {
  assert.deepEqual(calculate(zero).outputs,{pipeFrictionHead:0,totalHead:0,withSafety:0,pressureBar:0});
  assert.equal(calculate({...zero,pipeLength:'100',frictionLoss:'3'}).outputs.totalHead,3);
});
for (const key of Object.keys(zero)) {
  for (const value of [-1,Infinity,NaN,'','1x','0x10',null,true,undefined]) {
    test('reject '+key+' = '+String(value), () => {
      const r=calculate({...zero,[key]:value});
      assert.ok(r.errors.length);
      assert.deepEqual(r.outputs,{});
    });
  }
}
test('invalid mode, missing inputs and overflow', () => {
  for(const r of [calculate(zero,'invalid'),calculate(null),calculate({...zero,pipeLength:Number.MAX_VALUE,frictionLoss:Number.MAX_VALUE})]) {
    assert.ok(r.errors.length);assert.deepEqual(r.outputs,{});
  }
});
test('localization is independent of unit mode', () => {
  assert.match(calculate({...zero,pipeLength:-1},'imperial','ar').errors[0],/يجب/);
  assert.match(calculate({...zero,elevationHead:60},'metric','en').warnings[0],/High pump head/);
  assert.match(pumpHeadLossConfig.en.inputs.frictionLoss.unit.imperial,/100 ft/);
  assert.match(pumpHeadLossConfig.ar.inputs.frictionLoss.unit.imperial,/100 قدم/);
});
test('defaults remain valid', () => {
  for(const units of ['metric','imperial']) assert.deepEqual(calculate(pumpHeadLossDefaults[units],units).errors,[]);
});
