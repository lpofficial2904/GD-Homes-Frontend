'use client';
import { useContext, useSyncExternalStore } from 'react';
import { BusinessContext } from '@/app/business-provider';
import { business } from './business';
import { publicSiteSettings, validateSiteSettings } from '@shared/site-settings-public';

let value = business;
let loaded = false;
let stop: (() => void) | undefined;
const listeners = new Set<() => void>();
function start() {
  const controller = new AbortController();
  let pending = false;
  const refresh = async () => {
    if (pending || document.hidden) return;
    pending = true;
    try {
      const response = await fetch('/api/site-settings', { cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]) });
      if (!response.ok) return;
      const next = validateSiteSettings(publicSiteSettings(await response.json()));
      if (!controller.signal.aborted && JSON.stringify(next) !== JSON.stringify(value)) {
        loaded = true; value = next; listeners.forEach(listener => listener());
      }
    } catch { /* Keep the last good settings during an outage. */ }
    finally { pending = false; }
  };
  void refresh();
  const timer = setInterval(() => void refresh(), 5000);
  const focus = () => void refresh();
  window.addEventListener('focus', focus);
  window.addEventListener('gd-settings-updated', focus);
  document.addEventListener('visibilitychange', focus);
  return () => { controller.abort(); clearInterval(timer); window.removeEventListener('focus', focus); window.removeEventListener('gd-settings-updated', focus); document.removeEventListener('visibilitychange', focus); };
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (!stop) stop = start();
  return () => { listeners.delete(listener); if (!listeners.size) { stop?.(); stop = undefined; } };
};
export function usePublicBusiness() {
  const initial = useContext(BusinessContext);
  return useSyncExternalStore(subscribe, () => loaded ? value : initial, () => initial);
}
