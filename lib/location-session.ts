import { getCurrentCoordinates, resolveCurrentAddress, type Coordinates, type LocationAddress } from './geolocation.ts';

export type LocationSnapshot = { phase: 'idle' | 'locating' | 'resolving' | 'ready' | 'error'; point: Coordinates | null; address: LocationAddress | null; error: string };
const initial: LocationSnapshot = { phase: 'idle', point: null, address: null, error: '' };
export function createLocationSession(dependencies = { getCurrentCoordinates, resolveCurrentAddress }) {
  let snapshot = initial;
  let pending: Promise<LocationSnapshot> | null = null;
  const listeners = new Set<() => void>();
  const update = (value: LocationSnapshot) => { snapshot = value; listeners.forEach(listener => listener()); };
  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => initial,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    request(force = false): Promise<LocationSnapshot> {
      if (pending) return pending;
      // One automatic request per document. Navigation does not repeat permission prompts.
      if (!force && snapshot.phase !== 'idle') return Promise.resolve(snapshot);
      update({ ...initial, phase: 'locating' });
      pending = Promise.resolve().then(async () => {
        let point: Coordinates | null = null;
        try {
          point = await dependencies.getCurrentCoordinates();
          update({ phase: 'resolving', point, address: null, error: '' });
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 12000);
          let address: LocationAddress;
          try { address = await dependencies.resolveCurrentAddress(point, controller.signal); }
          finally { clearTimeout(timeout); }
          update({ phase: 'ready', point, address, error: '' });
        } catch (error) {
          update({ phase: 'error', point, address: null, error: error instanceof DOMException && error.name === 'AbortError' ? 'Location address lookup timed out. Enter your locality manually or retry.' : error instanceof Error ? error.message : 'Unable to detect your location. Enter your locality manually.' });
        } finally { pending = null; }
        return snapshot;
      });
      return pending;
    },
  };
}
// Coordinates stay in this tab's memory; they are not saved to browser storage.
export const currentLocationSession = createLocationSession();
