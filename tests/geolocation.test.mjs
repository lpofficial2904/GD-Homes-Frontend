import { afterEach, test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { getCurrentCoordinates, resolveCurrentAddress, isFreshLocation } from '../lib/geolocation.ts';

const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
const originalSecureContext = Object.getOwnPropertyDescriptor(globalThis, 'isSecureContext');
function environment(geolocation, secure = true) {
  Object.defineProperty(globalThis, 'navigator', { value: { geolocation }, configurable: true });
  Object.defineProperty(globalThis, 'isSecureContext', { value: secure, configurable: true });
}
afterEach(() => {
  mock.restoreAll();
  for (const [key, descriptor] of [['navigator', originalNavigator], ['isSecureContext', originalSecureContext]]) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
  }
});

test('uses device coordinates and preserves the reported accuracy', async () => {
  environment({ getCurrentPosition(success) { success({ coords: { latitude: 28.46, longitude: 77.03, accuracy: 25 } }); } });
  const result = await getCurrentCoordinates();
  assert.equal(result.latitude, 28.46);
  assert.equal(result.longitude, 77.03);
  assert.equal(result.accuracy, 25);
  assert.equal(isFreshLocation(result), true);
});
test('waits for a more accurate fix and stops watching once acquired', async () => {
  const cleared = [];
  environment({
    watchPosition(success) {
      queueMicrotask(() => {
        success({ coords: { latitude: 28.46, longitude: 77.03, accuracy: 500 } });
        success({ coords: { latitude: 28.461, longitude: 77.031, accuracy: 20 } });
      });
      return 7;
    },
    clearWatch(id) { cleared.push(id); },
  });
  const result = await getCurrentCoordinates();
  assert.equal(result.accuracy, 20);
  assert.equal(result.latitude, 28.461);
  assert.deepEqual(cleared, [7]);
});
test('returns the best available estimate at timeout instead of inventing accuracy', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  let reading;
  const cleared = [];
  environment({ watchPosition(success) { reading = success; return 9; }, clearWatch(id) { cleared.push(id); } });
  const promise = getCurrentCoordinates();
  reading({ coords: { latitude: 28.46, longitude: 77.03, accuracy: 500 } });
  reading({ coords: { latitude: 28.461, longitude: 77.031, accuracy: 80 } });
  reading({ coords: { latitude: 28.462, longitude: 77.032, accuracy: 250 } });
  context.mock.timers.tick(15000);
  assert.equal((await promise).accuracy, 80);
  assert.deepEqual(cleared, [9]);
});
test('very coarse device readings are rejected for nearby search', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  let reading;
  let cleared = false;
  environment({ watchPosition(success) { reading = success; return 2; }, clearWatch() { cleared = true; } });
  const pending = getCurrentCoordinates();
  reading({ coords: { latitude: 28.46, longitude: 77.03, accuracy: 15000 } });
  context.mock.timers.tick(15000);
  await assert.rejects(pending, /too approximate.*precise location/);
  assert.equal(cleared, true);
});
test('a stale device reading is skipped until a fresh one arrives', async () => {
  environment({
    watchPosition(success) {
      queueMicrotask(() => {
        success({ coords: { latitude: 28.46, longitude: 77.03, accuracy: 5 }, timestamp: Date.now() - 120000 });
        success({ coords: { latitude: 28.47, longitude: 77.04, accuracy: 20 }, timestamp: Date.now() });
      });
      return 3;
    }, clearWatch() {},
  });
  assert.equal((await getCurrentCoordinates()).latitude, 28.47);
});
test('expired search positions are identified for a new device lookup', () => {
  const now = Date.now();
  const point = { latitude: 28.46, longitude: 77.03, accuracy: 20 };
  assert.equal(isFreshLocation({ ...point, timestamp: now - 30000 }, now), true);
  assert.equal(isFreshLocation({ ...point, timestamp: now - 61000 }, now), false);
  assert.equal(isFreshLocation(point, now), false);
  assert.equal(isFreshLocation({ ...point, timestamp: now + 120000 }, now), false);
});
test('invalid coordinate ranges are not accepted from a fallback device reading', async () => {
  environment({ getCurrentPosition(success) { success({ coords: { latitude: 123, longitude: 456, accuracy: 5 } }); } });
  await assert.rejects(getCurrentCoordinates(), /too approximate/);
});
test('permission denial explains how to retry', async () => {
  environment({ getCurrentPosition(success, failure) { failure({ code: 1 }); } });
  await assert.rejects(getCurrentCoordinates(), /browser’s site settings/);
});
test('device timeout leaves a manual entry option', async () => {
  environment({ getCurrentPosition(success, failure) { failure({ code: 3 }); } });
  await assert.rejects(getCurrentCoordinates(), /timed out.*manually/);
});
test('unavailable positioning leaves a manual entry option', async () => {
  environment({ getCurrentPosition(success, failure) { failure({ code: 2 }); } });
  await assert.rejects(getCurrentCoordinates(), /Check location services/);
});
test('insecure LAN access explains the HTTPS requirement', async () => {
  environment(undefined, false);
  await assert.rejects(getCurrentCoordinates(), /localhost or HTTPS/);
});
test('unsupported browser does not attempt reverse lookup', async () => {
  environment(undefined);
  await assert.rejects(getCurrentCoordinates(), /does not support/);
});
test('resolved city is searchable against the catalogue naming', async () => {
  mock.method(globalThis, 'fetch', async (url, options) => {
    const request = new URL(url);
    assert.equal(request.searchParams.get('latitude'), '28.46');
    assert.equal(request.searchParams.get('longitude'), '77.03');
    assert.equal(options.credentials, 'omit');
    return Response.json({ city: 'Gurgaon', locality: 'Sector 43', principalSubdivision: 'Haryana' });
  });
  const result = await resolveCurrentAddress({ latitude: 28.46, longitude: 77.03, accuracy: 25 }, new AbortController().signal);
  assert.equal(result.searchQuery, 'Sector 43');
  assert.equal(result.locality, 'Sector 43');
  assert.equal(result.displayLabel, 'Sector 43');
});
test('locality is used when no city is returned', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ locality: 'Whitefield' }));
  const result = await resolveCurrentAddress({ latitude: 0, longitude: 0, accuracy: 5 }, new AbortController().signal);
  assert.equal(result.searchQuery, 'Whitefield');
});
test('detailed neighbourhood overrides a broad Sanganer label', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ city: 'Sanganer', locality: 'Sanganer', localityInfo: {
    administrative: [{ name: 'Rajasthan', adminLevel: 4, order: 2 }, { name: 'Sanganer', adminLevel: 6, order: 5 }, { name: 'Test neighbourhood', adminLevel: 10, order: 8 }],
    informative: [{ name: 'Asia', description: 'continent', order: 20 }],
  } }));
  const result = await resolveCurrentAddress({ latitude: 0, longitude: 0, accuracy: 20 }, new AbortController().signal);
  assert.equal(result.displayLabel, 'Test neighbourhood');
  assert.equal(result.searchQuery, 'Test neighbourhood');
});
test('a broad city label is not claimed to be an exact neighbourhood', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ city: 'Sanganer', locality: 'Sanganer' }));
  const result=await resolveCurrentAddress({ latitude: 0, longitude: 0, accuracy: 20 }, new AbortController().signal);assert.equal(result.displayLabel,'Sanganer');assert.equal(result.locality,'');assert.equal(result.match,'city');
});
test('broad city response triggers a detailed address lookup using the device point', async () => {
  mock.method(globalThis, 'fetch', async (url, options) => {
    if (url === '/api/location') {
      assert.deepEqual(JSON.parse(options.body), { latitude: 26.8, longitude: 75.7 });
      return Response.json({ area: 'Test Colony' });
    }
    return Response.json({ city: 'Sanganer', locality: 'Sanganer' });
  });
  const result = await resolveCurrentAddress({ latitude: 26.8, longitude: 75.7, accuracy: 20 }, new AbortController().signal);
  assert.equal(result.displayLabel, 'Test Colony');
});
test('local nearest-area label works without any external geocoder', async () => {
  let calls = 0;
  mock.method(globalThis, 'fetch', async (url, options) => {
    calls++;
    assert.equal(url, '/api/location');
    assert.deepEqual(JSON.parse(options.body), { latitude: 26.85412, longitude: 75.72347 });
    return Response.json({ area: 'Shringarpura', match: 'nearest-place' });
  });
  const result = await resolveCurrentAddress({ latitude: 26.85412, longitude: 75.72347, accuracy: 20 }, new AbortController().signal);
  assert.equal(result.displayLabel, 'Near Shringarpura');
  assert.equal(calls, 1);
});
test('full address and building returned by the server reach the location display', async () => {
  mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, '/api/location');
    return Response.json({ area: 'Test Colony', locality: 'Test Colony', building: 'Test Complex', city: 'Jaipur', region: 'Rajasthan', postcode: '302020', fullAddress: 'Test Complex, Test Colony, Jaipur 302020', provider: 'google', match: 'address-estimate' });
  });
  const result = await resolveCurrentAddress({ latitude: 26.8, longitude: 75.7, accuracy: 15 }, new AbortController().signal);
  assert.equal(result.displayLabel, 'Test Complex, Test Colony');
  assert.equal(result.fullAddress, 'Test Complex, Test Colony, Jaipur 302020');
  assert.equal(result.postcode, '302020');
});
test('a nearby place never acquires an invented building or complete address', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ area: 'Test Village', match: 'nearest-place' }));
  const result = await resolveCurrentAddress({ latitude: 26.8, longitude: 75.7, accuracy: 15 }, new AbortController().signal);
  assert.equal(result.displayLabel, 'Near Test Village');
  assert.equal(result.fullAddress, '');
  assert.equal(result.building, '');
});
test('a numeric ward never replaces the named neighbourhood', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ city: 'Sanganer', locality: 'Sanganer', localityInfo: {
    administrative: [{ name: '33', adminLevel: 10, order: 10 }],
    informative: [{ name: 'Test residential area', description: 'suburb', order: 7 }],
  } }));
  const result = await resolveCurrentAddress({ latitude: 0, longitude: 0, accuracy: 20 }, new AbortController().signal);
  assert.equal(result.displayLabel, 'Test residential area');
});
test('numeric ward variants are excluded without inventing a nearby area', async () => {
  for (const name of ['33', 'Ward 33', 'Ward No. 33', 'Zone 3']) {
    mock.method(globalThis, 'fetch', async () => Response.json({ city: 'Sanganer', locality: name, localityInfo: { administrative: [{ name, adminLevel: 10, order: 10 }] } }));
    const result=await resolveCurrentAddress({ latitude: 0, longitude: 0, accuracy: 20 }, new AbortController().signal);assert.equal(result.displayLabel,'Sanganer');assert.equal(result.locality,'');assert.equal(result.match,'city');
    mock.restoreAll();
  }
});
test('provider failure does not pretend coordinates are a city', async () => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  await assert.rejects(resolveCurrentAddress({ latitude: 0, longitude: 0, accuracy: 5 }, new AbortController().signal), /enter your city manually/);
});
test('missing address is surfaced instead of an empty successful lookup', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ city: '', locality: '' }));
  await assert.rejects(resolveCurrentAddress({ latitude: 0, longitude: 0, accuracy: 5 }, new AbortController().signal), /No city or locality/);
});


test('requires fresh high-accuracy browser acquisition without cached positions',async()=>{
 let options;
 environment({getCurrentPosition(success,_failure,value){options=value;success({coords:{latitude:26.9,longitude:75.8,accuracy:15},timestamp:Date.now()});}});
 const point=await getCurrentCoordinates();assert.equal(options.enableHighAccuracy,true);assert.equal(options.maximumAge,0);assert.equal(point.accuracy,15);
});
test('a 300-metre reading is not accepted as a precise nearby position',async()=>{
 environment({getCurrentPosition(success){success({coords:{latitude:26.9,longitude:75.8,accuracy:300},timestamp:Date.now()});}});
 await assert.rejects(getCurrentCoordinates(),/too approximate/);
});
