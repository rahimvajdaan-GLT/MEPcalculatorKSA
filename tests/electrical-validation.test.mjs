import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source = await readFile(new URL('../src/components/converters/ConversionEngine.jsx', import.meta.url),'utf8');
const {formatElectricalResult,convertKWtoA,convertAtoKW,convertKVAtoA,convertAtoKVA,convertKWtoKVA,convertKVAtoKW} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
test("convertKWtoA(1.84,230,.8,'1P')", () => { const actual = convertKWtoA(1.84,230,.8,'1P'); assert.ok(Number.isFinite(actual) && Math.abs(actual - 10) < 1e-10); });
test("convertAtoKW(20,400,.9,'3P')", () => { const actual = convertAtoKW(20,400,.9,'3P'); assert.ok(Number.isFinite(actual) && Math.abs(actual - 12.470765814495916) < 1e-10); });
test("convertKWtoKVA(6,.75)", () => { const actual = convertKWtoKVA(6,.75); assert.ok(Number.isFinite(actual) && Math.abs(actual - 8) < 1e-10); });
test("convertKWtoA(1,0,.8,'1P')", () => { const actual = convertKWtoA(1,0,.8,'1P'); assert.equal(actual,null); });
test("convertKWtoA(1,230,0,'1P')", () => { const actual = convertKWtoA(1,230,0,'1P'); assert.equal(actual,null); });
test("convertKWtoKVA(6,1.2)", () => { const actual = convertKWtoKVA(6,1.2); assert.equal(actual,null); });
test("convertAtoKW(10,230,.8,'bad')", () => { const actual = convertAtoKW(10,230,.8,'bad'); assert.equal(actual,null); });
test("convertKVAtoA(1,-1,'3P')", () => { const actual = convertKVAtoA(1,-1,'3P'); assert.equal(actual,null); });
test("convertAtoKVA(Infinity,400,'3P')", () => { const actual = convertAtoKVA(Infinity,400,'3P'); assert.equal(actual,null); });
test("convertKVAtoKW(-1,1)", () => { const actual = convertKVAtoKW(-1,1); assert.equal(actual,null); });
test("convertKVAtoKW(0,1)", () => { const actual = convertKVAtoKW(0,1); assert.ok(Number.isFinite(actual) && Math.abs(actual - 0) < 1e-10); });
test("convertKWtoKVA(Number.MAX_VALUE,.1)", () => { const actual = convertKWtoKVA(Number.MAX_VALUE,.1); assert.equal(actual,null); });
test("convertKWtoKVA('6',1)", () => { const actual = convertKWtoKVA('6',1); assert.equal(actual,null); });
test("convertAtoKVA(10,230,'1P')", () => { const actual = convertAtoKVA(10,230,'1P'); assert.ok(Number.isFinite(actual) && Math.abs(actual - 2.3) < 1e-10); });
test("convertKVAtoA(2.3,230,'1P')", () => { const actual = convertKVAtoA(2.3,230,'1P'); assert.ok(Number.isFinite(actual) && Math.abs(actual - 10) < 1e-10); });
test("convertKVAtoKW(8,.75)", () => { const actual = convertKVAtoKW(8,.75); assert.ok(Number.isFinite(actual) && Math.abs(actual - 6) < 1e-10); });

// IEEE-754 boundary regressions: reject unsafe arithmetic, preserve true zero.
test("convertKWtoA(1,Number.MAX_VALUE,1,'3P')", () => { assert.equal(convertKWtoA(1,Number.MAX_VALUE,1,'3P'), null); });
test("convertKVAtoA(1,Number.MAX_VALUE,'3P')", () => { assert.equal(convertKVAtoA(1,Number.MAX_VALUE,'3P'), null); });
test("convertAtoKW(1,Number.MAX_VALUE,1,'3P')", () => { assert.equal(convertAtoKW(1,Number.MAX_VALUE,1,'3P'), null); });
test("convertAtoKVA(1,Number.MAX_VALUE,'3P')", () => { assert.equal(convertAtoKVA(1,Number.MAX_VALUE,'3P'), null); });
test("convertKWtoA(Number.MAX_VALUE,230,1,'1P')", () => { assert.equal(convertKWtoA(Number.MAX_VALUE,230,1,'1P'), null); });
test("convertKVAtoA(Number.MAX_VALUE,230,'1P')", () => { assert.equal(convertKVAtoA(Number.MAX_VALUE,230,'1P'), null); });
test("convertAtoKW(Number.MAX_VALUE,230,1,'1P')", () => { assert.equal(convertAtoKW(Number.MAX_VALUE,230,1,'1P'), null); });
test("convertAtoKVA(Number.MAX_VALUE,230,'1P')", () => { assert.equal(convertAtoKVA(Number.MAX_VALUE,230,'1P'), null); });
test("convertKWtoA(Number.MIN_VALUE,1e100,1,'1P')", () => { assert.equal(convertKWtoA(Number.MIN_VALUE,1e100,1,'1P'), null); });
test("convertKVAtoA(Number.MIN_VALUE,1e100,'1P')", () => { assert.equal(convertKVAtoA(Number.MIN_VALUE,1e100,'1P'), null); });
test("convertAtoKW(Number.MIN_VALUE,1,1,'1P')", () => { assert.equal(convertAtoKW(Number.MIN_VALUE,1,1,'1P'), null); });
test("convertAtoKVA(Number.MIN_VALUE,1,'1P')", () => { assert.equal(convertAtoKVA(Number.MIN_VALUE,1,'1P'), null); });
test("convertKVAtoKW(Number.MIN_VALUE,.1)", () => { assert.equal(convertKVAtoKW(Number.MIN_VALUE,.1), null); });
test("convertKWtoKVA(Number.MAX_VALUE,.5)", () => { assert.equal(convertKWtoKVA(Number.MAX_VALUE,.5), null); });
test("convertKWtoA(0,Number.MAX_VALUE,1,'3P')", () => { assert.equal(convertKWtoA(0,Number.MAX_VALUE,1,'3P'), 0); });
test("convertKVAtoA(0,Number.MAX_VALUE,'3P')", () => { assert.equal(convertKVAtoA(0,Number.MAX_VALUE,'3P'), 0); });
test("convertAtoKW(0,Number.MAX_VALUE,1,'3P')", () => { assert.equal(convertAtoKW(0,Number.MAX_VALUE,1,'3P'), 0); });
test("convertAtoKVA(0,Number.MAX_VALUE,'3P')", () => { assert.equal(convertAtoKVA(0,Number.MAX_VALUE,'3P'), 0); });
test("convertKWtoKVA(0,1)", () => { assert.equal(convertKWtoKVA(0,1), 0); });
test("convertKVAtoKW(0,1)", () => { assert.equal(convertKVAtoKW(0,1), 0); });

test('small electrical load retains nonzero display', () => assert.equal(formatElectricalResult(convertKWtoA(.001,230,1,'1P')), '4.34783e-3'));
for (const [value, expected] of [[0,'0.00'],[.009999,'9.99900e-3'],[.01,'0.01'],[10,'10.00'],[Number.MIN_VALUE,'4.94066e-324'],[Number.MAX_VALUE,'1.79769e+308'],[null,''],[Infinity,''],[NaN,''],[-1,'']]) {
  test('electrical formatting: ' + String(value), () => assert.equal(formatElectricalResult(value), expected));
}
