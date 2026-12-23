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
          if(point.accuracy>100){
            const area=(address.locality||address.city||address.displayLabel).replace(/^Near\s+/i,'').trim();
            const named=area&&!/^(?:approximate )?current location$/i.test(area);
            address={...address,displayLabel:named?'Near '+area:'Approximate current location',fullAddress:'',building:'',street:'',match:'approximate'};
          }
          update({ phase: 'ready', point, address, error: '' });
        } catch (error) {
          if(point){
            update({phase:'ready',point,address:{city:'',locality:'',region:'',searchQuery:'',displayLabel:point.accuracy>100?'Approximate current location':'Current location',match:point.accuracy>100?'approximate':'coordinates',provider:'device'},error:''});
          }else update({ phase: 'error', point, address: null, error: error instanceof DOMException && error.name === 'AbortError' ? 'Location address lookup timed out. Enter your locality manually or retry.' : error instanceof Error ? error.message : 'Unable to detect your location. Enter your locality manually.' });
        } finally { pending = null; }
        return snapshot;
      });
      return pending;
    },
  };
}
// Coordinates stay in this tab's memory; they are not saved to browser storage.
export const currentLocationSession = createLocationSession();

// Request on entry, and recover automatically when access is allowed in site settings.
// Browsers without the Permissions API still use the native geolocation prompt.
export function startAutomaticLocation(session = currentLocationSession, permissions?: Pick<Permissions, 'query'>) {
  let disposed = false;
  let status: PermissionStatus | undefined;
  const changed = () => {
    if (!disposed && status?.state === 'granted') void session.request(true);
  };
  void session.request();
  if (permissions) {
    void permissions.query({ name: 'geolocation' }).then(result => {
      if (disposed) return;
      status = result;
      status.addEventListener('change', changed);
      // Permission may have changed while the initial request was completing.
      if (status.state === 'granted' && session.getSnapshot().phase === 'error') changed();
    }).catch(() => { /* Native location access works independently of this API. */ });
  }
  return () => {
    disposed = true;
    status?.removeEventListener('change', changed);
  };
}
