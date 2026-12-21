'use client';
import { usePublicBusiness } from '@/lib/use-public-business';
import type { Property } from '@shared/properties';
import { BrandLogo } from './brand-logo';
import { PropertyContactButtons } from './property-contact-buttons';

export function DealerContact({ dealer, title }: { dealer: NonNullable<Property['dealer']>; title: string }) {
  const business = usePublicBusiness();
  const companyEmail = business.email;
  return <section className="dealer-contact" aria-labelledby="dealer-contact-title"><div className="dealer-contact-heading"><span className="dealer-brand-avatar"><BrandLogo/></span><div><p className="eyebrow">Your property contact</p><h2 id="dealer-contact-title">{business.name}</h2></div></div><p className="dealer-contact-intro">Speak directly about availability, pricing and a site visit.</p><p className="dealer-contact-address">{business.address}</p><PropertyContactButtons dealer={dealer} title={title}/>{companyEmail && <a className="dealer-email-button" href={`mailto:${companyEmail}?subject=${encodeURIComponent(`Enquiry: ${title}`)}`} aria-label={`Email GD Homes about ${title}`}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><span>Email us</span></a>}</section>;
}
