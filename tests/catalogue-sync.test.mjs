import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCatalogueSync } from '../lib/catalogue-sync.ts';
test('live revisions refresh stale open pages and repeated events do not refresh twice', () => {
  let refreshes = 0;
  const sync = createCatalogueSync(() => refreshes++, () => true);
  sync.observe('a'.repeat(64)); sync.flush(); assert.equal(refreshes, 1);
  sync.observe('a'.repeat(64)); sync.flush(); assert.equal(refreshes, 1);
  sync.observe('b'.repeat(64)); sync.flush(); assert.equal(refreshes, 2);
  sync.observe('invalid'); sync.flush(); assert.equal(refreshes, 2);
});
test('updates while typing or a modal is open are deferred and coalesced until safe', () => {
  let allowed = false, refreshes = 0;
  const sync = createCatalogueSync(() => refreshes++, () => allowed);
  sync.observe('a'.repeat(64)); sync.flush(); sync.observe('b'.repeat(64)); sync.flush();
  assert.equal(refreshes, 0);
  allowed = true; sync.flush(); assert.equal(refreshes, 1);
  sync.flush(); assert.equal(refreshes, 1);
});
