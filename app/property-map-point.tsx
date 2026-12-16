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
  const input = 'mt-2 w-full rounded-xl border border-[#dce2d6] bg-white px-4 py-3 text-base text-navy placeholder:text-[#a0a89c] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/10';
  return <fieldset className="rounded-xl border border-[#dce5d3] bg-[#f1f5eb] p-4"><legend className="px-1 text-sm font-semibold text-[#405747]">Property map coordinates <span className="text-xs font-normal text-[#7b8870]">(optional)</span></legend><p className="text-xs leading-5 text-[#74836a]">Required to appear in nearby searches. Use the property’s actual position. These coordinates will be public with your listing.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-xs font-medium text-[#5d7252]">Latitude<input type="number" step="any" name="latitude" min={-90} max={90} required={required} value={props.latitude} onChange={e => { request.current++; setBusy(false); props.change(e.target.value, props.longitude); }} placeholder="-90 to 90" className={input}/></label><label className="text-xs font-medium text-[#5d7252]">Longitude<input type="number" step="any" name="longitude" min={-180} max={180} required={required} value={props.longitude} onChange={e => { request.current++; setBusy(false); props.change(props.latitude, e.target.value); }} placeholder="-180 to 180" className={input}/></label></div><button type="button" onClick={() => void detect()} disabled={busy} className="mt-3 rounded-lg border border-[#ccd8c1] bg-white px-4 py-2.5 text-xs font-semibold text-navy hover:bg-[#e8efdf]">{busy ? 'Getting device coordinates…' : 'I am at the property — use this location'}</button>{required && <button type="button" onClick={() => { request.current++; setBusy(false); setError(''); props.change('', ''); }} className="ml-3 mt-2 text-xs text-[#6f8064] underline underline-offset-4">Clear</button>}{error && <p role="status" className="mt-2 text-xs leading-5 text-[#826d41]">{error}</p>}</fieldset>;
}
