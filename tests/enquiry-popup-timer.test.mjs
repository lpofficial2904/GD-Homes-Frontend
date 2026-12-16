import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
function load(relative, imports = {}) {
  const code = ts.transpileModule(readFileSync(new URL(relative, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const compiled = { exports: {} };
  new Function('require', 'module', 'exports', code)(key => { key = key.replace(/\.ts$/, '').replace(/^\.\.\/lib\//, '@shared/'); if (key in imports) return imports[key]; throw new Error(key); }, compiled, compiled.exports);
  return compiled.exports;
}
const { scheduleEnquiryPopup } = load('../lib/enquiry-popup-timer.ts');
test('enquiry popup waits ten seconds and opens only once', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let opened = 0;
  scheduleEnquiryPopup(() => true, () => opened++);
  t.mock.timers.tick(9999);
  assert.equal(opened, 0);
  t.mock.timers.tick(1);
  assert.equal(opened, 1);
  t.mock.timers.tick(60000);
  assert.equal(opened, 1);
});
test('an open form or hidden tab defers the popup until it can open', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let available = false, opened = 0;
  scheduleEnquiryPopup(() => available, () => opened++);
  t.mock.timers.tick(10000);
  assert.equal(opened, 0);
  available = true;
  t.mock.timers.tick(1000);
  assert.equal(opened, 1);
});
test('leaving a page cancels initial and deferred enquiry timers', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let opened = 0;
  const cancel = scheduleEnquiryPopup(() => true, () => opened++);
  cancel();
  t.mock.timers.tick(10000);
  const cancelDeferred = scheduleEnquiryPopup(() => false, () => opened++);
  t.mock.timers.tick(10000);
  cancelDeferred();
  t.mock.timers.tick(60000);
  assert.equal(opened, 0);
});
