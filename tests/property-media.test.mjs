import {responsiveImageProps} from '../lib/responsive-images.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import * as crypto from 'node:crypto';
const require = createRequire(import.meta.url);
const ts = require('typescript');
function load(file, imports) {
  const compiled = { exports: {} };
  const code = ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  new Function('require', 'module', 'exports', 'Buffer', code)(key => key === '@/lib/responsive-images' ? {responsiveImageProps} : key === 'next/navigation' ? {usePathname:()=>'/jaipur/ajmer-road/plots/test-property'} : key === './storage-config' || key === './storage-config.ts' ? { storageMode: () => 'json' } : imports[key.replace(/\.ts$/, '').replace(/^\.\.\/lib\//, '@shared/')], compiled, compiled.exports, Buffer);
  return compiled.exports;
}
const business = (await import('../lib/business.ts')).business;
const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jD1EAAAAASUVORK5CYII=', 'base64');

test('mobile contact bar works without a dealer and attaches the open property to WhatsApp', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const { PropertyContactButtons } = load('../app/property-contact-buttons.tsx', {

    '@shared/company-contact': load('../../backend/lib/company-contact.ts', {}),
    '@/lib/use-public-business': { usePublicBusiness: () => business },
    'react/jsx-runtime': require('react/jsx-runtime'),
    './enquiry-jump-link': { EnquiryJumpLink: () => null },
  });
  for (const [propertyId, title] of [['plot-one', 'DS Enclave'], ['flat-two', 'Sodala 3 BHK']]) {
    const html = renderToStaticMarkup(React.createElement(PropertyContactButtons, { mobile: true, propertyId, title }));
    assert.match(html, /class="property-mobile-contact"/);
    assert.equal((html.match(/<a /g) || []).length, 2);
    assert.ok(html.includes('tel:+919828325258'));
    const encoded = html.match(/https:\/\/wa.me\/919828325258\?text=([^"]+)/)?.[1];
    const message = decodeURIComponent(encoded);
    assert.ok(message.includes(title));
    assert.ok(message.includes('https://gdhomes.in/jaipur/ajmer-road/plots/test-property'));
    assert.ok(!message.includes('undefined'));
    assert.ok(html.includes('rel="noopener noreferrer"'));
  }
});
test('multiple image upload and brochure persist under generated safe names and serve correct types', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'gdhomes-media-'));
  try {
    const media = load('../../backend/lib/property-media.ts', { 'node:crypto': crypto, 'node:fs/promises': fs, 'node:path': { default: { join: (...parts) => path.join(parts[0] === process.cwd() ? directory : parts[0], ...parts.slice(1)) } } });
    const upload = load('../../backend/routes/property-media.ts', { '@shared/property-media': media });
    const serve = load('../../backend/routes/property-media-file.ts', { '@shared/property-media': media });
    const form = new FormData(); form.set('kind', 'photos');
    form.append('files', new File([image], '../../unsafe.png', { type: 'image/png' }));
    form.append('files', new File([image], 'other.png', { type: 'image/png' }));
    const response = await upload.POST(new Request('http://localhost/api/property-media', { method: 'POST', body: form }));
    assert.equal(response.status, 201);
    const { urls } = await response.json(); assert.equal(urls.length, 2); assert.notEqual(urls[0], urls[1]);
    for (const url of urls) {
      assert.match(url, /^\/api\/property-media\/[a-f0-9-]{36}\.png$/);
      const result = await serve.GET(new Request('http://localhost' + url), { params: Promise.resolve({ name: url.split('/').pop() }) });
      assert.equal(result.status, 200); assert.equal(result.headers.get('Content-Type'), 'image/png');
      assert.deepEqual(Buffer.from(await result.arrayBuffer()), image);
    }
    const pdf = new File(['%PDF-1.7\n%%EOF'], 'brochure.pdf', { type: 'application/pdf' });
    const [pdfUrl] = await media.savePropertyMedia([pdf], true);
    const result = await serve.GET(new Request('http://localhost' + pdfUrl), { params: Promise.resolve({ name: pdfUrl.split('/').pop() }) });
    assert.equal(result.headers.get('Content-Type'), 'application/pdf');
    assert.equal(await media.readPropertyMedia('../../gd-homes.json'), null);
    await assert.rejects(media.savePropertyMedia([new File(['<svg onload="alert(1)"/>'], 'photo.png')], false));
    await assert.rejects(media.savePropertyMedia([pdf], false));
    await assert.rejects(media.savePropertyMedia([new File([image], 'photo.png')], true));
    await assert.rejects(media.savePropertyMedia(Array.from({ length: 13 }, () => new File([image], 'a.png')), false));
    await assert.rejects(media.savePropertyMedia([new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'too-large.png')], false));
  } finally {
    const target = path.resolve(directory);
    assert.ok(target.toLowerCase().startsWith(path.resolve(os.tmpdir(), 'gdhomes-media-').toLowerCase()));
    await fs.rm(target, { recursive: true, force: true });
  }
});

test('dealer card uses the authorised phone/WhatsApp and brochure has view/download controls', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const imports = { '@shared/company-contact': load('../../backend/lib/company-contact.ts', {}), 'react/jsx-runtime': require('react/jsx-runtime'), './property-icon': { PropertyIcon: () => React.createElement('svg', { 'aria-hidden': true }) } };
  imports['@/lib/use-public-business'] = { usePublicBusiness: () => business };
  imports['./enquiry-jump-link'] = { EnquiryJumpLink: () => React.createElement('a', { href: '#property-enquiry-form', className: 'contact-enquiry' }, 'Get enquiry') };
  imports['./brand-logo'] = load('../app/brand-logo.tsx', imports);
  imports['./property-contact-buttons'] = load('../app/property-contact-buttons.tsx', imports);
  const { DealerContact } = load('../app/dealer-contact.tsx', imports);
  const contact = renderToStaticMarkup(React.createElement(DealerContact, { dealer: { name: 'GD Homes', phone: '+919111111111', whatsapp: '+919222222222' }, title: 'VIZATA ENCLAVE' }));
  assert.ok(contact.includes('tel:+919828325258'));
  assert.ok(contact.includes('https://wa.me/919828325258?text='));
  assert.ok(contact.includes('GD Homes'));
  assert.ok(contact.includes('href="#property-enquiry-form"'));
  assert.ok(contact.includes('Get enquiry'));
  assert.ok(!contact.includes('class="dealer-phone"'));
  assert.ok(!contact.includes('>+919828325258<'));
  assert.ok(!contact.includes('RERA REGISTERED'));
  const { PropertyBrochure } = load('../app/property-brochure.tsx', imports);
  const brochure = renderToStaticMarkup(React.createElement(PropertyBrochure, { url: '/properties/vizata-enclave/layout.pdf', title: 'VIZATA ENCLAVE' }));
  assert.ok(brochure.includes('id="brochure"'));
  assert.ok(brochure.includes('Download PDF'));
  assert.ok(brochure.includes('application/pdf'));
  assert.ok(brochure.includes('download=""'));
});

 test('configured public contacts and uploaded logo override stale advertiser details', () => {
  const React=require('react');const {renderToStaticMarkup}=require('react-dom/server');
  const configured={...business,name:'Configured Company',phone:'+919876543210',whatsapp:'+919999999999',email:'team@example.com',logoUrl:'/api/property-media/custom.png',logoAlt:'Configured logo'};
  const imports={'react/jsx-runtime':require('react/jsx-runtime'),'@/lib/use-public-business':{usePublicBusiness:()=>configured},'./enquiry-jump-link':{EnquiryJumpLink:()=>null}};
  const {PropertyContactButtons}=load('../app/property-contact-buttons.tsx',imports);
  const html=renderToStaticMarkup(React.createElement(PropertyContactButtons,{mobile:true,title:'Test Property',dealer:{phone:'+911111111111'}}));
  assert.ok(html.includes('tel:+919876543210'));assert.ok(html.includes('https://wa.me/919999999999?'));assert.ok(!html.includes('+911111111111'));
  const {BrandLogo}=load('../app/brand-logo.tsx',imports);
  const logo=renderToStaticMarkup(React.createElement(BrandLogo));assert.ok(logo.includes('/api/property-media/custom.png'));assert.ok(logo.includes('Configured logo'));
 });
