import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');
const properties = [
  { id: 'flat', type: 'Apartment' }, { id: 'villa', type: 'Villa' },
  { id: 'house', type: 'Independent House' }, { id: 'plot-a', type: 'Plot' }, { id: 'plot-b', type: 'Plot' },
];
function render(query = '') {
  const imports = {
    react: React,
    'react/jsx-runtime': require('react/jsx-runtime'),
    'next/link': { default: ({ scroll, ...props }) => { void scroll; return React.createElement('a', props); } },
    'next/navigation': { useSearchParams: () => new URLSearchParams(query) },
    './property-results': { PropertyResults: ({ properties }) => React.createElement('div', { 'data-results': properties.map(p => p.id).join(',') }) },
  };
  const code = ts.transpileModule(readFileSync(new URL('../app/buyer-property-results.tsx', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const compiled = { exports: {} };
  new Function('require', 'module', 'exports', code)(key => { assert.ok(key in imports, key); return imports[key]; }, compiled, compiled.exports);
  return renderToStaticMarkup(React.createElement(compiled.exports.BuyerPropertyResults, { properties }));
}
test('Find Your Home initially includes homes and every plot', () => {
  assert.match(render(), /data-results="flat,villa,house,plot-a,plot-b"/);
});

test('clicking Find Your Home resets old buyer filters and navigates to all categories', () => {
  const code = ts.transpileModule(readFileSync(new URL('../app/find-home-link.tsx', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const compiled = { exports: {} }, events = [];
  const imports = { 'react/jsx-runtime': require('react/jsx-runtime'), 'next/link': { default: () => null } };
  new Function('require', 'module', 'exports', 'window', code)(key => imports[key], compiled, compiled.exports, { dispatchEvent: event => events.push(event.type) });
  let closed = false;
  const element = compiled.exports.FindHomeLink({ children: 'Find Your Home', onClick: () => { closed = true; } });
  assert.equal(element.props.href, '/buy-property-in-jaipur');
  element.props.onClick({ button: 0 });
  assert.deepEqual(events, ['gd-reset-buyer-filters']);
  assert.equal(closed, true);
  element.props.onClick({ button: 0, ctrlKey: true });
  assert.equal(events.length, 1);
});
test('a direct plots URL selects plots and keeps other categories reachable', () => {
  const html = render('category=plots');
  assert.match(html, /data-results="plot-a,plot-b"/);
  assert.match(html, /href="\/buy-property-in-jaipur\?category=plots" aria-current="page"/);
  assert.match(html, /Land &amp; plots<\/span><strong>2/);
  assert.match(html, /href="\/buy-property-in-jaipur"/);
});
test('apartment category excludes plots; an unknown category shows the complete catalogue', () => {
  assert.match(render('category=apartments'), /data-results="flat"/);
  assert.match(render('category=unknown'), /data-results="flat,villa,house,plot-a,plot-b"/);
});
