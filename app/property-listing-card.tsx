import { propertyPath } from '@shared/property-url';
import Link from 'next/link';
import type { Property } from '@shared/properties';
import { propertyPrice } from '@shared/property-pricing';
import { PropertyImage } from './property-image';
import { PropertyIcon } from './property-icon';
import { PropertyQuickFacts } from './property-quick-facts';
import { WishlistButton } from './wishlist-controls';

export function PropertyListingCard({ property, locationNote }: { property: Property; locationNote?: string }) {
  const rental = property.purpose === 'Rent';
  const pricing = propertyPrice(property);
  const plot = property.type === 'Plot';
  return <article className="collection-card"><div className="collection-wishlist-control"><WishlistButton id={property.id} title={property.title}/></div>
    <Link href={propertyPath(property)} className="collection-card-link" aria-label={`Explore ${property.title} in ${property.locality}, Jaipur`}>
      <div className={`collection-card-photo${property.image.endsWith('/cover.svg') || property.image.includes('/layout.png') || property.image.includes('/ds-enclave/') || property.image.includes('/golden-city/') ? ' project-cover-frame' : ''}`}>
        <PropertyImage sizes={'(min-width: 1280px) 400px, (min-width: 700px) 50vw, 100vw'} src={property.image} alt={`${property.title}, ${property.type} in ${property.locality}, Jaipur`} width={650} height={460} loading="lazy" decoding="async"/>
        <div className="collection-card-badges"><span className="collection-card-purpose"><i/>{rental ? 'For rent' : 'For sale'}</span>{property.featured && <span className="collection-card-featured">Featured</span>}</div>
        <div className="collection-card-photo-footer"><span>{property.type}</span><span className="collection-card-photo-arrow"><PropertyIcon name="arrow"/></span></div>
      </div>
      <div className="collection-card-content">
        <div className="collection-card-price-row"><div><span className="collection-card-price-label">{pricing.label}</span><p className="collection-card-price">{pricing.text}{pricing.suffix && <small> {pricing.suffix}</small>}</p></div><span className="collection-card-listing-label">{property.presentation?.cardBadge || 'New'}</span></div>
        {pricing.plot && <p className="collection-card-total">{pricing.totalLabel}: {pricing.totalText}</p>}<h3 className="editorial collection-card-title">{property.title}</h3>
        <p className="collection-card-location"><PropertyIcon name="pin"/>{property.locality}, Jaipur</p>
        {locationNote && <p className="collection-card-nearby"><PropertyIcon name="pin"/>{locationNote}</p>}
        <PropertyQuickFacts property={property}/>
        <dl className="collection-card-facts">
          {plot ? <><div><PropertyIcon name="area"/><dd>{property.plotOffer ? property.plotOffer.minGaj + '-' + property.plotOffer.maxGaj : property.area > 0 ? property.area.toLocaleString('en-IN') : 'On request'}</dd><dt>{property.plotOffer ? 'Gaj area' : property.area > 0 ? 'Sq.ft area' : 'Available plot sizes'}</dt></div><div><PropertyIcon name="home"/><dd>Plot</dd><dt>Property type</dt></div><div><PropertyIcon name="pin"/><dd>Jaipur</dd><dt>City</dt></div></> : <><div><PropertyIcon name="bed"/><dd>{property.beds}</dd><dt>Bedrooms</dt></div><div><PropertyIcon name="bath"/><dd>{property.baths>0?property.baths:'Not specified'}</dd><dt>Bathrooms</dt></div><div><PropertyIcon name="area"/><dd>{property.area.toLocaleString('en-IN')}</dd><dt>Sq.ft area</dt></div></>}
        </dl>
      </div>
      <div className="collection-card-cta"><span>{property.presentation?.cardAction || (plot ? 'Explore this plot' : 'Discover this home')}</span><span className="collection-card-cta-icon"><PropertyIcon name="arrow"/></span></div>
    </Link>
  </article>;
}
