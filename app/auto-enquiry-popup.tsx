'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { BrandLogo } from './brand-logo';
import { PropertyEnquiry } from './property-actions';
import { EnquiryConfirmation, type EnquiryDelivery } from './enquiry-confirmation';
import { PropertyImage } from './property-image';
import { PropertyIcon } from './property-icon';
import { scheduleEnquiryPopup } from '@/lib/enquiry-popup-timer';
import { currentLocationSession } from '@/lib/location-session';

type EnquiryProperty = { id: string; title: string; locality: string; image: string; price: string; suffix: string; purpose: string };

function TimedEnquiry({ property, initialPurpose }: { property?: EnquiryProperty; initialPurpose?: 'Buy' | 'Sell' | 'Rent' }) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [delivery, setDelivery] = useState<EnquiryDelivery>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const finish = useCallback(() => { setSubmitted(false); setOpen(false); }, []);

  useEffect(() => {
    return scheduleEnquiryPopup(() => {
      const typing = document.activeElement?.matches('input, textarea, select, [contenteditable="true"]');
      // Do not stack an automatic enquiry on navigation, listing or success dialogs.
      const locationPhase = currentLocationSession.getSnapshot().phase;
      return locationPhase !== 'locating' && locationPhase !== 'resolving' && !document.hidden && !document.querySelector('dialog[open]') && !typing;
    }, () => setOpen(true));
  }, []);

  useEffect(() => {
    if (!open || submitted) return;
    const modal = dialog.current;
    const previousOverflow = document.body.style.overflow;
    modal?.showModal();
    document.body.style.overflow = 'hidden';
    return () => { modal?.close(); document.body.style.overflow = previousOverflow; };
  }, [open, submitted]);

  if (submitted) return <EnquiryConfirmation title={property?.title} onComplete={finish} {...delivery}/>;
  if (!open) return null;
  const dismiss = () => setOpen(false);
  return <dialog ref={dialog} className="timed-enquiry-dialog" aria-labelledby="timed-enquiry-title" aria-describedby="timed-enquiry-description" onCancel={event => { event.preventDefault(); dismiss(); }} onClick={event => { if (event.target === event.currentTarget) { const box = event.currentTarget.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dismiss(); } }}>
    <motion.div className="timed-enquiry-layout" initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, ease: 'easeOut' }}>
      <button type="button" className="timed-enquiry-close" onClick={dismiss} aria-label="Close enquiry form"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
      <div className="timed-enquiry-intro"><div className="timed-enquiry-logo"><BrandLogo/></div><p className="timed-enquiry-eyebrow">YOUR NEXT MOVE · GD HOMES</p><h2 id="timed-enquiry-title" className="editorial">{property ? <>A closer look.<br/><em>A little more clarity.</em></> : <>Your next address.<br/><em>Let’s find it together.</em></>}</h2><p id="timed-enquiry-description">{property ? 'Interested in this property? Share your details and what you would like to know.' : 'Buying, selling or renting in Jaipur? Tell us what you have in mind.'}</p>
        {property ? <div className="timed-enquiry-property"><PropertyImage src={property.image} alt={property.title} width={90} height={80} sizes="75px" className={property.image.endsWith('.svg') ? 'is-graphic' : ''}/><div><h3>{property.title}</h3><p>{property.locality}, Jaipur</p><strong>{property.price}<small> {property.suffix}</small></strong></div></div> : <div className="timed-enquiry-services"><span>Buy</span><span>Sell</span><span>Rent</span><span>Land &amp; Plots</span></div>}
        <span className="timed-enquiry-reassurance"><PropertyIcon name="lock"/>Your details stay private with your enquiry.</span>
      </div>
      <div className="timed-enquiry-form"><p className="timed-enquiry-eyebrow">LET’S START A CONVERSATION</p><h3 className="editorial">{property ? 'Enquire about this property' : 'How can we help you?'}</h3><PropertyEnquiry id={property?.id} title={property?.title} purpose={initialPurpose} formId="popup-enquiry-form" onSuccess={result => { setDelivery(result); setSubmitted(true); }}/></div>
    </motion.div>
  </dialog>;
}

export function GeneralEnquiryPopup() {
  const pathname = usePathname();
  // Detail pages own a separate, property-specific timer and enquiry target.
  if (/^\/properties\//.test(pathname)||/^\/jaipur\/[^/]+\/[^/]+\/[^/]+$/.test(pathname)) return null;
  const initialPurpose = pathname === '/buy-property-in-jaipur' ? 'Buy' : pathname === '/sell-property-in-jaipur' ? 'Sell' : pathname === '/rent-property-in-jaipur' ? 'Rent' : undefined;
  return <TimedEnquiry initialPurpose={initialPurpose}/>;
}

export function PropertyEnquiryPopup({ property }: { property: EnquiryProperty }) {
  const pathname = usePathname();
  if (!pathname.startsWith("/properties/")&&!/^\/jaipur\/[^/]+\/[^/]+\/[^/]+$/.test(pathname)) return null;
  return <TimedEnquiry key={property.id} property={property}/>;
}
