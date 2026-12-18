import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), ts = require('typescript');
const source = readFileSync(new URL('../app/api/property-media/[name]/route.ts', import.meta.url), 'utf8');
function route(upstream) {
  const compiled = { exports: {} }, requests = [];
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('module', 'exports', 'fetch', 'process', code)(compiled, compiled.exports, async (url, options) => { requests.push({ url, options }); return upstream(); }, { env: { BACKEND_URL: 'https://backend.example' } });
  return { ...compiled.exports, requests };
}
const name = '12345678-1234-4000-8000-123456789012';
test('public images override the old API noindex header and preserve bytes', async () => {
  const media = route(() => new Response('image-bytes', { headers: { 'X-Robots-Tag': 'noindex', 'Set-Cookie': 'private', 'Content-Length': '11' } }));
  const response = await media.GET(new Request(`https://site.example/api/property-media/${name}.png`, { headers: { Cookie: 'private' } }), { params: Promise.resolve({ name: name + '.png' }) });
  assert.equal(response.headers.get('X-Robots-Tag'), 'index, follow');
  assert.equal(response.headers.get('Content-Type'), 'image/png');
  assert.equal(response.headers.get('Set-Cookie'), null);
  assert.equal(await response.text(), 'image-bytes');
  assert.equal(media.requests[0].options.headers, undefined);
  assert.equal(media.requests[0].options.redirect, 'error');
});
test('HEAD avoids a body, SVG is sandboxed and brochures remain noindex', async () => {
  const media = route(() => new Response(null, { headers: { 'Content-Length': '100' } }));
  const head = await media.HEAD(new Request('https://site.example/media', { method: 'HEAD' }), { params: Promise.resolve({ name: name + '.svg' }) });
  assert.equal(await head.text(), '');
  assert.match(head.headers.get('Content-Security-Policy'), /sandbox/);
  assert.equal(media.requests[0].options.method, 'HEAD');
  const pdf = await media.GET(new Request('https://site.example/media'), { params: Promise.resolve({ name: name + '.pdf' }) });
  assert.equal(pdf.headers.get('X-Robots-Tag'), 'noindex, follow');
});
test('unknown paths cannot proxy arbitrary endpoints and upstream failures stay errors', async () => {
  const media = route(() => new Response('Missing', { status: 404 }));
  const invalid = await media.GET(new Request('https://site.example/media'), { params: Promise.resolve({ name: '../enquiries' }) });
  assert.equal(invalid.status, 404); assert.equal(media.requests.length, 0);
  const missing = await media.GET(new Request('https://site.example/media'), { params: Promise.resolve({ name: name + '.jpg' }) });
  assert.equal(missing.status, 404);
});
