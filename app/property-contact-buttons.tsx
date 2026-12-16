import type { Property } from '@shared/properties';
import { EnquiryJumpLink } from './enquiry-jump-link';

export function PropertyContactButtons({ dealer, title, mobile = false }: { dealer?: Property['dealer']; title: string; mobile?: boolean }) {
  const phone = dealer?.phone.replace(/[^+\d]/g, '');
  const whatsapp = dealer?.whatsapp?.replace(/\D/g, '');
  return <div className={`property-contact-buttons${mobile ? ' property-contact-buttons-mobile' : ''}`} aria-label="Contact about this property">
    {phone && <a className="contact-call" href={`tel:${phone}`}>Call</a>}
    {whatsapp && <a className="contact-whatsapp" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hello ${dealer?.name}, I am interested in ${title}. Please share details and availability.`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
    <EnquiryJumpLink key={title}/>
  </div>;
}
