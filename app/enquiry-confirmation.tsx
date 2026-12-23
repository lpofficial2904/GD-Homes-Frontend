'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PropertyIcon } from './property-icon';
import { BrandLogo } from './brand-logo';
import { motion, useReducedMotion } from 'framer-motion';

export type EnquiryDelivery = { enquiryReference?: string; whatsappUrl?: string; dealerName?: string; whatsappOpened?: boolean; emailStatus?: 'sent' | 'failed' | 'not_configured' };

export function EnquiryConfirmation({ title, onComplete, whatsappUrl, dealerName, whatsappOpened, emailStatus, enquiryReference }: { title?: string; onComplete?: () => void } & EnquiryDelivery) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [seconds, setSeconds] = useState(3);
  const [continued, setContinued] = useState(Boolean(whatsappOpened));
  const needsWhatsApp = Boolean(whatsappUrl) && emailStatus !== 'sent';
  const waitingForWhatsApp = needsWhatsApp && !continued;
  const reducedMotion = useReducedMotion();
  const emailed = emailStatus === 'sent';

  useEffect(() => {
    const modal = dialog.current;
    const previousOverflow = document.body.style.overflow;
    modal?.showModal();
    document.body.style.overflow = 'hidden';
    router.prefetch('/');
    const countdown = waitingForWhatsApp ? undefined : window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    const redirect = waitingForWhatsApp ? undefined : window.setTimeout(() => { onComplete?.(); router.replace('/'); }, 3000);
    return () => {
      window.clearInterval(countdown);
      window.clearTimeout(redirect);
      modal?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [router, onComplete, waitingForWhatsApp]);

  return <dialog ref={dialog} className="enquiry-confirmation enquiry-confirmation-premium" aria-labelledby="enquiry-confirmation-title" aria-describedby="enquiry-confirmation-description" onCancel={event => event.preventDefault()}>
    <motion.div initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, ease: 'easeOut' }}>
    <div className="enquiry-confirmation-topline"><div className="confirmation-brand"><BrandLogo className="confirmation-original-logo"/><span>GD HOMES<small>YOUR NEXT CHAPTER</small></span></div><span className="confirmation-status"><i/>{emailed ? 'Email sent' : 'Enquiry saved'}</span></div>
    <div className="enquiry-confirmation-content">
      <div className="confirmation-seal-stage" aria-hidden="true"><span className="confirmation-seal-orbit"/><motion.span className="enquiry-confirmation-seal" initial={{ scale: reducedMotion ? 1 : .85 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}><svg width="31" height="31" viewBox="0 0 32 32" fill="none"><motion.path d="m8 16 5.5 5.5L24 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reducedMotion ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ delay: .15, duration: .5 }}/></svg></motion.span><span className="confirmation-seal-spark confirmation-spark-one"/><span className="confirmation-seal-spark confirmation-spark-two"/></div>
      <p className="eyebrow">THANK YOU FOR CHOOSING GD HOMES</p>
      <h2 id="enquiry-confirmation-title" className="editorial">Your enquiry,<br/><em>{emailed ? 'delivered.' : 'safely saved.'}</em></h2>
      <p id="enquiry-confirmation-description">{emailed ? 'Your request and contact details have been emailed to GD Homes. The team can follow up with pricing, availability and a site visit.' : emailStatus === 'failed' || emailStatus === 'not_configured' ? 'Your enquiry is saved, but the email notification could not be delivered. You can contact the team directly.' : 'Your enquiry has been saved successfully. Thank you for taking the next step with GD Homes.'}</p>
      {title && <div className="enquiry-confirmation-property"><span className="confirmation-property-mark"><PropertyIcon name="home"/></span><span><small>YOUR PROPERTY ENQUIRY</small><strong>{title}</strong></span></div>}
      <div className="confirmation-receipt"><span><PropertyIcon name="check"/>Enquiry saved</span><span><PropertyIcon name={emailed ? 'check' : 'lock'}/>{emailed ? 'Team notified by email' : 'Contact details saved'}</span></div>
      {enquiryReference && <p className="confirmation-readable-reference">Your reference <strong>{enquiryReference}</strong></p>}
      {needsWhatsApp && <div className="enquiry-whatsapp-handoff"><p>Your enquiry is saved. {continued ? 'Complete delivery by tapping Send in WhatsApp.' : `Continue to ${dealerName || 'the listing contact'} on WhatsApp and tap Send to deliver your property enquiry.`}</p><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="enquiry-submit" onClick={() => setContinued(true)}>Continue on WhatsApp <PropertyIcon name="arrow"/></a></div>}
      <button type="button" className="enquiry-submit confirmation-home-button" onClick={() => { onComplete?.(); router.replace('/'); }}>Continue to home <span><PropertyIcon name="arrow"/></span></button>
      {!waitingForWhatsApp && <div className="confirmation-return"><span className="confirmation-countdown-ring" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="none" stroke="#ffffff" strokeWidth="1.5"/><motion.circle key={String(waitingForWhatsApp)} cx="15" cy="15" r="12" fill="none" stroke="#0065b3" strokeWidth="1.5" strokeLinecap="round" initial={{ pathLength: 1 }} animate={{ pathLength: 0 }} transition={{ duration: 3, ease: 'linear' }} style={{ rotate: -90, transformOrigin: 'center' }}/></svg><strong>{seconds}</strong></span><p className="enquiry-confirmation-countdown" role="status">Returning to home in {seconds} {seconds === 1 ? 'second' : 'seconds'}</p></div>}
    </div>
    {!waitingForWhatsApp && <div className="enquiry-confirmation-progress" aria-hidden="true"><span/></div>}
    </motion.div>
  </dialog>;
}
