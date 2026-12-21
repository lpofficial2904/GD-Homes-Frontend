'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { currentLocationSession, startAutomaticLocation } from '@/lib/location-session';
import { PropertyIcon } from './property-icon';

export function AutomaticLocation() {
  const location = useSyncExternalStore(currentLocationSession.subscribe, currentLocationSession.getSnapshot, currentLocationSession.getServerSnapshot);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => startAutomaticLocation(currentLocationSession, navigator.permissions), []);
  useEffect(() => {
    if (location.phase !== 'ready') return;
    const timer = setTimeout(() => setDismissed(true), 6000);
    return () => clearTimeout(timer);
  }, [location.phase]);
  if (dismissed || location.phase === 'idle') return null;
  const busy = location.phase === 'locating' || location.phase === 'resolving';
  return <aside className={`automatic-location-status${location.phase === 'error' ? ' has-error' : ''}`} aria-label="Current location status">
    <span className={busy ? 'location-indicator is-locating' : 'location-indicator'} aria-hidden="true"><PropertyIcon name="pin"/></span>
    <div role="status" aria-live="polite"><strong>{busy ? 'Finding your current location' : location.point ? location.address?.displayLabel || 'Current location detected' : 'Choose your location'}</strong><p>{location.phase === 'locating' ? 'Allow location access in your browser to see properties near you.' : location.phase === 'resolving' ? 'Finding your locality…' : location.phase === 'error' ? location.point ? 'Your position is ready for nearby properties. The address could not be loaded.' : location.error : 'Nearby property searches now use your current location.'}</p></div>
    {location.phase === 'error' && <button className="automatic-location-retry" onClick={() => void currentLocationSession.request(true)}>Use my location</button>}
    <button className="automatic-location-dismiss" onClick={() => setDismissed(true)} aria-label="Dismiss location status">×</button>
  </aside>;
}
