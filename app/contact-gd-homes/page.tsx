import Link from 'next/link';
import { business } from '@/lib/business';
import { absoluteUrl, pageMetadata } from '@/lib/seo';
import { SeoShell, Breadcrumbs, JsonLd } from '../seo-shell';
import { PropertyEnquiry } from '../property-actions';
import { PropertyIcon } from '../property-icon';

export const metadata = pageMetadata('Connect With Us', 'Contact GD Homes in Narayan Vihar, Jaipur. Call 9828325258, chat on WhatsApp or send an enquiry about buying, selling, renting and site visits.', '/contact-gd-homes');
const whatsapp = `https://wa.me/${business.phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hello GD Homes, I would like help with a property in Jaipur.')}`;
function ContactIcon({ kind }: { kind: 'phone' | 'email' | 'message' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">{kind === 'phone' ? <path d="M8 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-4l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z"/> : kind === 'email' ? <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></> : <><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2V11.5A9.5 9.5 0 0 1 12 2a9 9 0 0 1 9 9.5Z"/><path d="M7 10h10M7 14h6"/></>}</svg>;
}
export default function ContactPage() {
 return <SeoShell><Breadcrumbs items={[{ name: 'Connect With Us', path: '/contact-gd-homes' }]}/>
   <section className="company-contact-hero"><p className="eyebrow text-gold">CONNECT WITH US / JAIPUR</p><h1 className="editorial">Every great move starts<br/>with <em>a conversation.</em></h1><p>A home to buy, a space to rent or a property to sell. Share your plans and take the next step with GD Homes.</p></section>
   <section className="company-contact-cards signature-contact-cards" aria-label="Contact GD Homes">
     <a className="signature-contact-card is-primary" href={`tel:${business.phone}`}>
       <div className="signature-contact-top"><span className="company-contact-icon"><ContactIcon kind="phone"/></span><span className="signature-contact-number" aria-hidden="true">01 / CALL</span></div>
       <span className="eyebrow">A PERSONAL CONVERSATION</span><h2>{business.displayPhone}</h2><p>Your next move starts with a hello. Speak with GD Homes about your property plans.</p>
       <span className="company-contact-link">Call GD Homes <span className="signature-contact-arrow"><PropertyIcon name="arrow"/></span></span>
     </a>
     <a className="signature-contact-card" href={whatsapp} target="_blank" rel="noopener noreferrer">
       <div className="signature-contact-top"><span className="company-contact-icon"><ContactIcon kind="message"/></span><span className="signature-contact-number" aria-hidden="true">02 / WHATSAPP</span></div>
       <span className="eyebrow">LET&apos;S TALK PROPERTY</span><h2>One message away.</h2><p>A property you love or a plan in mind? Share your requirements with our team.</p>
       <span className="company-contact-link">Start a conversation <span className="signature-contact-arrow"><PropertyIcon name="arrow"/></span></span>
     </a>
     <a className="signature-contact-card" href={`mailto:${business.email}`}>
       <div className="signature-contact-top"><span className="company-contact-icon"><ContactIcon kind="email"/></span><span className="signature-contact-number" aria-hidden="true">03 / EMAIL</span></div>
       <span className="eyebrow">YOUR PLANS, IN DETAIL</span><h2>{business.email}</h2><p>Tell us what you are looking for. A little detail helps us understand your next chapter.</p>
       <span className="company-contact-link">Write to GD Homes <span className="signature-contact-arrow"><PropertyIcon name="arrow"/></span></span>
     </a>
   </section>
   <section className="company-contact-main"><div className="company-office"><p className="eyebrow text-gold">MEET GD HOMES</p><h2 className="editorial">Local to Jaipur.<br/>Here for your next chapter.</h2><address><span className="company-contact-icon"><PropertyIcon name="pin"/></span><strong>Our Narayan Vihar office</strong><p>{business.address}</p></address><a className="company-directions" href={business.mapsUrl} target="_blank" rel="noopener noreferrer">Get office directions <PropertyIcon name="arrow"/></a><p className="company-small-note">Please call before visiting so we can arrange a conversation with you.</p><div className="company-contact-guide"><h3>A little detail goes a long way.</h3><p>Share your preferred locality, budget and property type. For a site visit, include the property name or reference and your preferred date.</p><nav aria-label="Explore property services"><Link href="/buy-property-in-jaipur">Buy</Link><Link href="/sell-property-in-jaipur">Sell</Link><Link href="/rent-property-in-jaipur">Rent</Link><Link href="/buy-property-in-jaipur?category=plots">Plots</Link></nav></div></div><div className="company-contact-form"><p className="eyebrow text-gold">TELL US WHAT YOU ARE LOOKING FOR</p><h2 className="editorial">How can we help?</h2><p>Leave your details and property requirements for the GD Homes team.</p><PropertyEnquiry formId="contact-enquiry-form"/></div></section>
   {absoluteUrl('/') && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ContactPage', '@id': absoluteUrl('/contact-gd-homes') + '#page', url: absoluteUrl('/contact-gd-homes'), name: 'Connect With Us | GD Homes Jaipur', about: { '@id': absoluteUrl('/') + '#organization' }, inLanguage: 'en-IN' }}/>}
 </SeoShell>;
}
