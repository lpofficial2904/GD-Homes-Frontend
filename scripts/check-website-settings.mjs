import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';
import { defaultSiteSettings } from '../../backend/lib/public-business.ts';
const require = createRequire(import.meta.url);
const settings = { ...defaultSiteSettings, name:'Settings Preview Company', phone:'+919876543210', whatsapp:'+919999999999', email:'preview@example.com', logoUrl:'/brand/preview-logo.png', logoAlt:'Preview logo', contactTitle:'Configured contact heading', seoTitle:'Configured website title', heroTitle:'Configured homepage heading' };
const backend = createServer((request,response) => { response.setHeader('Content-Type','application/json'); response.end(JSON.stringify(request.url==='/api/site-settings' ? settings : request.url==='/api/properties' ? [] : { revision:'preview' })); });
const reservation=createServer();let child;
try {
  await new Promise(resolve=>backend.listen(0,'127.0.0.1',resolve));
  await new Promise(resolve=>reservation.listen(0,'127.0.0.1',resolve));
  const port=reservation.address().port;await new Promise(resolve=>reservation.close(resolve));
  const origin=`http://127.0.0.1:${port}`;
  child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port',String(port)],{env:{...process.env,BACKEND_URL:`http://127.0.0.1:${backend.address().port}`},stdio:'ignore',windowsHide:true});
  let ready=false;
  for(let i=0;i<100;i++) {try {const response=await fetch(origin+'/api/site-settings');if(response.ok){ready=true;break;}} catch {} await delay(200);}
  assert.ok(ready,'Production preview did not start');
  for(const path of ['/connect-with-us','/our-story','/']) {
    const response=await fetch(origin+path);assert.equal(response.status,200);
    const html=await response.text();assert.ok(html.includes('tel:+919876543210'),`${path}: configured phone missing`);assert.ok(html.includes('/brand/preview-logo.png'),`${path}: configured logo missing`);assert.ok(html.includes('mailto:preview@example.com'),`${path}: configured email missing`);
    if(path==='/connect-with-us')assert.ok(html.includes('Configured contact heading'));
    if(path==='/') {assert.ok(html.includes('Configured homepage heading'));assert.ok(html.includes('Configured website title'));}
    console.log(`${path}: configured company contact, logo and server-rendered content verified`);
  }
  const publicResponse=await fetch(origin+'/api/site-settings');assert.equal((await publicResponse.json()).whatsapp,settings.whatsapp);
  console.log('Public settings endpoint verified against the production build.');
} finally {
  if(child&&!child.killed){child.kill();await new Promise(resolve=>child.once('exit',resolve));}
  await new Promise(resolve=>backend.close(resolve));
}
