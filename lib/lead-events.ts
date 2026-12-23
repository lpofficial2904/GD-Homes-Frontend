export const leadEvents = ['callback_requested', 'site_visit_requested', 'generate_lead', 'listing_submitted', 'contact_call', 'contact_whatsapp', 'contact_email', 'office_directions'] as const;
export type LeadEventName = typeof leadEvents[number];
export function leadEventPayload(name: LeadEventName, context: { propertyId?: string; purpose?: string; pagePath?: string } = {}) {
  return { event: name, ...(context.propertyId && /^[a-zA-Z0-9-]{1,120}$/.test(context.propertyId) ? { property_id: context.propertyId } : {}), ...(['Buy', 'Sell', 'Rent'].includes(context.purpose || '') ? { property_purpose: context.purpose } : {}), ...(context.pagePath && context.pagePath.startsWith('/') ? { page_path: context.pagePath.split(/[?#]/)[0] } : {}) };
}
declare global { interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; } }
export function recordLead(name: LeadEventName, context: { propertyId?: string; purpose?: string } = {}) {
  if (typeof window === 'undefined') return;
  const payload = leadEventPayload(name, { ...context, pagePath: window.location.pathname });
  window.dataLayer ??= []; window.dataLayer.push(payload);
  try { if (localStorage.getItem('gd-homes-analytics-consent') === 'granted') { const { event, ...parameters } = payload; window.gtag?.('event', event, parameters); } } catch {}
}
