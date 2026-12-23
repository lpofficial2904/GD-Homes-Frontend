import * as filterUrl from '../../backend/lib/filter-url.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as nearby from '../../backend/lib/nearby.ts';
import * as filters from '../../backend/lib/property-filters.ts';
const require = createRequire(import.meta.url);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');
const point = { latitude: 26.9, longitude: 75.8, accuracy: 20 };
const properties = [
  { id: 'far', title: 'Distant plot', latitude: 27.4, longitude: 75.8 },
  { id: 'nearer', title: 'Nearest home', latitude: 26.901, longitude: 75.8 },
  { id: 'near', title: 'Nearby plot', latitude: 26.92, longitude: 75.8 },
  { id: 'unmapped', title: 'Unmapped home' },
].map(property => ({ type: 'Plot', purpose: 'Buy', price: 1000000, locality: 'Jaipur', featured: false, ...property }));
function render(snapshot) {
  const imports = {
    react: React, 'react/jsx-runtime': require('react/jsx-runtime'),
    '@shared/nearby': nearby, '@shared/filter-url':filterUrl,'@shared/property-filters': filters,
    '@/lib/location-session': { currentLocationSession: { subscribe: () => () => {}, getSnapshot: () => snapshot, getServerSnapshot: () => snapshot } },
    './nearby-property-suggestions': { NearbyPropertySuggestions: () => null },
    './property-listing-card': { PropertyListingCard: ({ property, locationNote }) => React.createElement('article', { 'data-property': property.id }, property.title, locationNote) },
  };
  const code = ts.transpileModule(readFileSync(new URL('../app/property-results.tsx', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const compiled = { exports: {} };
  new Function('require', 'module', 'exports', code)(key => { assert.ok(key in imports, key); return imports[key]; }, compiled, compiled.exports);
  return renderToStaticMarkup(React.createElement(compiled.exports.PropertyResults, { properties }));
}
test('device location keeps every listing and orders nearby, distant and unmapped properties', () => {
  const html = render({ phase: 'ready', point, address: { displayLabel: 'Current area' } });
  assert.ok(html.indexOf('data-property="nearer"') < html.indexOf('data-property="near"'));
  assert.ok(html.includes('data-property="far"'));
  assert.ok(html.indexOf('data-property="near"') < html.indexOf('data-property="far"'));
  assert.ok(html.indexOf('data-property="far"') < html.indexOf('data-property="unmapped"'));
  assert.ok(html.includes('data-property="unmapped"'));
  assert.match(html, /straight-line/);
  assert.match(html, /no map pin/);
  assert.match(html, /Nearest first/);
});
test('permission denial retains browsable listings and a location retry', () => {
  const html = render({ phase: 'error', point: null, address: null });
  for (const property of properties) assert.ok(html.includes(`data-property="${property.id}"`));
  assert.match(html, /Use my location/);
});
test('address lookup failure still uses valid coordinates for nearby results', () => {
  const html = render({ phase: 'error', point, address: null });
  assert.ok(html.includes('data-property="nearer"'));
  assert.ok(html.includes('data-property="far"'));
  assert.ok(html.indexOf('data-property="nearer"') < html.indexOf('data-property="far"'));
  assert.match(html, /Using your device location/);
});
