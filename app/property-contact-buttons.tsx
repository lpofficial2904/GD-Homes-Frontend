'use client';
import {usePathname} from 'next/navigation';
import { usePublicBusiness } from '@/lib/use-public-business';
import type { Property } from '@shared/properties';
import { EnquiryJumpLink } from './enquiry-jump-link';

export function PropertyContactButtons({ dealer, title, propertyId, mobile = false }: { dealer?: Property['dealer']; title: string; propertyId?: string; mobile?: boolean }) {
  const business = usePublicBusiness();
  const pathname=usePathname();
  const phone = business.phone;
  const whatsapp = business.whatsapp.replace(/\D/g, '');
  const message = `Hello ${dealer?.name || 'GD Homes'}, I am interested in ${title}. Please share details and availability.${propertyId ? ` Property link: https://gdhomes.in${pathname}` : ''}`;
  if (mobile) return <nav className="property-mobile-contact" aria-label="Quick property contact">
    <a className="property-mobile-call" href={`tel:${phone}`} aria-label={`Call GD Homes about ${title}`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m7 3 3 5-2 2c1.4 2.8 3.2 4.6 6 6l2-2 5 3c-1 6-6 4-10 1S3 9 3 6c0-2 2-3 4-3Z"/></svg><span>Call now</span></a>
    <a className="property-mobile-whatsapp" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp GD Homes about ${title}`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.6-4.6A9 9 0 1 1 21 11.5Z"/><path d="m8 7 2 3-1 1c1 2 2 3 4 4l1-1 3 2"/></svg><span>WhatsApp</span></a>
  </nav>;
  return <div className={`property-contact-buttons${mobile ? ' property-contact-buttons-mobile' : ''}`} aria-label="Contact about this property">
    {phone && <a className="contact-call" href={`tel:${phone}`}>Call</a>}
    {whatsapp && <a className="contact-whatsapp" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
    <EnquiryJumpLink key={title}/>
  </div>;
}
