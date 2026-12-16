export type Coordinates = { latitude: number; longitude: number; accuracy: number; timestamp?: number };
export type LocationAddress = {
  city: string; locality: string; region: string; searchQuery: string; displayLabel: string;
  fullAddress?: string; building?: string; street?: string; postcode?: string;
  match?: string; provider?: string;
};

function isNamedArea(value: unknown): value is string {
  if (typeof value !== 'string' || !/\p{L}/u.test(value.trim())) return false;
  // Civic boundary identifiers are not residential neighbourhood names.
  return !/^(?:(?:municipal\s+)?ward|zone|block|division|district)\s*(?:no\.?|number|#)?\s*[-:]?\s*[\p{N}\s./-]+$/iu.test(value.trim());
}

export function specificLocality(address: Record<string, unknown>): string {
  const info = address.localityInfo;
  if (!info || typeof info !== 'object') return '';
  const hierarchy = info as Record<string, unknown>;
  const entries = [...(Array.isArray(hierarchy.administrative) ? hierarchy.administrative : []), ...(Array.isArray(hierarchy.informative) ? hierarchy.informative : [])];
  return entries.filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .filter(entry => isNamedArea(entry.name) && (
      (typeof entry.adminLevel === 'number' && entry.adminLevel >= 9)
      || (typeof entry.description === 'string' && /\b(neighbou?rhood|suburb|residential area|quarter|village|ward)\b/i.test(entry.description))
    ))
    .sort((a, b) => {
      // A residential place takes priority over an administrative ward, even if
      // that ward is smaller in the provider's boundary hierarchy.
      const residential = (entry: Record<string, unknown>) => typeof entry.description === 'string' && /\b(neighbou?rhood|suburb|residential area|quarter|village)\b/i.test(entry.description) ? 1 : 0;
      return residential(b) - residential(a) || (typeof b.order === 'number' ? b.order : 0) - (typeof a.order === 'number' ? a.order : 0);
    })
    .map(entry => (entry.name as string).trim())[0] || '';
}

export function isFreshLocation(point: Coordinates, now = Date.now()): boolean {
  return typeof point.timestamp === 'number' && Number.isFinite(point.timestamp)
    && point.timestamp <= now + 5000 && now - point.timestamp <= 60000;
}
function deviceReading(position: GeolocationPosition): Coordinates | null {
  const { latitude, longitude, accuracy } = position.coords;
  const timestamp = typeof position.timestamp === 'number' ? position.timestamp : Date.now();
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180
    || !Number.isFinite(accuracy) || accuracy < 0 || !Number.isFinite(timestamp) || Date.now() - timestamp > 30000 || timestamp > Date.now() + 5000) return null;
  return { latitude, longitude, accuracy, timestamp };
}
function preciseEnough(point: Coordinates): boolean { return point.accuracy <= 500; }
const coarseLocationError = () => new Error('Your device location is too approximate for nearby homes. Enable precise location/GPS and try Detect again.');

export function getCurrentCoordinates(): Promise<Coordinates> {
  if (!globalThis.isSecureContext) return Promise.reject(new Error('Open this site on localhost or HTTPS to use your location.'));
  if (!navigator.geolocation) return Promise.reject(new Error('Your browser does not support location access. Enter your city manually.'));
  return new Promise((resolve, reject) => {
    const geolocation = navigator.geolocation;
    const failure = (error: Pick<GeolocationPositionError, 'code'>) => new Error(error.code === 1
        ? 'Location permission is blocked. Allow location access in your browser’s site settings, then try again.'
        : error.code === 3 ? 'Location request timed out. Please try again or enter your city manually.'
        : 'Your device could not determine its location. Check location services or enter your city manually.');
    const options = { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 };
    // Wait briefly for a better GPS/Wi-Fi fix instead of accepting the first coarse reading.
    if (typeof geolocation.watchPosition === 'function') {
      let best: Coordinates | null = null;
      let watch: number | undefined;
      let finished = false;
      const cleanup = () => { finished = true; clearTimeout(timer); if (watch !== undefined) geolocation.clearWatch(watch); };
      const timer = setTimeout(() => {
        cleanup();
        if (best && preciseEnough(best)) resolve(best); else reject(best ? coarseLocationError() : failure({ code: 3 }));
      }, 15000);
      try {
        watch = geolocation.watchPosition(position => {
          if (finished) return;
          const point = deviceReading(position);
          if (!point) return;
          if (!best || point.accuracy < best.accuracy) best = point;
          if (best.accuracy <= 50) { const result = best; cleanup(); resolve(result); }
        }, error => {
          if (finished) return;
          cleanup();
          if (best && error.code !== 1 && preciseEnough(best)) resolve(best); else reject(best && error.code !== 1 ? coarseLocationError() : failure(error));
        }, options);
        if (finished) geolocation.clearWatch(watch);
      } catch { cleanup(); reject(failure({ code: 2 })); }
    } else {
      geolocation.getCurrentPosition(
        position => { const point = deviceReading(position); if (point && preciseEnough(point)) resolve(point); else reject(coarseLocationError()); },
        error => reject(failure(error)), options,
      );
    }
  });
}

// The free endpoint must be called from the same device that acquired the current
// coordinates with permission. Never call it on the server or with stored coordinates.
export async function resolveCurrentAddress(coordinates: Coordinates, signal: AbortSignal): Promise<LocationAddress> {
  // The server prefers full-address geocoding when configured, then the local
  // Jaipur gazetteer. Proximity records are always qualified as "Near".
  try {
    const response = await fetch('/api/location', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latitude: coordinates.latitude, longitude: coordinates.longitude }),
      signal, cache: 'no-store',
    });
    if (response.ok) {
      const result: unknown = await response.json();
      if (result && typeof result === 'object') {
        const detail = result as Record<string, unknown>;
        const text = (key: string) => typeof detail[key] === 'string' ? detail[key].trim() : '';
        const area = text('area');
        const fullAddress = text('fullAddress');
        if (isNamedArea(area) || fullAddress) {
          const building = text('building');
          const parts = [...new Set([building, area].filter(Boolean))];
          return {
            city: text('city'), locality: text('locality') || area, region: text('region'), searchQuery: area,
            displayLabel: detail.match === 'nearest-place' ? `Near ${area}` : parts.join(', ') || fullAddress,
            fullAddress, building, street: text('street'), postcode: text('postcode'), match: text('match'), provider: text('provider'),
          };
        }
      }
    }
  } catch { if (signal.aborted) throw new DOMException('Address lookup cancelled.', 'AbortError'); }
  const params = new URLSearchParams({ latitude: String(coordinates.latitude), longitude: String(coordinates.longitude), localityLanguage: 'en' });
  const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`, {
    signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
  });
  if (!response.ok) throw new Error('Address lookup is unavailable. Your coordinates were found; please enter your city manually.');
  const data: unknown = await response.json();
  if (!data || typeof data !== 'object') throw new Error('No address was found for your location. Enter your city manually.');
  const address = data as Record<string, unknown>;
  const text = (key: string) => typeof address[key] === 'string' ? address[key].trim() : '';
  const city = text('city');
  const detailedArea = specificLocality(address);
  const locality = detailedArea || (isNamedArea(text('locality')) ? text('locality') : '');
  const aliases: Record<string, string> = { gurgaon: 'Gurugram', bangalore: 'Bengaluru', bombay: 'Mumbai', delhi: 'New Delhi' };
  const place = locality || city;
  if (!place) throw new Error('No city or locality was found. Enter your city manually.');
  // A city/subdistrict is not a neighbourhood. Do not present it as an exact area
  // when the provider has no finer boundary data for the current coordinates.
  const distinctLocality = locality && locality.toLowerCase() !== city.toLowerCase() ? locality : '';
  const displayLabel = detailedArea || distinctLocality || 'Current location';
  if (displayLabel === 'Current location') throw new Error('Your position was found, but no named locality is mapped nearby. Enter your locality manually.');
  return { city, locality, region: text('principalSubdivision'), searchQuery: aliases[place.toLowerCase()] || place, displayLabel };
}
