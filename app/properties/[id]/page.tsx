import { propertyAreaLabel } from '@shared/properties';
import type { Metadata } from 'next';
import { Suspense, cache } from 'react';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { getProperties } from '@/lib/backend-client';
import { isJaipurCity } from '@shared/service-area';
import { formatPrice } from '@shared/properties';
import { propertyPrice } from '@shared/property-pricing';
import { absoluteUrl, pageMetadata } from '@/lib/seo';
import { SeoShell, Breadcrumbs, JsonLd } from '../../seo-shell';
import { PropertyEnquiry } from '../../property-actions';
import { PropertySpecifications } from '../../property-specifications';
import { PropertyGallery } from '../../property-gallery';
import { PropertyIcon } from '../../property-icon';
import { PropertyContactButtons } from '../../property-contact-buttons';
import { DealerContact } from '../../dealer-contact';
import { PropertyBrochure } from '../../property-brochure';
import { NearbyPropertySuggestions } from '../../nearby-property-suggestions';
import { PropertyEnquiryPopup } from '../../auto-enquiry-popup';
import Link from 'next/link';
import { WishlistButton } from '../../wishlist-controls';
import { PropertyProjectResources } from '../../property-project-resources';
import { propertyApprovalHighlights } from '@shared/property-approvals';
import { EnquiryJumpLink } from '../../enquiry-jump-link';

type Props = { params: Promise<{ id: string }> };
const getCatalogue = cache(async () => {
  await connection();
  return (await getProperties()).filter(property => isJaipurCity(property.city));
});
const getProperty = cache(async (id: string) => (await getCatalogue()).find(property => property.id === id));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();
  const pricing = propertyPrice(property);
  const description = `${property.type} ${property.purpose === 'Buy' ? 'for sale' : 'for rent'} in ${property.locality}, Jaipur. ${pricing.text} ${pricing.suffix}${pricing.plot ? ', ' + pricing.totalLabel.toLowerCase() + ' ' + pricing.totalText : ''}, ${propertyAreaLabel(property)}${property.type === 'Plot' ? '' : ', ' + property.beds + ' bedrooms'}. View details and enquire with GD Homes.`;
  return pageMetadata(`${property.title} in ${property.locality}, Jaipur`, description, `/properties/${id}`, id.startsWith('gd-'), { url: property.image, alt: `${property.title} in ${property.locality}, Jaipur` });
}
async function PropertyContent({ params }: Props) {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();
  const pricing = propertyPrice(property);
  const sample = id.startsWith('gd-');
  return <div className="property-detail"><PropertyEnquiryPopup property={{ id, title: property.title, locality: property.locality, image: property.image, price: pricing.text, suffix: pricing.suffix, purpose: property.purpose }}/><Breadcrumbs items={[{ name: 'Jaipur properties', path: '/properties' }, { name: property.title, path: `/properties/${id}` }]}/>
    <div className="property-heading">
      <div><p className="eyebrow text-gold">A place to call your own</p><h1 className="editorial">{property.title}</h1><p className="property-address"><PropertyIcon name="pin"/>{property.locality}, Jaipur, Rajasthan</p></div>
      <div className="property-heading-price"><span className="property-status">{property.purpose === 'Buy' ? 'FOR SALE' : 'FOR RENT'}</span><p>{pricing.text}{pricing.suffix && <small> {pricing.suffix}</small>}</p><span>{pricing.label}</span>{pricing.plot && <p className="property-total-price">{pricing.totalLabel}: {pricing.totalText}</p>}</div>
    </div>
    <PropertyGallery key={id} images={property.details?.photos.length ? property.details.photos : [property.image]} title={property.title} type={property.type} locality={property.locality} sample={sample}/>
    <div className="property-detail-wishlist"><WishlistButton id={id} title={property.title} label/></div>
    <PropertyContactButtons dealer={property.dealer} title={property.title} mobile/>
    <div className="property-detail-grid">
      <div className="property-story">
        <nav className="property-section-nav" aria-label="Property sections"><a href="#overview">Overview</a><a href="#property-details">Property details</a><EnquiryJumpLink key={id} className="property-section-enquiry">Enquire</EnquiryJumpLink><Link href="/properties">All properties <PropertyIcon name="arrow"/></Link></nav>
        <section id="overview" className="property-overview"><p className="eyebrow text-gold">The essentials</p><h2 className="editorial">Space for your next chapter.</h2><dl className="property-facts">{([...(property.type === 'Plot' ? [] : [{ icon: 'bed' as const, label: 'Bedrooms', value: property.beds }, { icon: 'bath' as const, label: 'Bathrooms', value: property.baths }]), { icon: 'area', label: 'Total area', value: propertyAreaLabel(property) }, { icon: 'home', label: 'Property type', value: property.type }, ...propertyApprovalHighlights(property).map(approval => ({ icon: 'check' as const, ...approval }))] as const).map(fact => <div key={fact.value + fact.label} className={fact.icon === 'check' ? 'property-approval-fact' : undefined}><PropertyIcon name={fact.icon}/><dd>{fact.value}</dd><dt>{fact.label}</dt></div>)}</dl></section>
        <section id="about-property" className="property-description"><p className="eyebrow text-gold">Discover the property</p><h2 className="editorial">A closer look.</h2><p className="property-description-text">{property.description}</p><dl className="property-specification"><div><dt>Location</dt><dd>{property.locality}, Jaipur</dd></div><div><dt>Listing purpose</dt><dd>{property.purpose === 'Buy' ? 'Sale' : 'Rent'}</dd></div><div><dt>Property reference</dt><dd>{property.reference || id}</dd></div><div><dt>{pricing.plot ? 'Price per gaj' : 'Price per sq.ft'}</dt><dd>{pricing.plot ? pricing.text : formatPrice(Math.round(property.price / property.area))}{property.purpose === 'Rent' ? ' / month' : ''}</dd></div></dl></section>
        <PropertySpecifications property={property}/>{property.plotOffer && <section className="property-specs-group"><h3>Project layout &amp; plot sizes</h3><p className="property-specs-disclaimer">{property.plotOffer.note}</p></section>}
        {sample && <aside className="property-sample-note"><PropertyIcon name="home"/><div><strong>A preview of the possibilities</strong><p>This is a demonstration listing. Photography and map coordinates are illustrative; availability has not been verified.</p></div></aside>}
        <Link href="/properties" className="property-back-link">Explore more Jaipur properties <PropertyIcon name="arrow"/></Link>
      </div>
      <aside className="property-enquiry-column" id="enquire">{property.dealer && <DealerContact dealer={property.dealer} title={property.title}/>}<PropertyEnquiry key={id} id={id} title={property.title} price={pricing.text} purpose={property.purpose} priceLabel={pricing.label} priceSuffix={pricing.suffix} totalPrice={pricing.plot ? `${pricing.totalLabel}: ${pricing.totalText}` : undefined}/></aside>
    </div>
    <PropertyProjectResources property={property}/>
    {(property.brochure?.url || property.plotOffer?.layoutUrl) && <PropertyBrochure url={property.brochure?.url || property.plotOffer!.layoutUrl} title={property.title}/>}
    <NearbyPropertySuggestions current={property} properties={await getCatalogue()}/>
    {!sample && absoluteUrl('/') && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'RealEstateListing', name: property.title, description: property.description, url: absoluteUrl(`/properties/${id}`), image: property.details?.photos ?? property.image, about: { '@type': property.type === 'Plot' ? 'Place' : property.type === 'Apartment' ? 'Apartment' : 'Residence', name: property.title, address: { '@type': 'PostalAddress', addressLocality: 'Jaipur', addressRegion: 'Rajasthan', addressCountry: 'IN' }, ...(property.type !== 'Plot' ? { numberOfBedrooms: property.beds, floorSize: { '@type': 'QuantitativeValue', value: property.area, unitCode: 'FTK' } } : {}) }, offers: { '@type': property.plotOffer ? 'AggregateOffer' : 'Offer', ...(property.plotOffer ? { lowPrice: property.plotOffer.minGaj * property.pricing!.ratePerGaj, highPrice: property.plotOffer.maxGaj * property.pricing!.ratePerGaj } : { price: property.price }), priceCurrency: 'INR', businessFunction: property.purpose === 'Rent' ? 'http://purl.org/goodrelations/v1#LeaseOut' : 'http://purl.org/goodrelations/v1#Sell' } }}/>}</div>;
}
export default function PropertyPage(props: Props) { return <SeoShell><Suspense fallback={<p className="py-12 text-sm">Loading property details…</p>}><PropertyContent {...props}/></Suspense></SeoShell>; }
