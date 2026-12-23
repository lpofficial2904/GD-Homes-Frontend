import * as propertyUrls from '../../backend/lib/property-url.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as disk from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
const require = createRequire(import.meta.url);
const ts = require('typescript');
function load(relative, imports = {}) {
  const source = readFileSync(new URL(relative, import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const compiled = { exports: {} };
  new Function('require', 'module', 'exports', code)(name => { name = name.replace(/\.ts$/, '').replace(/^\.\.\/lib\//, '@shared/'); if (name in imports) return imports[name]; if (name === './storage-config') return load('../../backend/lib/storage-config.ts'); if (name === './company-contact') return load('../../backend/lib/company-contact.ts'); if(name==='@shared/property-url')return propertyUrls; throw new Error('Unexpected import: ' + name); }, compiled, compiled.exports);
  return compiled.exports;
}
const serviceArea = load('../../backend/lib/service-area.ts');
const pricing = load('../../backend/lib/property-pricing.ts', { './properties': load('../../backend/lib/properties.ts') });
const schema = load('../../backend/lib/listing-fields.ts', { './company-contact': load('../../backend/lib/company-contact.ts'), './service-area': serviceArea, './property-pricing': pricing });
function sale(extra = {}) {
  return { ...schema.newListingDraft(), title: 'Test Jaipur apartment', city: 'Jaipur', locality: 'Mansarovar', pincode: '302020', listedBy: 'Owner', area: '1200', areaKind: 'Built-up area', beds: '2', baths: '2', balconies: '1', floor: '0', totalFloors: '4', furnishing: 'Semi furnished', coveredParking: '0', openParking: '1', price: '6500000', priceNegotiable: 'Yes', ownership: 'Freehold', transactionType: 'Resale', constructionStatus: 'Ready to move', propertyAge: '1-5 years', reraStatus: 'Not provided', image: 'https://example.org/jaipur-home.jpg', description: 'A test property description with sufficient detail about the layout and facilities.', contactName: 'Test Advertiser', contactEmail: 'owner@example.org', contactPhone: '9000000000', authorityConfirmed: 'yes', photoRightsConfirmed: 'yes', ...extra };
}
function rental(extra = {}) {
  return sale({ purpose: 'Rent', securityDeposit: '0', availability: 'Immediately', leaseMonths: '11', preferredTenants: 'Anyone', ...extra });
}
test('sale homes keep explicit zero values and private contact data separate', () => {
  const result = schema.parsePropertySubmission(sale({ amenities: 'Lift|Security', furnishingItems: 'Wardrobes|Geyser' }));
  assert.equal(result.ok, true);
  assert.equal(result.property.details.values.floor, 0);
  assert.equal(result.property.details.values.coveredParking, 0);
  assert.deepEqual(result.property.details.amenities, ['Lift', 'Security']);
  assert.deepEqual(result.property.details.furnishingItems, ['Wardrobes', 'Geyser']);
  assert.equal(result.contact.email, 'owner@example.org');
  assert.ok(!JSON.stringify(result.property).includes('owner@example.org'));
  assert.ok(!('contactPhone' in result.property.details.values));
});
test('rental deposit is required, explicit zero is allowed and sale terms are discarded', () => {
  const result = schema.parsePropertySubmission(rental());
  assert.equal(result.ok, true);
  assert.equal(result.property.details.values.securityDeposit, 0);
  assert.equal(result.property.details.values.leaseMonths, 11);
  for (const key of ['ownership', 'transactionType', 'reraStatus', 'constructionStatus']) assert.equal(result.property.details.values[key], undefined);
  assert.ok(schema.validateListing(rental({ securityDeposit: '' })).securityDeposit);
});
test('all four property types validate in both sale and rental modes', () => {
  for (const purpose of ['Buy', 'Rent']) for (const type of ['Apartment', 'Villa', 'Independent House', 'Plot']) {
    const result = schema.parsePropertySubmission((purpose === 'Buy' ? sale : rental)({ type, landUse: 'Residential', amenities: '' }));
    assert.equal(result.ok, true, `${purpose} ${type}: ${JSON.stringify(result.errors)}`);
  }
});
test('plots do not require or retain residential room/floor/furnishing details', () => {
  const result = schema.parsePropertySubmission(sale({ type: 'Plot', landUse: 'Residential', beds: '', baths: '', furnishing: '', floor: '', totalFloors: '', areaUnit: 'Sq.yd', area: '200', amenities: 'Road access|Water connection', plotLength: '60', plotWidth: '30' }));
  assert.equal(result.ok, true);
  assert.equal(result.property.area, 1800);
  assert.equal(result.property.beds, 0);
  assert.equal(result.property.baths, 0);
  assert.equal(result.property.details.values.areaValue, 200);
  assert.equal(result.property.details.values.areaKind, 'Plot area');
  assert.equal(result.property.details.values.furnishing, undefined);
  assert.deepEqual(result.property.details.furnishingItems, []);
});
test('area conversion preserves entered units and normalises search area to sq.ft', () => {
  assert.equal(schema.toSquareFeet(200, 'Sq.yd'), 1800);
  assert.equal(schema.toSquareFeet(100, 'Sq.m'), 1076.39);
  const result = schema.parsePropertySubmission(sale({ area: '100', areaUnit: 'Sq.m' }));
  assert.equal(result.property.area, 1076.39);
  assert.equal(result.property.details.values.areaUnit, 'Sq.m');
});

test('sale homes use total price and rental homes use monthly rent', () => {
  const buying = schema.parsePropertySubmission(sale({ price: '5000000' }));
  const renting = schema.parsePropertySubmission(rental({ price: '25000' }));
  assert.equal(buying.property.price, 5000000);
  assert.equal(renting.property.price, 25000);
  assert.equal(pricing.propertyPrice(buying.property).label, 'Total price');
  assert.equal(pricing.propertyPrice(buying.property).suffix, '');
  assert.equal(pricing.propertyPrice(renting.property).label, 'Monthly rent');
  assert.equal(pricing.propertyPrice(renting.property).suffix, '/ month');
});

test('plot rates are per gaj while the stored filter/schema price is the calculated total', () => {
  for (const [unit, area] of [['Gaj (sq.yd)', '200'], ['Sq.yd', '200'], ['Sq.ft', '1800']]) {
    const result = schema.parsePropertySubmission(sale({ type: 'Plot', landUse: 'Residential', area, areaUnit: unit, price: '25000' }));
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    assert.equal(result.property.price, 5000000);
    assert.equal(result.property.pricing.ratePerGaj, 25000);
    assert.equal(pricing.propertyPrice(result.property).text, '₹25,000');
    assert.equal(pricing.propertyPrice(result.property).suffix, '/ gaj');
  }
});

test('plot booking amounts compare against the full total rather than the per-gaj rate', () => {
  assert.equal(schema.parsePropertySubmission(sale({ type: 'Plot', landUse: 'Residential', area: '200', areaUnit: 'Sq.yd', price: '25000', bookingAmount: '100000' })).ok, true);
  assert.ok(schema.validateListing(sale({ type: 'Plot', landUse: 'Residential', area: '200', areaUnit: 'Sq.yd', price: '25000', bookingAmount: '6000000' })).bookingAmount);
});

test('rental plot rate is per gaj per month with a total monthly amount', () => {
  const result = schema.parsePropertySubmission(rental({ type: 'Plot', landUse: 'Commercial', area: '200', areaUnit: 'Gaj (sq.yd)', price: '100' }));
  assert.equal(result.ok, true);
  assert.equal(result.property.price, 20000);
  assert.equal(pricing.propertyPrice(result.property).suffix, '/ gaj / month');
  assert.equal(pricing.propertyPrice(result.property).totalLabel, 'Total monthly rent');
});

test('legacy plot totals remain unchanged and only a calculated display rate is derived', () => {
  const property = { type: 'Plot', purpose: 'Buy', area: 1800, price: 5000000 };
  assert.equal(pricing.propertyPrice(property).text, '₹25,000');
  assert.equal(property.price, 5000000);
});

test('unreasonable calculated plot totals cannot bypass total-price limits', () => {
  assert.ok(schema.validateListing(sale({ type: 'Plot', landUse: 'Residential', area: '100000', areaUnit: 'Sq.yd', price: '100000000' })).price);
});
test('conditional possession, registration and availability fields are required', () => {
  assert.ok(schema.validateListing(sale({ constructionStatus: 'Under construction' })).possessionDate);
  assert.ok(schema.validateListing(sale({ reraStatus: 'Registered' })).reraNumber);
  assert.ok(schema.validateListing(rental({ availability: 'From a date' })).availableFrom);
  assert.ok(schema.validateListing(rental({ availability: 'From a date', availableFrom: '2027-02-30' })).availableFrom);
});
test('cross-field constraints reject contradictory measurements and rental periods', () => {
  const cases = [
    [sale({ floor: '6', totalFloors: '4' }), 'floor'],
    [sale({ carpetArea: '1400' }), 'carpetArea'],
    [sale({ carpetArea: '900', builtUpArea: '800' }), 'carpetArea'],
    [sale({ bookingAmount: '9000000' }), 'bookingAmount'],
    [rental({ leaseMonths: '6', lockInMonths: '12' }), 'lockInMonths'],
    [rental({ leaseMonths: '6', noticeMonths: '7' }), 'noticeMonths'],
    [sale({ type: 'Plot', landUse: 'Residential', plotLength: '20', plotWidth: '' }), 'plotLength'],
  ];
  for (const [draft, key] of cases) assert.ok(schema.validateListing(draft)[key], key);
});
test('blank, fractional, boolean and malformed numeric values cannot bypass required fields', () => {
  for (const value of ['', ' ', true, false, {}, [], 'NaN', 'Infinity', '-1', '0x10']) assert.equal(schema.parsePropertySubmission(sale({ price: value })).ok, false);
  for (const value of ['1.5', '-1', '51']) assert.equal(schema.parsePropertySubmission(sale({ beds: value })).ok, false);
  assert.equal(schema.parsePropertySubmission(sale({ beds: '0' })).ok, true);
});
test('property photos require HTTPS, reject credentials and cap galleries at 12', () => {
  for (const image of ['', 'http://example.org/photo.jpg', 'javascript:alert(1)', 'https://user:pass@example.org/photo.jpg']) assert.equal(schema.parsePropertySubmission(sale({ image })).ok, false);
  assert.ok(schema.validateListing(sale({ gallery: Array.from({ length: 12 }, (_, i) => `https://example.org/photo-${i}.jpg`).join('\n') })).gallery);
  const result = schema.parsePropertySubmission(sale({ gallery: 'https://example.org/room.jpg\nhttps://example.org/room.jpg' }));
  assert.equal(result.property.details.photos.length, 2);
});

test('uploaded photos and PDF brochures are accepted and explicit dealer contact is public', () => {
  const draft = sale({ image: '/api/property-media/12345678-1234-1234-1234-123456789abc.png', gallery: '/api/property-media/22345678-1234-1234-1234-123456789abc.jpg', brochureUrl: '/api/property-media/32345678-1234-1234-1234-123456789abc.pdf', dealerPublic: 'yes', dealerName: 'GD Homes', dealerPhone: '+919828325258', dealerWhatsapp: '+919828325258' });
  const result = schema.parsePropertySubmission(draft);
  assert.equal(result.ok, true, JSON.stringify(result.errors));
  assert.equal(result.property.details.photos.length, 2);
  assert.equal(result.property.brochure.url, draft.brochureUrl);
  assert.equal(result.property.dealer.phone, '+919828325258');
  assert.equal(result.property.dealer.email, 'info@gdhomes.in');
  assert.equal(result.contact.email, 'owner@example.org');
  const privateOnly = schema.parsePropertySubmission({ ...draft, dealerPublic: '' });
  assert.equal(privateOnly.property.dealer.phone, '+919828325258');
  assert.equal(privateOnly.contact.phone, draft.contactPhone);
  assert.equal(schema.parsePropertySubmission({ ...draft, image: '/api/property-media/../../data.json' }).ok, false);
  assert.equal(schema.parsePropertySubmission({ ...draft, dealerPhone: 'invalid' }).ok, false);
});
test('unknown amenities, wrong city, invalid map points and missing consent are rejected', () => {
  for (const values of [{ city: 'Mumbai' }, { pincode: '123' }, { amenities: 'Unverified amenity' }, { latitude: '26.9', longitude: '' }, { latitude: true, longitude: '75.8' }, { authorityConfirmed: '' }, { photoRightsConfirmed: 'no' }, { contactPhone: '-------' }]) assert.equal(schema.parsePropertySubmission(sale(values)).ok, false);
});
test('step validation does not block location on later-step fields', () => {
  const draft = sale({ price: '', image: '', contactName: '' });
  assert.deepEqual(schema.validateListing(draft, 0), {});
  assert.ok(schema.validateListing(draft, 2).price);
});

test('publisher can switch off extra details without validation or public value leakage', () => {
  const draft = sale({ floor: '99', totalFloors: '1', pincode: '', ownership: '', amenities: 'Unknown old choice', furnishingItems: 'Unknown old item', hiddenFields: 'floor|totalFloors|pincode|ownership|amenities|furnishingItems' });
  const result = schema.parsePropertySubmission(draft);
  assert.equal(result.ok, true, JSON.stringify(result.errors));
  assert.equal(result.property.details.values.floor, undefined);
  assert.equal(result.property.details.values.ownership, undefined);
  assert.deepEqual(result.property.details.amenities, []);
  assert.deepEqual(result.property.details.furnishingItems, []);
  assert.ok(result.property.details.hiddenFields.includes('floor'));
  assert.equal(schema.activeListingFields(draft, 1).some(field => field.key === 'floor'), false);
  assert.equal(schema.activeListingFields(draft, 1, true).some(field => field.key === 'floor'), true);
  const independentFurnishings = schema.parsePropertySubmission(sale({ furnishing: 'Unfurnished', furnishingItems: 'Wardrobes', hiddenFields: 'furnishing' }));
  assert.equal(independentFurnishings.ok, true);
  assert.equal(independentFurnishings.property.details.values.furnishing, undefined);
  assert.deepEqual(independentFurnishings.property.details.furnishingItems, ['Wardrobes']);
});

test('switching a detail back on restores required validation', () => {
  const draft = rental({ securityDeposit: '', hiddenFields: 'securityDeposit' });
  assert.equal(schema.parsePropertySubmission(draft).ok, true);
  assert.ok(schema.validateListing({ ...draft, hiddenFields: '' }).securityDeposit);
});

test('visibility switches cannot bypass core fields, private contacts or listing confirmations', () => {
  for (const key of ['price', 'area', 'areaUnit', 'areaKind', 'city', 'title', 'contactPhone', 'authorityConfirmed', 'unknown-key']) {
    const result = schema.parsePropertySubmission(sale({ hiddenFields: key }));
    assert.equal(result.ok, false, key);
    assert.ok(result.errors.hiddenFields, key);
  }
});

test('disabled registration and availability controls do not require dependent dates/references', () => {
  assert.equal(schema.parsePropertySubmission(sale({ reraStatus: 'Registered', reraNumber: '', hiddenFields: 'reraStatus' })).ok, true);
  assert.equal(schema.parsePropertySubmission(rental({ availability: 'From a date', availableFrom: '', hiddenFields: 'availability' })).ok, true);
});
test('API persists rich details and keeps advertiser contact out of POST and GET', async () => {
  const store = { properties: [], enquiries: [] };
  const api = load('../../backend/routes/properties.ts', {
    '@shared/readable-references': load('../../backend/lib/readable-references.ts'), '@shared/store': { readStore: async () => store, updateStore: async fn => fn(store) },
    '@shared/service-area': serviceArea,
    '@shared/public-catalogue': { readPublicProperties: async () => store.properties },
    '@shared/company-contact': load('../../backend/lib/company-contact.ts'),
    '@shared/site-settings': { readSiteSettings: async () => ({ name:'GD Homes',phone:'+919828325258',whatsapp:'+919828325258',email:'info@gdhomes.in',address:'Jaipur' }) },
    '@shared/listing-fields': schema,
  });
  const response = await api.POST(new Request('http://localhost/api/properties', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rental()) }));
  assert.equal(response.status, 201);
  const saved = await response.json();
  assert.equal(saved.details.values.securityDeposit, 0);
  assert.equal(store.properties[0].id, saved.id);
  assert.equal(store.listingContacts[saved.id].email, 'owner@example.org');
  const publicData = await (await api.GET()).text();
  assert.ok(!publicData.includes('owner@example.org'));
  assert.ok(!publicData.includes('9000000000'));
  assert.ok(!JSON.stringify(saved).includes('Test Advertiser'));
  const invalid = await api.POST(new Request('http://localhost/api/properties', { method: 'POST', body: JSON.stringify(rental({ securityDeposit: '' })) }));
  assert.equal(invalid.status, 400);
  assert.equal(store.properties.length, 1);
  assert.equal((await api.POST(new Request('http://localhost/api/properties', { method: 'POST', body: '{bad' }))).status, 400);
});

test('rich specifications and private contacts survive a real disk write and fresh read', async () => {
  const directory = await disk.mkdtemp(path.join(os.tmpdir(), 'gdhomes-listing-'));
  try {
    const result = schema.parsePropertySubmission(rental({ gallery: 'https://example.org/room.jpg', amenities: 'Lift' }));
    const property = { ...result.property, id: 'test-property', featured: false, dealer: { name: 'Advertiser', phone: '+919111111111', whatsapp: '+919222222222' } };
    const store = load('../../backend/lib/store.ts', {
      './readable-references': load('../../backend/lib/readable-references.ts'),
      'server-only': {},
      'node:fs/promises': disk,
      'node:path': { default: { join: (...parts) => path.join(parts[0] === process.cwd() ? directory : parts[0], ...parts.slice(1)) } },
      './properties': { seedProperties: [] },
    });
    await store.updateStore(data => { data.properties.push(property); data.listingContacts = { [property.id]: result.contact }; });
    const read = await store.readStore();
    assert.equal(read.properties[0].details.values.securityDeposit, 0);
    assert.deepEqual(read.properties[0].details.photos, ['https://example.org/jaipur-home.jpg', 'https://example.org/room.jpg']);
    assert.equal(read.listingContacts['test-property'].email, 'owner@example.org');
    assert.equal(read.listingContacts['test-property'].phone, result.contact.phone);
    assert.equal(read.properties[0].dealer.phone, '+919828325258');
    assert.equal(read.properties[0].dealer.whatsapp, '+919828325258');
    const plot = schema.parsePropertySubmission(sale({ type: 'Plot', landUse: 'Residential', area: '200', areaUnit: 'Gaj (sq.yd)', price: '25000' })).property;
    await store.updateStore(data => data.properties.push({ ...plot, id: 'test-plot', featured: false }));
    const reloadedPlot = (await store.readStore()).properties.find(item => item.id === 'test-plot');
    assert.equal(reloadedPlot.price, 5000000);
    assert.equal(reloadedPlot.pricing.ratePerGaj, 25000);
  } finally {
    const target = path.resolve(directory);
    assert.ok(target.toLowerCase().startsWith(path.resolve(os.tmpdir(), 'gdhomes-listing-').toLowerCase()));
    await disk.rm(target, { recursive: true, force: true });
  }
});

test('known sample photographs migrate locally without rewriting owner photos or saved coordinates', async () => {
  const store = load('../../backend/lib/store.ts', {
    './readable-references': load('../../backend/lib/readable-references.ts'),
    'server-only': {},
    'node:fs/promises': { readFile: async () => JSON.stringify({ properties: [
      { id: 'gd-jp-101', image: 'https://images.unsplash.com/old-sample', latitude: 26.85, longitude: 75.76 },
      { id: 'owner-real', image: 'https://images.unsplash.com/owner-photo' },
    ], enquiries: [] }) },
    'node:path': { default: path },
    './properties': { seedProperties: [{ id: 'gd-jp-101', image: '/images/properties/living.jpg', latitude: 26, longitude: 75 }] },
  });
  const data = await store.readStore();
  assert.equal(data.properties[0].image, '/images/properties/living.jpg');
  assert.equal(data.properties[0].latitude, 26.85);
  assert.equal(data.properties[1].image, 'https://images.unsplash.com/owner-photo');
});

test('detail pages render supplied terms and multiple gallery photos without private contacts', () => {
  const React = require('react');
  const jsx = require('react/jsx-runtime');
  const { renderToStaticMarkup } = require('react-dom/server');
  function component(relative, imports) {
    const code = ts.transpileModule(readFileSync(new URL(relative, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
    const compiled = { exports: {} };
    new Function('require', 'module', 'exports', code)(name => ({ 'react/jsx-runtime': jsx, react: React, ...imports })[name], compiled, compiled.exports);
    return compiled.exports;
  }
  const property = schema.parsePropertySubmission(rental({ gallery: 'https://example.org/room.jpg', amenities: 'Lift' })).property;
  const icons = { PropertyIcon: () => React.createElement('svg', { 'aria-hidden': true }), AmenityIcon: () => React.createElement('svg', { 'aria-hidden': true }) };
  const { PropertySpecifications } = component('../app/property-specifications.tsx', { '@shared/properties': { formatPrice: value => 'INR ' + value }, '@shared/listing-fields': schema, './property-icon': icons });
  const markup = renderToStaticMarkup(React.createElement(PropertySpecifications, { property }));
  assert.ok(markup.includes('Rental terms'));
  assert.ok(markup.includes('INR 0'));
  assert.ok(markup.includes('Semi furnished'));
  assert.ok(markup.includes('Lift'));
  assert.ok(!markup.includes('owner@example.org'));
  assert.ok(!markup.includes('Freehold'));
  const legacy = { ...property, purpose: 'Buy', details: undefined };
  const legacyMarkup = renderToStaticMarkup(React.createElement(PropertySpecifications, { property: legacy }));
  assert.ok(legacyMarkup.includes('id="property-details"'));
  assert.ok(legacyMarkup.includes('Furnishing'));
  assert.ok(legacyMarkup.includes('Floor number'));
  assert.ok(legacyMarkup.includes('Ownership type'));
  assert.ok(legacyMarkup.includes('Not provided'));
  assert.ok(!legacyMarkup.includes('Private contact details'));
  const hiddenMarkup = renderToStaticMarkup(React.createElement(PropertySpecifications, { property: { ...property, details: { ...property.details, hiddenFields: ['furnishing', 'floor', 'amenities', 'furnishingItems', 'securityDeposit'] } } }));
  assert.ok(!hiddenMarkup.includes('Furnishing'));
  assert.ok(!hiddenMarkup.includes('Floor number'));
  assert.ok(!hiddenMarkup.includes('Amenities &amp; facilities'));
  assert.ok(!hiddenMarkup.includes('Included furnishings'));
  assert.ok(!hiddenMarkup.includes('Refundable security deposit'));
  const landMarkup = renderToStaticMarkup(React.createElement(PropertySpecifications, { property: { ...legacy, type: 'Plot', beds: 0, baths: 0 } }));
  assert.ok(landMarkup.includes('Plot details'));
  assert.ok(!landMarkup.includes('Bedrooms'));
  assert.ok(!landMarkup.includes('Furnishing'));
  const { PropertyGallery } = component('../app/property-gallery.tsx', { '@/lib/responsive-images': { responsiveImageProps: () => ({}) }, './property-icon': icons });
  const gallery = renderToStaticMarkup(React.createElement(PropertyGallery, { images: property.details.photos, title: property.title, type: property.type, locality: property.locality, sample: false }));
  assert.ok(gallery.includes('Next property photo'));
  assert.ok(gallery.includes('Show property photo 2'));
  assert.ok(gallery.includes('aria-pressed="true"'));
});
