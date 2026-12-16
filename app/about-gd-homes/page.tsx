import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { SeoShell, Breadcrumbs } from '../seo-shell';

export const metadata = pageMetadata('About GD Homes | Jaipur Property Platform', 'Learn how GD Homes helps you explore property for sale and rent in Jaipur, publish a listing and register property enquiries.', '/about-gd-homes');
export default function AboutPage() {
  const phone = process.env.BUSINESS_PHONE?.trim();
  const address = process.env.BUSINESS_ADDRESS?.trim();
  return <SeoShell><Breadcrumbs items={[{ name: 'About GD Homes', path: '/about-gd-homes' }]}/>
    <section className="seo-landing-hero"><p className="eyebrow text-gold">A local focus</p><h1 className="editorial">Find your next address in Jaipur.</h1><p>GD Homes is a Jaipur property listing platform for people looking to buy, rent or list a property. Explore apartments, villas, independent houses and plots by the details that matter to your next move.</p></section>
    <section className="seo-service-grid"><article><h2 className="editorial">Explore your options.</h2><p>Compare asking prices, room counts, floor area and locality. Listings with a saved map point can appear in current-location searches.</p><Link href="/properties">Browse Jaipur properties</Link></article><article><h2 className="editorial">List with clarity.</h2><p>Add a Jaipur property you own or are authorised to market. Include accurate details and photos you have permission to use.</p><Link href="/sell-property-in-jaipur">List a property in Jaipur</Link></article><article><h2 className="editorial">Make an informed move.</h2><p>Property information comes from listings. Confirm availability, ownership, approvals and terms independently before making a commitment.</p><Link href="/buy-property-in-jaipur">Read the buying checklist</Link></article></section>
    <section className="seo-guide"><h2 className="editorial">How property enquiries work.</h2><p>Submit the enquiry form on an individual property page to register your interest. Your name, email, phone number and message are saved privately with that enquiry. Automated owner notifications are not currently configured.</p><p>Listings marked as samples use illustrative photography and locations. They are demonstrations rather than verified available offers.</p></section>
    {(phone || address) && <section className="seo-guide"><h2 className="editorial">Contact GD Homes.</h2>{address && <p>{address}, Jaipur, Rajasthan, India</p>}{phone && <p><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a></p>}</section>}
  </SeoShell>;
}
