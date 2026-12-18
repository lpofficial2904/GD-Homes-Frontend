import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLocationSession } from '../lib/location-session.ts';
const point = { latitude: 26.855, longitude: 75.764, accuracy: 20, timestamp: Date.now() };
const address = { city: 'Jaipur', locality: 'Mansarovar', region: 'Rajasthan', searchQuery: 'Mansarovar', displayLabel: 'Mansarovar' };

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
  const result = await session.request(); assert.equal(result.phase, 'error'); assert.equal(result.point, point); assert.equal(result.address, null); assert.match(result.error, /unavailable/);
});
