'use client';
import { useEffect, useRef, useState } from 'react';
import { getCurrentCoordinates, resolveCurrentAddress, type Coordinates, type LocationAddress } from '@/lib/geolocation';

export function CurrentLocation({ query, setQuery, onDetected, onManual, onLocatingChange }: { query: string; setQuery: (value: string) => void; onDetected: (point: Coordinates) => void; onManual: () => void; onLocatingChange: (busy: boolean) => void }) {
  const [phase, setPhase] = useState<'idle' | 'locating' | 'resolving'>('idle');
  const [error, setError] = useState('');
  const [address, setAddress] = useState<LocationAddress | null>(null);
  const request = useRef(0);
  const active = useRef(false);
  const attempted = useRef(false);
  const abort = useRef<AbortController | null>(null);
  const busy = phase !== 'idle';
  useEffect(() => { onLocatingChange(phase === 'locating'); }, [phase, onLocatingChange]);
  useEffect(() => () => { request.current++; abort.current?.abort(); }, []);
  // A city chip or other external search must take priority over an older lookup.
  useEffect(() => { if (active.current) { request.current++; abort.current?.abort(); active.current = false; setPhase('idle'); } }, [query]);

  async function locate() {
    if (active.current) return;
    active.current = true; attempted.current = true;
    const id = ++request.current;
    abort.current?.abort();
    setPhase('locating'); setError(''); setAddress(null);
    try {
      const position = await getCurrentCoordinates();
      if (id !== request.current) return;
      onDetected(position); setPhase('resolving');
      const controller = new AbortController(); abort.current = controller;
      const timeout = setTimeout(() => controller.abort(), 12000);
      let result: LocationAddress;
      try { result = await resolveCurrentAddress(position, controller.signal); } finally { clearTimeout(timeout); }
      if (id !== request.current) return;
      active.current = false;
      setAddress(result); setQuery(result.displayLabel);
    } catch (error) {
      if (id !== request.current) return;
      active.current = false; setQuery('');
      setError(error instanceof DOMException && error.name === 'AbortError'
        ? 'Address lookup timed out. Please retry or enter your city manually.'
        : error instanceof Error ? error.message : 'Location lookup failed. Enter your city manually.');
    } finally { if (id === request.current) { active.current = false; setPhase('idle'); } }
  }
  function edit(value: string) {
    request.current++; abort.current?.abort(); active.current = false;
    setPhase('idle'); setError('');  setAddress(null); onManual(); setQuery(value);
  }
  const currentAddress = address?.displayLabel === query ? address : null;
  return <div className="min-w-0">
    <div onClick={event => { if (!(event.target as HTMLElement).closest('input,button,a')) void locate(); }} className={`search-control group flex min-h-[78px] min-w-0 cursor-pointer items-center gap-3 rounded-xl border bg-[#fbfcf8] px-4 py-3.5 transition-colors focus-within:border-gold focus-within:bg-white hover:border-[#b8c3b2] ${currentAddress ? 'border-[#92ab84]' : 'border-[#e0e5da]'}`} aria-busy={busy}>
      <button type="button" onClick={() => void locate()} disabled={busy} aria-label="Use my current location" title="Use my current location" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#efeee2] text-[#99753d] hover:bg-[#e7e3d0]">
        {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#99753d]/25 border-t-[#99753d]"/> : <svg aria-hidden="true" width="20" height="20" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>}
      </button>
      <div className="min-w-0 flex-1"><div className="mb-1.5 flex items-center justify-between gap-2"><button type="button" onClick={() => void locate()} disabled={busy} className="text-left text-[10px] font-bold uppercase tracking-[.13em] text-[#4d6353]">Location</button><button type="button" onClick={() => void locate()} disabled={busy} className="whitespace-nowrap text-[10px] font-semibold text-[#9c7844] hover:underline">{busy ? 'Locating…' : 'Detect'}</button></div><input id="property-location" aria-label="Jaipur locality or project" aria-describedby="location-status" value={busy ? '' : query} onChange={e => edit(e.target.value)} onClick={() => { if (!query.trim() && !attempted.current) void locate(); }} placeholder={phase === 'locating' ? 'Getting your location…' : phase === 'resolving' ? 'Finding your city…' : 'City, locality or project'} className="block w-full min-w-0 bg-transparent text-base text-navy placeholder:text-[#859082] focus:outline-none sm:text-sm"/></div>
    </div>
    {currentAddress?.fullAddress && <div className="mt-2 rounded-lg bg-[#f0f4eb] px-3 py-2.5 text-xs leading-5 text-[#5f7555]">
      <p className="font-medium text-navy">Detected address</p>
      <p className="mt-1 break-words">{currentAddress.fullAddress}</p>
      <p className="mt-1 text-[11px] text-[#7c8974]">Check the building and address before using it.</p>
      {currentAddress.provider === 'google' && <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[11px] underline underline-offset-2">Google Maps</a>}
    </div>}
    <div id="location-status" aria-live="polite" aria-atomic="true" className={busy || error ? 'mt-2 text-xs leading-5' : 'sr-only'}>
      {phase === 'locating' && <p className="text-[#647b5b]">Allow location access. Refining your device position for up to 15 seconds…</p>}
      {phase === 'resolving' && <p className="text-[#647b5b]">Coordinates found. Looking up your city…</p>}
      {error && <p role="alert" className="text-amber-800">{error}</p>}
    </div>
  </div>;
}
