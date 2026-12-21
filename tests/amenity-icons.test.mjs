import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), ts = require('typescript');
const code = ts.transpileModule(readFileSync(new URL('../app/property-icon.tsx', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const compiled = { exports: {} };
new Function('require', 'module', 'exports', code)(require, compiled, compiled.exports);
const { amenityIconName } = compiled.exports;
test('road names containing entry are not misclassified as gates', () => {
  assert.equal(amenityIconName('100 ft entry road'), 'road');
  assert.equal(amenityIconName('Gated entrance'), 'gate');
  assert.equal(amenityIconName('Roadside plantation'), 'trees');
  assert.equal(amenityIconName('Interlocking-tile roads'), 'paving');
});
test('water infrastructure gets distinct meaningful symbols', () => {
  const icons = ['Rainwater harvesting', 'Water borewell', 'Underground water-supply pipeline', 'Underground sewerage line'].map(amenityIconName);
  assert.equal(new Set(icons).size, 4);
  assert.deepEqual(icons, ['rainwater', 'borewell', 'waterlines', 'pipes']);
  assert.equal(amenityIconName('Personal car parking'), 'car');
  assert.equal(amenityIconName('Solar street lighting'), 'solar');
  assert.equal(amenityIconName('A new unrecognised amenity'), 'facility');
});
