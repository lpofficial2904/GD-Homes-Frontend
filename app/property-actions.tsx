'use client';
import { recordLead } from '@/lib/lead-events';
import { enquiryAttribution } from '@/lib/lead-attribution';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
const ListingStudio=dynamic(()=>import('./listing-studio').then(module=>module.ListingStudio),{loading:()=> <p role="status" className="sr-only">Opening property editor...</p>});
import { PropertyIcon } from './property-icon';
import { EnquiryConfirmation, type EnquiryDelivery } from './enquiry-confirmation';
import { areaPages } from '@/lib/seo';
import { defaultPropertyEnquiryMessage } from '@shared/property-enquiry-message';

export function ListPropertyButton({ purpose, propertyType, label, mobileNavigation = false }: { purpose?: 'Buy' | 'Rent'; propertyType?: string; label?: string; mobileNavigation?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  async function publish(draft: Record<string, string>) {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/properties', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      recordLead('listing_submitted', { propertyId: data.id, purpose: draft.purpose }); setOpen(false); setSuccess(true); window.dispatchEvent(new Event('gd-catalogue-updated')); router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Please retry.'); } finally { setBusy(false); }
  }
  return <><button type="button" aria-label={mobileNavigation ? 'List property' : undefined} onClick={() => { setError(''); setOpen(true); }} className={mobileNavigation ? 'mobile-bottom-list' : 'mt-6 rounded-xl bg-brand px-7 py-4 text-sm font-semibold text-white hover:bg-[#102b3d]'}>{mobileNavigation ? <><span aria-hidden="true">+</span><small>List property</small></> : label || 'List your Jaipur property'}</button>{success && <p role="status" className={mobileNavigation ? 'sr-only' : 'mt-3 text-sm text-[#516a83]'}>Your property is published.</p>}{open && <ListingStudio busy={busy} error={error} close={() => { if (!busy) setOpen(false); }} publish={publish} initialPurpose={purpose} initialType={propertyType}/>}</>;
}
export function PropertyEnquiry({ id, title, price, purpose, priceLabel, priceSuffix, totalPrice, formId = 'property-enquiry-form', onSuccess }: { id?: string; title?: string; price?: string; purpose?: string; priceLabel?: string; priceSuffix?: string; totalPrice?: string; formId?: string; onSuccess?: (delivery: EnquiryDelivery) => void }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [sent, setSent] = useState(false);
  const [location, setLocation] = useState('');
  const [requestKind,setRequestKind]=useState('details');
  const [delivery, setDelivery] = useState<EnquiryDelivery>({});
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const body = { ...Object.fromEntries(new FormData(event.currentTarget)), attribution:enquiryAttribution(), ...(id ? { propertyId: id, enquiryType: 'property' } : { enquiryType: 'general' }) };
    try {
      const response = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      const result: EnquiryDelivery = { enquiryReference: data.enquiryReference, whatsappUrl: data.whatsappUrl, dealerName: data.dealerName, emailStatus: data.emailStatus };
      recordLead('generate_lead', { propertyId: id, purpose: typeof (body as Record<string, unknown>).purpose === 'string' ? String((body as Record<string, unknown>).purpose) : purpose });
      if(requestKind==='callback'||requestKind==='site_visit')recordLead(requestKind==='callback'?'callback_requested':'site_visit_requested',{propertyId:id});
      setDelivery(result);
      if (onSuccess) onSuccess(result); else setSent(true);
    }
    catch (error) { setError(error instanceof Error ? error.message : 'Please retry.'); } finally { setBusy(false); }
  }
  if (sent) return <><div className="enquiry-card enquiry-success"><span className="enquiry-success-icon"><PropertyIcon name="check"/></span><h2 className="editorial">Enquiry received.</h2><p>Thank you. Your enquiry has been saved successfully.</p></div><EnquiryConfirmation title={title} {...delivery}/></>;
  return <form id={formId} tabIndex={-1} onSubmit={submit} className="enquiry-card">
    <div hidden aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <div className="enquiry-card-header"><p className="eyebrow">Your next move</p><h2 className="editorial">{id ? 'Let’s talk about this property.' : 'Let’s find your next address.'}</h2><p>Interested? Leave your details to register an enquiry.</p></div>
    <div className="enquiry-card-body">
      {price && <div className="enquiry-price"><div><span>{priceLabel ?? (purpose === 'Rent' ? 'Monthly rent' : 'Total price')}</span><strong>{price}{(priceSuffix ?? (purpose === 'Rent' ? '/ month' : '')) && <small> {priceSuffix ?? '/ month'}</small>}</strong>{totalPrice && <p className="enquiry-total-price">{totalPrice}</p>}</div><span className="enquiry-type">{purpose === 'Rent' ? 'For rent' : 'For sale'}</span></div>}
      <label className="enquiry-label">How can we help?<select name="requestKind" value={requestKind} onChange={event=>setRequestKind(event.target.value)} className="field"><option value="details">Send property details</option><option value="callback">Request a callback</option><option value="site_visit">Request a site visit</option></select></label>{requestKind==='site_visit'&&<label className="enquiry-label">Preferred visit date <span>(optional)</span><input type="date" name="preferredDate" className="field"/><small>This is a request. GD Homes will confirm availability and timing with you.</small></label>}
      <label className="enquiry-label">Full name<input name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder="Your full name" className="field"/></label>
      <div className="enquiry-contact-grid"><label className="enquiry-label">Email address<input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@example.com" className="field"/></label><label className="enquiry-label">Phone number<input name="phone" type="tel" required minLength={7} maxLength={20} autoComplete="tel" placeholder="Your phone number" className="field"/></label></div>
      {!id && <><div className="enquiry-preference-grid"><label className="enquiry-label">I am looking to<select name="purpose" required defaultValue={purpose ?? ''} className="field"><option value="" disabled>Select Buy / Sell / Rent</option><option value="Buy">Buy a property</option><option value="Sell">Sell my property</option><option value="Rent">Rent a property</option></select></label><label className="enquiry-label">Preferred location<select name={location === 'other' ? undefined : 'location'} required value={location} onChange={event => setLocation(event.target.value)} className="field"><option value="" disabled>Select Jaipur locality</option>{Object.values(areaPages).map(area => <option value={area.name} key={area.name}>{area.name}</option>)}<option value="other">Other area in Jaipur</option></select></label></div>{location === 'other' && <label className="enquiry-label">Locality in Jaipur<input name="location" required minLength={2} maxLength={100} placeholder="Enter your preferred Jaipur locality" className="field"/></label>}</>}
      {id && title && <p className="enquiry-target-property"><PropertyIcon name="home"/><span>Enquiry for <strong>{title}</strong></span></p>}
      <label className="enquiry-label">{id ? 'Message to the listing contact' : 'Your message'} <span>(optional)</span><textarea name="message" rows={3} maxLength={2000} placeholder={id ? 'Ask about this property’s latest price, availability or a site visit.' : 'What would you like to know?'} defaultValue={title ? defaultPropertyEnquiryMessage(title) : ''} className="field"/></label>
      {error && <p role="alert" className="enquiry-error">{error}</p>}
      <button disabled={busy} className="enquiry-submit">{busy ? 'Saving enquiry...' : id ? 'Request price & details' : 'Send enquiry'}<PropertyIcon name="arrow"/></button>
      {id && <p className="enquiry-whatsapp-note">Your enquiry includes this property’s details. WhatsApp opens for the listing contact when available; tap Send there to deliver the message.</p>}
      <p className="enquiry-privacy"><PropertyIcon name="lock"/>Your contact details are saved privately with your enquiry.</p>
    </div>
  </form>;
}
