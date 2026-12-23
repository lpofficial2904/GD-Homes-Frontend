import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLocationSession, startAutomaticLocation } from '../lib/location-session.ts';
const point = { latitude: 26.855, longitude: 75.764, accuracy: 20, timestamp: Date.now() };
const address = { city: 'Jaipur', locality: 'Mansarovar', region: 'Rajasthan', searchQuery: 'Mansarovar', displayLabel: 'Mansarovar' };

test('entry requests location immediately and permission allowed later fetches a fresh position', async () => {
  let calls = 0;
  const status = new EventTarget();
  status.state = 'denied';
  const session = createLocationSession({
    getCurrentCoordinates: async () => { calls++; if (status.state === 'denied') throw new Error('Permission blocked'); return point; },
    resolveCurrentAddress: async () => address,
  });
  const stop = startAutomaticLocation(session, { query: async ({ name }) => { assert.equal(name, 'geolocation'); return status; } });
  await session.request();
  assert.equal(calls, 1);
  assert.equal(session.getSnapshot().phase, 'error');
  status.state = 'granted';
  status.dispatchEvent(new Event('change'));
  await session.request();
  assert.equal(calls, 2);
  assert.equal(session.getSnapshot().point, point);
  assert.equal(session.getSnapshot().address, address);
  stop();
  status.dispatchEvent(new Event('change'));
  await Promise.resolve();
  assert.equal(calls, 2);
});

test('a missing or unsupported Permissions API does not prevent native location requests', async () => {
  for (const permissions of [undefined, { query: async () => { throw new Error('Unsupported'); } }]) {
    const session = createLocationSession({ getCurrentCoordinates: async () => point, resolveCurrentAddress: async () => address });
    const stop = startAutomaticLocation(session, permissions);
    assert.equal((await session.request()).phase, 'ready');
    stop();
  }
});

test('automatic location is requested once and shared by simultaneous consumers and navigation', async () => {
  let calls = 0, release;
  const session = createLocationSession({ getCurrentCoordinates: () => { calls++; return new Promise(resolve => { release = resolve; }); }, resolveCurrentAddress: async () => address });
  const phases = []; const unsubscribe = session.subscribe(() => phases.push(session.getSnapshot().phase));
  const first = session.request(), second = session.request(); assert.equal(first, second); await Promise.resolve(); assert.equal(calls, 1); release(point);
  const result = await first; assert.equal(result.phase, 'ready'); assert.equal(result.address.displayLabel, 'Mansarovar'); assert.deepEqual(phases, ['locating', 'resolving', 'ready']);
  await session.request(); assert.equal(calls, 1); unsubscribe(); assert.equal(session.getServerSnapshot().phase, 'idle');
});
test('permission denial remains recoverable without automatically repeating a prompt', async () => {
  let calls = 0;
  const session = createLocationSession({ getCurrentCoordinates: async () => { calls++; if (calls === 1) throw new Error('Location permission is blocked.'); return point; }, resolveCurrentAddress: async () => address });
  assert.equal((await session.request()).phase, 'error'); await session.request(); assert.equal(calls, 1);
  assert.equal((await session.request(true)).phase, 'ready'); assert.equal(calls, 2);
});
test('reverse lookup failure retains valid coordinates for nearby searches without inventing an address', async () => {
  const session = createLocationSession({ getCurrentCoordinates: async () => point, resolveCurrentAddress: async () => { throw new Error('Address lookup unavailable.'); } });
  const result = await session.request(); assert.equal(result.phase, 'ready'); assert.equal(result.point, point); assert.equal(result.address.displayLabel,'Current location');assert.equal(result.address.match,'coordinates');assert.equal(result.address.locality,'');assert.equal(result.error,'');
});

test('coarse coordinates remain usable but never claim an exact neighbourhood',async()=>{const coarse={...point,accuracy:15000};const session=createLocationSession({getCurrentCoordinates:async()=>coarse,resolveCurrentAddress:async()=>({...address,fullAddress:'An estimated address'})});const result=await session.request();assert.equal(result.phase,'ready');assert.equal(result.point,coarse);assert.equal(result.address.displayLabel,'Near Mansarovar');assert.equal(result.address.match,'approximate');assert.equal(result.address.fullAddress,'');assert.equal(result.address.locality,'Mansarovar');});

test('approximate device location keeps the provider area without a duplicated Near prefix',async()=>{const session=createLocationSession({getCurrentCoordinates:async()=>({...point,accuracy:125}),resolveCurrentAddress:async()=>({city:'',locality:'Test Colony',region:'Rajasthan',searchQuery:'Test Colony',displayLabel:'Near Test Colony',match:'nearest-place'})});const result=await session.request();assert.equal(result.address.displayLabel,'Near Test Colony');assert.equal(result.point.latitude,point.latitude);});
test('city-only approximate results display the real city name',async()=>{const session=createLocationSession({getCurrentCoordinates:async()=>({...point,accuracy:125}),resolveCurrentAddress:async()=>({city:'Jaipur',locality:'',region:'Rajasthan',searchQuery:'Jaipur',displayLabel:'Jaipur',match:'city'})});assert.equal((await session.request()).address.displayLabel,'Near Jaipur');});
