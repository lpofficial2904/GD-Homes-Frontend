import {propertyPath} from '../../backend/lib/property-url.ts';
import { publicInventory, matchingInventory, askingStatistics } from '../../backend/lib/seo-policy.ts';
import { areaPages } from '../../backend/lib/seo-locations.ts';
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
  new Function('require', 'module', 'exports', 'process', code)(name => { if (name === '@shared/seo-locations') return { areaPages }; if (name === '@shared/property-types') return typesModule.exports; throw new Error('Unexpected import: ' + name); }, compiled, compiled.exports, { env });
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
 const config=seo({NEXT_PUBLIC_SITE_URL:'https://example.com',SEO_INDEXING_ENABLED:'true'});
 const source=readFileSync(new URL('../lib/sitemap-data.ts',import.meta.url),'utf8');
 const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const compiled={exports:{}};
 const imports={'@shared/discovery-routes':{discoveryPaths:()=>[],discoveryPage:()=>null},'@shared/property-url':{propertyPath},'server-only':{},'./seo':config,'./public-seo':{getSeoConfiguration:async()=>({pages:[],locations:[],articles:[]}),getSeoInventory:async()=>[{id:'gd-jp-101',city:'Jaipur'},{id:'real-listing',title:'Real home',type:'Apartment',locality:'Ajmer Road',city:'Jaipur',image:'/api/property-media/test.jpg'},{id:'hidden-search',title:'Noindex home',type:'Apartment',locality:'Ajmer Road',city:'Jaipur',seo:{noindex:true}},{id:'elsewhere',city:'Mumbai'}]},'@shared/seo-policy':{publicInventory,matchingInventory,askingStatistics},'@shared/seo-registry':{verifiedPostalOffices:[]},'@shared/seo-landings':{curatedLandings:[]},'@shared/property-types':{propertyTypes:{}}};
 new Function('require','module','exports',code)(key=>imports[key],compiled,compiled.exports);
 const groups=await compiled.exports.sitemapGroups();assert.deepEqual(groups.properties.map(item=>item.path),['/jaipur/ajmer-road/flats/real-home']);
 assert.ok(compiled.exports.sitemapXml(groups.properties).includes('https://example.com/jaipur/ajmer-road/flats/real-home'));
});

test('production robots allows pages and keeps API endpoints out of search', () => {
  const config = seo({ NEXT_PUBLIC_SITE_URL: 'https://example.com', SEO_INDEXING_ENABLED: 'true' });
  const source = readFileSync(new URL('../app/robots.ts', import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const compiled = { exports: {} };
  new Function('require', 'module', 'exports', code)(() => config, compiled, compiled.exports);
  const result = compiled.exports.default();
  assert.deepEqual(result.rules.allow, ['/', '/api/property-media/']);
  assert.deepEqual(result.rules.disallow, ['/api/', '/admin/']);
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
 for (const path of ['/property-types/flats', '/property-types/villas', '/property-types/independent-houses', '/buy-property-in-jaipur', '/our-story']) {
  assert.ok(config.staticSeoPaths.includes(path));
  assert.equal(config.pageMetadata('Title', 'Description', path).alternates.canonical, 'https://gdhomes.in' + path);
 }
});

// Meta keywords describe each route; utility pages must not inherit sales phrases.
test('metadata keywords respect category, intent, locality and editorial overrides',()=>{
 const config=seo({NEXT_PUBLIC_SITE_URL:'https://gdhomes.in',SEO_INDEXING_ENABLED:'true'});
 const plot=config.pageMetadata('Residential plots for sale in Sanganer','Description','/jaipur/sanganer/buy/plots',false,undefined,'Sanganer residential plots');
 assert.ok(plot.keywords.includes('plot near me in Jaipur'));
 assert.ok(plot.keywords.includes('property in Sanganer, Jaipur'));
 assert.ok(plot.keywords.includes('Sanganer residential plots'));
 const rent=config.pageMetadata('Flats for rent','Description','/jaipur/rent/flats');
 assert.ok(rent.keywords.includes('flat for rent near me'));
 assert.ok(!rent.keywords.includes('flat for sale in Jaipur'));
 const utility=config.pageMetadata('Privacy Policy','Description','/privacy-policy');
 assert.deepEqual(utility.keywords,['GD Homes','Privacy Policy']);
});

test('rental property details and PIN pages do not inherit inappropriate sale phrases',()=>{
 const config=seo({NEXT_PUBLIC_SITE_URL:'https://gdhomes.in',SEO_INDEXING_ENABLED:'true'});
 const rental=config.pageMetadata('Actual two-bedroom flat','Apartment for rent in Sodala, Jaipur.','/jaipur/sodala/flats/actual-flat');
 assert.ok(rental.keywords.includes('flat for rent near me'));
 assert.ok(!rental.keywords.includes('flat for sale in Jaipur'));
 const pin=config.pageMetadata('Jaipur PIN 302020','Exact supplied PIN listings','/jaipur/pincode/302020');
 assert.ok(pin.keywords.includes('property in Jaipur 302020'));
 assert.ok(!pin.keywords.includes('property for sale in Jaipur'));
});
