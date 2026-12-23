'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Coordinates } from '@/lib/geolocation';
import { currentLocationSession } from '@/lib/location-session';

export function CurrentLocation({ query, setQuery, onDetected, onManual, onLocatingChange }: { query: string; setQuery: (value: string) => void; onDetected: (point: Coordinates) => void; onManual: () => void; onLocatingChange: (busy: boolean) => void }) {
  const location = useSyncExternalStore(currentLocationSession.subscribe, currentLocationSession.getSnapshot, currentLocationSession.getServerSnapshot);
  const [detection, setDetection] = useState(() => ({ enabled: !query.trim(), query }));
  const acceptDetection = detection.enabled && (query === detection.query || query === location.address?.displayLabel);
  const attempted = useRef(false);
  const appliedPoint = useRef<Coordinates | null>(null);
  const appliedAddress = useRef('');
  const callbacks = useRef({ onDetected, setQuery });
  useEffect(() => { callbacks.current = { onDetected, setQuery }; }, [onDetected, setQuery]);
  const phase = acceptDetection && location.phase === 'locating' ? 'locating' : acceptDetection && location.phase === 'resolving' ? 'resolving' : 'idle';
  const busy = phase !== 'idle';
  const error = acceptDetection ? location.error : '';
  useEffect(() => { onLocatingChange(phase === 'locating'); }, [phase, onLocatingChange]);
  useEffect(() => {
    if (!acceptDetection) return;
    if (location.point && appliedPoint.current !== location.point) {
      appliedPoint.current = location.point;
      callbacks.current.onDetected(location.point);
    }
    if (location.address && appliedAddress.current !== location.address.displayLabel) {
      appliedAddress.current = location.address.displayLabel;
      callbacks.current.setQuery(location.address.displayLabel);
    }
  }, [location, acceptDetection]);
  function locate() {
    setDetection({ enabled: true, query }); attempted.current = true; appliedAddress.current = '';
    void currentLocationSession.request(true);
  }
  function edit(value: string) {
    setDetection({ enabled: false, query: value }); onManual(); setQuery(value);
  }
  const currentAddress = acceptDetection && location.address?.displayLabel === query ? location.address : null;
  return <div className="min-w-0">
    <div onClick={event => { if (!(event.target as HTMLElement).closest('input,button,a')) void locate(); }} className={`search-control group flex min-h-[78px] min-w-0 cursor-pointer items-center gap-3 rounded-xl border bg-[#ffffff] px-4 py-3.5 transition-colors focus-within:border-gold focus-within:bg-white hover:border-[#dce7f5] ${currentAddress ? 'border-[#8fb6dc]' : 'border-[#dce7f5]'}`} aria-busy={busy}>
      <button type="button" onClick={() => void locate()} disabled={busy} aria-label="Use my current location" title="Use my current location" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f5f9ff] text-[#0065b3] hover:bg-[#eaf3ff]">
        {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#0075d5]/25 border-t-[#0075d5]"/> : <svg aria-hidden="true" width="20" height="20" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>}
      </button>
      <div className="min-w-0 flex-1"><div className="mb-1.5 flex items-center justify-between gap-2"><button type="button" onClick={() => void locate()} disabled={busy} className="text-left text-[10px] font-bold uppercase tracking-[.13em] text-[#516a83]">Location</button><button type="button" onClick={() => void locate()} disabled={busy} className="whitespace-nowrap text-[10px] font-semibold text-[#0065b3] hover:underline">{busy ? 'Locating…' : 'Detect'}</button></div><input id="property-location" aria-label="Jaipur locality or project" aria-describedby="location-status" value={busy ? '' : query} onChange={e => edit(e.target.value)} onClick={() => { if (!query.trim() && !attempted.current) void locate(); }} placeholder={phase === 'locating' ? 'Getting your location…' : phase === 'resolving' ? 'Finding your city…' : 'City, locality or project'} className="block w-full min-w-0 bg-transparent text-base text-navy placeholder:text-[#516a83] focus:outline-none sm:text-sm"/></div>
    </div>
    {acceptDetection&&location.point&&!busy&&<div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#dce7f5] bg-[#f5f9ff] px-3 py-2 text-[11px] text-[#516a83]"><span>Device location / Accuracy: about {Math.max(1,Math.ceil(location.point.accuracy))} m</span><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(location.point.latitude+','+location.point.longitude)} target="_blank" rel="noopener noreferrer" className="font-medium text-[#0065b3] underline underline-offset-2">Check on map</a></div>}
    {currentAddress?.fullAddress && <div className="mt-2 rounded-lg bg-[#f5f9ff] px-3 py-2.5 text-xs leading-5 text-[#516a83]">
      <p className="font-medium text-navy">Detected address</p>
      <p className="mt-1 break-words">{currentAddress.fullAddress}</p>
      <p className="mt-1 text-[11px] text-[#516a83]">Check the building and address before using it.</p>
      {currentAddress.provider === 'google' && <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[11px] underline underline-offset-2">Google Maps</a>}
    </div>}
    <div id="location-status" aria-live="polite" aria-atomic="true" className={busy || error || currentAddress?.match==='coordinates' || currentAddress?.match==='city' || currentAddress?.match==='approximate' ? 'mt-2 text-xs leading-5' : 'sr-only'}>
      {phase === 'locating' && <p className="text-[#516a83]">Allow location access. Refining your device position for up to 15 seconds…</p>}
      {phase === 'resolving' && <p className="text-[#516a83]">Coordinates found. Looking up your city…</p>}
      {currentAddress?.match==='approximate'&&<p className="text-[#516a83]">Your browser returned an approximate position. Nearby distances may be inaccurate. Enable precise location and press Detect to improve it.</p>}
      {currentAddress?.match==='coordinates'&&<p className="mt-2 text-[11px] leading-5 text-[#516a83]" role="status">Location detected. Nearby search uses your device position; the address name is unavailable.</p>}
    {currentAddress?.match==='city'&&<p className="mt-2 text-[11px] leading-5 text-[#516a83]" role="status">City detected. Nearby results use your device position.</p>}
    {error && <p role="alert" className="text-amber-800">{error}</p>}
    </div>
  </div>;
}
