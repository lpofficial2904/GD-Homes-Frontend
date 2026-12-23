'use client';
import { useEffect, useRef, useState } from 'react';
import { getCurrentCoordinates } from '@/lib/geolocation';

type Props = { latitude: string; longitude: string; change: (latitude: string, longitude: string) => void };
export function PropertyMapPoint(props: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(0);
  useEffect(() => () => { request.current++; }, []);
  async function detect() {
    const id = ++request.current; setBusy(true); setError('');
    try {
      const point = await getCurrentCoordinates();
      if (id !== request.current) return;
      props.change(String(point.latitude), String(point.longitude));
      setError(`Device accuracy ±${Math.round(point.accuracy)} m. Check that this point represents the property.`);
    } catch (error) { if (id === request.current) setError(error instanceof Error ? error.message : 'Enter the property coordinates manually.'); }
    finally { if (id === request.current) setBusy(false); }
  }
  const required = Boolean(props.latitude || props.longitude);
  const input = 'mt-2 w-full rounded-xl border border-[#dce7f5] bg-white px-4 py-3 text-base text-navy placeholder:text-[#516a83] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/10';
  return <fieldset className="rounded-xl border border-[#dce7f5] bg-[#f5f9ff] p-4"><legend className="px-1 text-sm font-semibold text-[#102b3d]">Property map coordinates <span className="text-xs font-normal text-[#516a83]">(optional)</span></legend><p className="text-xs leading-5 text-[#516a83]">Required to appear in nearby searches. Use the property’s actual position. These coordinates will be public with your listing.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-xs font-medium text-[#516a83]">Latitude<input type="number" step="any" name="latitude" min={-90} max={90} required={required} value={props.latitude} onChange={e => { request.current++; setBusy(false); props.change(e.target.value, props.longitude); }} placeholder="-90 to 90" className={input}/></label><label className="text-xs font-medium text-[#516a83]">Longitude<input type="number" step="any" name="longitude" min={-180} max={180} required={required} value={props.longitude} onChange={e => { request.current++; setBusy(false); props.change(props.latitude, e.target.value); }} placeholder="-180 to 180" className={input}/></label></div><button type="button" onClick={() => void detect()} disabled={busy} className="mt-3 rounded-lg border border-[#dce7f5] bg-white px-4 py-2.5 text-xs font-semibold text-navy hover:bg-[#eaf3ff]">{busy ? 'Getting device coordinates…' : 'I am at the property — use this location'}</button>{required && <button type="button" onClick={() => { request.current++; setBusy(false); setError(''); props.change('', ''); }} className="ml-3 mt-2 text-xs text-[#516a83] underline underline-offset-4">Clear</button>}{error && <p role="status" className="mt-2 text-xs leading-5 text-[#0065b3]">{error}</p>}</fieldset>;
}
