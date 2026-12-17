import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCalculatorNumber as parse } from '../src/components/calculators/parseCalculatorNumber.mjs';
for (const [raw, expected] of [
 ['1,000',{value:1000}], ['4,00',{error:'invalid'}], ['1,2',{error:'invalid'}],
 ['1e-999',{error:'range'}], ['1e999',{error:'range'}], ['-10',{value:-10}],
 ['0',{value:0}], ['0e-999',{value:0}], ['',{error:'required'}],
 [false,{error:'invalid'}], ['0x10',{error:'invalid'}], ['1,234.5',{value:1234.5}]
]) test(String(raw),()=>assert.deepEqual(parse(raw),expected));

for (const [raw, expected] of [
  [
    "9007199254740993",
    {
      "error": "range"
    }
  ],
  [
    "-9007199254740993",
    {
      "error": "range"
    }
  ],
  [
    "9007199254740991",
    {
      "value": 9007199254740991
    }
  ],
  [
    "-9007199254740991",
    {
      "value": -9007199254740991
    }
  ],
  [
    "3e-324",
    {
      "error": "range"
    }
  ],
  [
    "-3e-324",
    {
      "error": "range"
    }
  ],
  [
    "2.2250738585072014e-308",
    {
      "value": 2.2250738585072014e-308
    }
  ],
  [
    "1e-308",
    {
      "error": "range"
    }
  ],
  [
    "9.007199254740992e15",
    {
      "error": "range"
    }
  ],
  [
    "0.125",
    {
      "value": 0.125
    }
  ]
]) test(`precision: ${raw}`, () => assert.deepEqual(parse(raw), expected));
