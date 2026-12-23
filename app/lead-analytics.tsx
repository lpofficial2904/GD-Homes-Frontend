'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import Link from 'next/link';
import { recordLead } from '@/lib/lead-events';
import { captureAttribution } from '@/lib/lead-attribution';
const key = 'gd-homes-analytics-consent';
const id = process.env.NEXT_PUBLIC_GA_ID || '';
const configured = /^G-[A-Z0-9]+$/.test(id);
function preference() { try { return localStorage.getItem(key) || 'unset'; } catch { return 'unset'; } }
function subscribe(callback: () => void) { window.addEventListener('storage', callback); window.addEventListener('gd-analytics-preference', callback); return () => { window.removeEventListener('storage', callback); window.removeEventListener('gd-analytics-preference', callback); }; }
function choose(value: 'granted' | 'denied') {
  try { localStorage.setItem(key, value); } catch {}
  if (value === 'denied') window.gtag?.('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.dispatchEvent(new Event('gd-analytics-preference'));
}
export function AnalyticsPreferences() { return <div className="seo-contact-actions"><button onClick={() => choose('granted')}>Allow analytics</button><button onClick={() => choose('denied')}>Disable analytics</button></div>; }
export function LeadAnalytics() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribe, preference, () => 'unset');
  useEffect(() => { captureAttribution(); }, [pathname,consent]);
  useEffect(() => {
    const clicked = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') as HTMLAnchorElement | null : null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      const context = { propertyId: document.querySelector<HTMLElement>('[data-property-id]')?.dataset.propertyId };
      if (href.startsWith('tel:')) recordLead('contact_call', context);
      else if (href.startsWith('mailto:')) recordLead('contact_email', context);
      else if (/^https:\/\/(?:wa\.me|api\.whatsapp\.com)\//.test(href)) recordLead('contact_whatsapp', context);
      else if (href.includes('google.com/maps/search')) recordLead('office_directions', context);
    };
    document.addEventListener('click', clicked); return () => document.removeEventListener('click', clicked);
  }, []);
  useEffect(() => { if (configured && consent === 'granted') window.gtag?.('event', 'page_view', { page_location: window.location.origin + pathname, page_path: pathname }); }, [consent, pathname]);
  if (!configured) return null;
  return <>{consent === 'granted' && <Script id="gd-homes-ga4" src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" onReady={() => {
    window.dataLayer ??= []; window.gtag = (...args: unknown[]) => { window.dataLayer!.push(args); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date()); window.gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    window.gtag('event', 'page_view', { page_location: window.location.origin + window.location.pathname, page_path: window.location.pathname });
  }}/>} {consent === 'unset' && <aside className="analytics-choice" aria-label="Analytics preference"><p>Allow optional analytics to help us improve property searches and enquiries? <Link href="/privacy-policy">Privacy details</Link></p><div><button onClick={() => choose('denied')}>Not now</button><button onClick={() => choose('granted')}>Allow analytics</button></div></aside>}</>;
}
