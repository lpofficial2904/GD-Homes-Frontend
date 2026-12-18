// Usage: npm run seo:audit -- http://localhost:3100 https://gdhomes.in
// Read-only crawl. Never submits forms or creates enquiries/listings.
import assert from 'node:assert/strict';

const base = new URL(process.argv[2] || 'http://localhost:3100');
const canonicalOrigin = new URL(process.argv[3] || 'https://gdhomes.in').origin;
const decode = text => text.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'");
function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, decode(value)]));
}
async function request(path) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(30000) });
  return { status: response.status, body: await response.text(), finalPath: new URL(response.url).pathname };
}
const visited = new Set();
const queued = new Set(['/']);
const titles = new Set();
const assets = new Set();
for (const path of queued) {
  assert.ok(visited.size < 100, 'Unexpectedly large crawl; stopped at 100 pages');
  const { status, body, finalPath } = await request(path);
  if (visited.has(finalPath)) continue;
  assert.equal(status, 200, `${path}: HTTP ${status}`);
  assert.equal((body.match(/<h1(?:\s|>)/g) || []).length, 1, `${path}: expected one H1`);
  const title = body.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && title.includes('GD Homes'), `${path}: missing branded title`);
  assert.ok(!/page not found|404/i.test(title), `${path}: soft 404 content returned HTTP 200`);
  assert.ok(!titles.has(title), `${path}: duplicate title`);
  titles.add(title);
  const tags = [...body.matchAll(/<(?:meta|link)\b[^>]*>/g)].map(([tag]) => attributes(tag));
  assert.ok(tags.find(tag => tag.name === 'description')?.content?.length > 40, `${path}: missing description`);
  const canonical = tags.find(tag => tag.rel === 'canonical')?.href;
  assert.ok(canonical, `${path}: missing canonical`);
  assert.equal(new URL(canonical).href, new URL(finalPath, canonicalOrigin).href, `${path}: incorrect canonical`);
  const robots = tags.find(tag => tag.name === 'robots')?.content || '';
  assert.ok((path.startsWith('/properties/gd-') || path === '/wishlist') ? robots.includes('noindex') : /^index\b/.test(robots), `${path}: incorrect indexing policy (${robots})`);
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
    if (/\.(?:pdf|png|jpe?g|webp|svg|mp4)$/i.test(link.pathname)) { assets.add(link.pathname); continue; }
    queued.add(link.pathname);
  }
  visited.add(finalPath);
  console.log(`PASS ${path}`);
}
for (const path of ['/buy-property-in-jaipur', '/rent-property-in-jaipur', '/sell-property-in-jaipur', '/property-types/flats', '/property-types/villas', '/property-types/independent-houses', '/jaipur/diggi-road', '/jaipur/ajmer-road', '/jaipur/sodala', '/about-gd-homes', '/contact-gd-homes', '/privacy-policy']) {
  assert.ok(visited.has(path), `Important page is not reachable from internal links: ${path}`);
}
const robots = await request('/robots.txt');
assert.equal(robots.status, 200);
assert.ok(robots.body.includes('Allow: /'));
assert.ok(robots.body.includes('Disallow: /api/'));
assert.ok(robots.body.includes('Allow: /api/property-media/'), 'Public property images must be crawlable');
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
const legacy = await fetch(new URL('/property-types/plots', base), { redirect: 'manual' });
assert.ok([301, 308].includes(legacy.status), 'Legacy plots page must redirect permanently');
assert.equal(legacy.headers.get('location'), '/buy-property-in-jaipur?category=plots');
const imageLocations = [...sitemap.body.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(([, value]) => decode(value));
assert.ok(imageLocations.length > 0, 'Property images are missing from the sitemap');
const sampleImage = new URL(imageLocations.find(value => new URL(value).pathname.startsWith('/api/property-media/')) || imageLocations[0]);
const imageResponse = await fetch(new URL(sampleImage.pathname, base), { method: 'HEAD', signal: AbortSignal.timeout(15000) });
assert.equal(imageResponse.status, 200, 'Sitemap image must load');
assert.ok(!/noindex/i.test(imageResponse.headers.get('x-robots-tag') || ''), 'Public image indexing is blocked by headers');
for (const path of assets) { const response = await fetch(new URL(path, base), { method: 'HEAD', signal: AbortSignal.timeout(15000) }); assert.equal(response.status, 200, `${path}: broken internal document/image link`); }
console.log(`SEO audit passed: ${visited.size} pages, ${locations.length} sitemap entries, ${assets.size} document/image links, robots.txt and 404 handling.`);
