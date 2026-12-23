'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createWebsiteSync } from '@/lib/website-sync';

export function LiveCatalogue() {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    let stopped = false;
    let checking = false;
    const controller = new AbortController();
    const sync = createWebsiteSync(() => {
      window.dispatchEvent(new Event('gd-catalogue-updated'));
      router.refresh();
    }, () => window.dispatchEvent(new Event('gd-settings-updated')), () => !document.hidden && !document.querySelector('dialog[open], .studio-overlay') && !document.activeElement?.matches('input,textarea,select,[contenteditable="true"]'));
    async function check() {
      if (stopped || checking || document.hidden) return;
      checking = true;
      try {
        const response = await fetch('/api/catalogue-revision', { cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]) });
        if (response.ok && !stopped) { const data = await response.json(); sync.observe('catalogue',data.revision); sync.observe('settings',data.settingsRevision); sync.flush(); }
      } catch { /* Keep the last good catalogue during a temporary network failure. */ }
      finally { checking = false; }
    }
    let events: EventSource | undefined;
    if (typeof EventSource !== 'undefined') {
      events = new EventSource('/api/catalogue-events');
      events.addEventListener('settings', event => {
        if(stopped)return;
        try {sync.observe('settings',JSON.parse((event as MessageEvent).data).revision);sync.flush();}
        catch { /* Polling recovers missed or malformed configuration events. */ }
      });
      events.addEventListener('catalogue', event => {
        if (stopped) return;
        try { sync.observe('catalogue',JSON.parse((event as MessageEvent).data).revision); sync.flush(); } catch { /* Ignore malformed event data. */ }
      });
    }
    void check();
    const poll = setInterval(() => void check(), 5000);
    const deferred = setInterval(() => sync.flush(), 500);
    const focus = () => { void check(); sync.flush(); };
    window.addEventListener('focus', focus);
    document.addEventListener('visibilitychange', focus);
    return () => { stopped = true; controller.abort(); events?.close(); clearInterval(poll); clearInterval(deferred); window.removeEventListener('focus', focus); document.removeEventListener('visibilitychange', focus); };
  }, [router, pathname]);
  return null;
}
