import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
function seo(env = {}) {
  const source = readFileSync(new URL('../lib/seo.ts', import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const compiled = { exports: {} };
  const typesCode = ts.transpileModule(readFileSync(new URL('../../backend/lib/property-types.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const typesModule = { exports: {} };
  new Function('module', 'exports', typesCode)(typesModule, typesModule.exports);
  new Function('require', 'module', 'exports', 'process', code)(name => { if (name === '@shared/property-types') return typesModule.exports; throw new Error('Unexpected import: ' + name); }, compiled, compiled.exports, { env });
  return compiled.exports;
}
test('an unconfigured deployment cannot emit invented canonicals or allow indexing', () => {
  const config = seo();
  const metadata = config.pageMetadata('Title', 'Description', '/');
  assert.equal(config.indexingEnabled, false);
  assert.equal(metadata.alternates, undefined);
  assert.equal(metadata.robots.index, false);
});
test('a public origin creates absolute canonical and social URLs only when configured', () => {
  const config = seo({ NEXT_PUBLIC_SITE_URL: 'https://example.com/some-path', SEO_INDEXING_ENABLED: 'true' });
  const metadata = config.pageMetadata('Buy in Jaipur', 'Description', '/buy-property-in-jaipur');
  assert.equal(metadata.alternates.canonical, 'https://example.com/buy-property-in-jaipur');
  assert.equal(metadata.openGraph.url, metadata.alternates.canonical);
  assert.equal(metadata.robots.index, true);
});
test('sample property noindex overrides production indexing', () => {
  const config = seo({ NEXT_PUBLIC_SITE_URL: 'https://example.com', SEO_INDEXING_ENABLED: 'true' });
  assert.equal(config.pageMetadata('Sample', 'Description', '/properties/gd-jp-101', true).robots.index, false);
});
test('local and malformed origins cannot be used as a production domain', () => {
  for (const origin of ['http://localhost:3000', 'https://127.0.0.1', 'https://192.168.1.6', 'not a url', 'https://user:password@example.com']) {
    assert.equal(seo({ NEXT_PUBLIC_SITE_URL: origin, SEO_INDEXING_ENABLED: 'true' }).indexingEnabled, false);
  }
});
test('JSON-LD serialization cannot terminate its script element', () => {
  const config = seo();
  const serialized = config.jsonLd({ title: '</script><script>alert(1)</script>' });
  assert.equal(serialized.includes('<'), false);
  assert.equal(JSON.parse(serialized).title, '</script><script>alert(1)</script>');
});
test('intent and locality pages have distinct content and valid route paths', () => {
  const config = seo();
  assert.equal(new Set(Object.values(config.intentPages).map(page => page.title)).size, 3);
  assert.equal(new Set(Object.values(config.areaPages).map(page => page.focus)).size, 9);
  assert.equal(new Set(config.staticSeoPaths).size, 20);
  assert.ok(config.staticSeoPaths.every(path => path.startsWith('/') && !path.includes('?')));
});
test('production sitemap includes real Jaipur listings and excludes samples/other cities', async () => {
  const config = seo({ NEXT_PUBLIC_SITE_URL: 'https://example.com', SEO_INDEXING_ENABLED: 'true' });
  const source = readFileSync(new URL('../app/sitemap.ts', import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const compiled = { exports: {} };
  const imports = {
    '@/lib/seo': config,
    'next/server': { connection: async () => {} },
    '@/lib/backend-client': { getProperties: async () => ( [{ id: 'gd-jp-101', city: 'Jaipur' }, { id: 'real-listing', city: 'Jaipur', image: '/api/property-media/test.jpg', details: { photos: ['/api/property-media/test.jpg'] } }, { id: 'elsewhere', city: 'Mumbai' }]) },
    '@shared/service-area': { isJaipurCity: city => city === 'Jaipur' },
  };
  new Function('require', 'module', 'exports', code)(key => imports[key.replace(/\.ts$/, '').replace(/^\.\.\/lib\//, '@shared/')], compiled, compiled.exports);
  const entries = await compiled.exports.default();
  assert.ok(entries.some(entry => entry.url === 'https://example.com/properties/real-listing'));
  assert.ok(entries.every(entry => !entry.url.includes('gd-jp-101') && !entry.url.includes('elsewhere')));
  assert.equal(entries.length, config.staticSeoPaths.length + 1);
});
test('production robots allows pages and keeps API endpoints out of search', () => {
  const config = seo({ NEXT_PUBLIC_SITE_URL: 'https://example.com', SEO_INDEXING_ENABLED: 'true' });
  const source = readFileSync(new URL('../app/robots.ts', import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const compiled = { exports: {} };
  new Function('require', 'module', 'exports', code)(() => config, compiled, compiled.exports);
  const result = compiled.exports.default();
  assert.deepEqual(result.rules.allow, ['/', '/api/property-media/']);
  assert.deepEqual(result.rules.disallow, ['/api/', '/wishlist']);
  assert.equal(result.sitemap, 'https://example.com/sitemap.xml');
});

test('individual properties can share their actual listing image without invented dimensions', () => {
 const config = seo({ NEXT_PUBLIC_SITE_URL: 'https://gdhomes.in', SEO_INDEXING_ENABLED: 'true' });
 const image = { url: 'https://images.example.org/real-listing.jpg', alt: 'An owner-supplied Jaipur home' };
 const metadata = config.pageMetadata('Home', 'Description', '/properties/real', false, image);
 assert.deepEqual(metadata.openGraph.images, [image]);
 assert.deepEqual(metadata.twitter.images, [image]);
 assert.equal(metadata.robots.index, true);
});

test('the production domain has self-canonical landing pages and discoverable property types', () => {
 const config = seo({ NEXT_PUBLIC_SITE_URL: 'https://gdhomes.in', SEO_INDEXING_ENABLED: 'true' });
 for (const path of ['/property-types/flats', '/property-types/villas', '/property-types/independent-houses', '/buy-property-in-jaipur', '/about-gd-homes']) {
  assert.ok(config.staticSeoPaths.includes(path));
  assert.equal(config.pageMetadata('Title', 'Description', path).alternates.canonical, 'https://gdhomes.in' + path);
 }
});
