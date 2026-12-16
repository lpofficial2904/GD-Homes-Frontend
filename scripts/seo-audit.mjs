// Usage: npm run seo:audit -- http://localhost:3100 https://gdhomes.com
// Read-only crawl. Never submits forms or creates enquiries/listings.
import assert from 'node:assert/strict';

const base = new URL(process.argv[2] || 'http://localhost:3100');
const canonicalOrigin = new URL(process.argv[3] || 'https://gdhomes.com').origin;
const decode = text => text.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'");
function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, decode(value)]));
}
async function request(path) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(30000) });
  return { status: response.status, body: await response.text() };
}
const visited = new Set();
const queued = new Set(['/']);
const titles = new Set();
for (const path of queued) {
  assert.ok(visited.size < 100, 'Unexpectedly large crawl; stopped at 100 pages');
  const { status, body } = await request(path);
  assert.equal(status, 200, `${path}: HTTP ${status}`);
  assert.equal((body.match(/<h1(?:\s|>)/g) || []).length, 1, `${path}: expected one H1`);
  const title = body.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && title.includes('GD Homes'), `${path}: missing branded title`);
  assert.ok(!titles.has(title), `${path}: duplicate title`);
  titles.add(title);
  const tags = [...body.matchAll(/<(?:meta|link)\b[^>]*>/g)].map(([tag]) => attributes(tag));
  assert.ok(tags.find(tag => tag.name === 'description')?.content?.length > 40, `${path}: missing description`);
  const canonical = tags.find(tag => tag.rel === 'canonical')?.href;
  assert.ok(canonical, `${path}: missing canonical`);
  assert.equal(new URL(canonical).href, new URL(path, canonicalOrigin).href, `${path}: incorrect canonical`);
  const robots = tags.find(tag => tag.name === 'robots')?.content || '';
  assert.ok(path.startsWith('/properties/gd-') ? robots.includes('noindex') : /^index\b/.test(robots), `${path}: incorrect indexing policy (${robots})`);
  for (const [, content] of body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(() => JSON.parse(content), `${path}: malformed structured data`);
  }
  for (const [tag] of body.matchAll(/<img\b[^>]*>/g)) {
    const attr = attributes(tag);
    assert.ok(attr.alt || (attr['aria-hidden'] === 'true' && attr.alt === ''), `${path}: image missing descriptive alt text or explicit decorative marking`);
  }
  for (const [, href] of body.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
    const link = new URL(decode(href), base);
    if (link.origin !== base.origin || !link.pathname.startsWith('/') || link.pathname.startsWith('/api/')) continue;
    queued.add(link.pathname);
  }
  visited.add(path);
  console.log(`PASS ${path}`);
}
for (const path of ['/buy-property-in-jaipur', '/rent-property-in-jaipur', '/sell-property-in-jaipur', '/property-types/flats', '/property-types/villas', '/property-types/independent-houses', '/property-types/plots', '/about-gd-homes']) {
  assert.ok(visited.has(path), `Important page is not reachable from internal links: ${path}`);
}
const robots = await request('/robots.txt');
assert.equal(robots.status, 200);
assert.ok(robots.body.includes('Allow: /'));
assert.ok(robots.body.includes('Disallow: /api/'));
assert.ok(robots.body.includes(canonicalOrigin + '/sitemap.xml'));
const sitemap = await request('/sitemap.xml');
assert.equal(sitemap.status, 200);
const locations = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => decode(url));
assert.ok(locations.length >= 16, 'Sitemap missing static landing pages');
assert.equal(locations.length, new Set(locations).size, 'Duplicate sitemap entries');
for (const location of locations) {
  const url = new URL(location);
  assert.equal(url.origin, canonicalOrigin);
  assert.ok(!url.pathname.startsWith('/properties/gd-'), 'Demo property in sitemap');
  assert.ok(visited.has(url.pathname), `Sitemap URL lacks internal links: ${url.pathname}`);
}
assert.equal((await request('/seo-nonexistent-page')).status, 404, 'Missing pages must return 404');
console.log(`SEO audit passed: ${visited.size} pages, ${locations.length} sitemap entries, robots.txt and 404 handling.`);
