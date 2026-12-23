import {propertyPath} from '../../backend/lib/property-url.ts';
﻿import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parsePropertyPresentation } from '../../backend/lib/property-presentation.ts';
const require = createRequire(import.meta.url);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');
const code = ts.transpileModule(readFileSync(new URL('../app/property-custom-content.tsx', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const compiled = { exports: {} };
new Function('require', 'module', 'exports', code)(key => { assert.equal(key, 'react/jsx-runtime'); return require(key); }, compiled, compiled.exports);
const render = presentation => renderToStaticMarkup(React.createElement(compiled.exports.PropertyCustomContent, { presentation }));
test('admin sections retain their order and render safely without interpreting HTML', () => {
  const presentation = parsePropertyPresentation({ facts: [{ label: 'Offer', value: 'Through December' }], sections: [{ title: 'Payment plan', body: '<script>alert(1)</script>\nAsk for payment terms.' }, { title: 'Booking', body: 'Contact GD Homes.' }] });
  const html = render(presentation);
  assert.match(html, /Through December/);
  assert.ok(html.indexOf('Payment plan') < html.indexOf('Booking'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>'));
  assert.equal(render(undefined), '');
});

const propertyModule = await import('../../backend/lib/properties.ts');
const pricingModule = await import('../../backend/lib/property-pricing.ts');
const nearbyModule = await import('../../backend/lib/nearby.ts');
function renderCard(file, props) {
  const imports = {
    'react/jsx-runtime': require('react/jsx-runtime'),
    '@shared/property-url':{propertyPath},
    'next/link': { default: ({ children, ...attributes }) => React.createElement('a', attributes, children) },
    '@shared/properties': propertyModule, '@shared/property-pricing': pricingModule, '@shared/nearby': nearbyModule,
    './property-image': { PropertyImage: props => React.createElement('img', props) },
    './property-icon': { PropertyIcon: () => React.createElement('svg') },
    './property-quick-facts': { PropertyQuickFacts: () => null },
    './wishlist-controls': { WishlistButton: () => null },
  };
  const code = ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const compiled = { exports: {} };
  new Function('require', 'module', 'exports', code)(key => { assert.ok(key in imports, key); return imports[key]; }, compiled, compiled.exports);
  return renderToStaticMarkup(React.createElement(Object.values(compiled.exports)[0], props));
}
test('customized card action and badge appear in both home and collection cards', () => {
  const property = { ...propertyModule.seedProperties[0], presentation: parsePropertyPresentation({ cardAction: 'Explore available homes', cardBadge: 'New launch' }) };
  for (const file of ['../app/home-property-card.tsx', '../app/property-listing-card.tsx']) {
    const html = renderCard(file, { property, saved: false, onSave: () => {} });
    assert.ok(html.includes('Explore available homes'));
    assert.ok(html.includes('New launch'));
    assert.ok(html.includes(propertyPath(property)));
  }
});
test('unknown apartment bathrooms do not appear as a zero count in listing cards',()=>{
 const property={...propertyModule.seedProperties[0],type:'Apartment',baths:0};
 for(const file of ['../app/home-property-card.tsx','../app/property-listing-card.tsx']){
  const html=renderCard(file,{property,saved:false,onSave:()=>{}});assert.ok(html.includes('Not specified'));
  const known=renderCard(file,{property:{...property,baths:2},saved:false,onSave:()=>{}});assert.ok(!known.includes('Not specified'));
 }
});
