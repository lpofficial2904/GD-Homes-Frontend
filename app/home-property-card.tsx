'use client';
import { propertyPath } from '@shared/property-url';

import Link from 'next/link';
import { propertyAreaLabel, type Property } from '@shared/properties';
import { propertyPrice } from '@shared/property-pricing';
import { formatDistance } from '@shared/nearby';
import { PropertyImage } from './property-image';
import { PropertyIcon } from './property-icon';
import { PropertyQuickFacts } from './property-quick-facts';

export function HomePropertyCard({ property, saved, onSave }: { property: Property & { distanceKm?: number }; saved: boolean; onSave: () => void }) {
  const price = propertyPrice(property);
  const plot = property.type === 'Plot';
  const graphic = property.image.endsWith('/cover.svg') || property.image.includes('/layout.png') || property.image.includes('/ds-enclave/') || property.image.includes('/golden-city/');
  const href = propertyPath(property);
  return <article className="signature-property-card">
    <Link href={href} className="signature-card-link" aria-label={`View ${property.title}`}>
    <div className={`signature-card-media${graphic ? ' signature-card-graphic' : ''}`}>
      <div className="signature-card-image-link"><PropertyImage src={property.image} alt={property.title} width={650} height={440} sizes="(min-width:1280px) 400px, (min-width:768px) 50vw, 100vw" loading="lazy" decoding="async"/></div>
      <div className="signature-card-badges"><span className="signature-card-purpose"><i/>{property.purpose === 'Rent' ? 'For rent' : 'For sale'}</span>{property.featured && <span className="signature-card-featured">Featured</span>}</div>
      <span className="signature-card-type">{property.type}</span>
    </div>
    <div className="signature-card-body">
      <div className="signature-card-price-row"><p className="signature-card-price">{price.text}{price.suffix && <span>{price.suffix}</span>}</p><span className="signature-card-new"><i/>{property.presentation?.cardBadge || 'New'}</span></div>
      <p className="signature-card-price-caption">{plot ? `${price.totalLabel}: ${price.totalText}` : property.purpose === 'Rent' ? 'Monthly rent' : 'Total asking price'}</p>
      <h3 className="signature-card-title editorial">{property.title}</h3>
      <p className="signature-card-location"><PropertyIcon name="pin"/>{property.locality}, {property.city}</p>
      <div className={`signature-card-facts${plot ? ' is-plot' : ''}`}>
        {plot ? <><div><PropertyIcon name="area"/><span><strong>{propertyAreaLabel(property)}</strong><small>Plot area</small></span></div><div><PropertyIcon name="home"/><span><strong>Plot</strong><small>Property type</small></span></div></> : <><div><PropertyIcon name="bed"/><span><strong>{property.beds}</strong><small>Bedrooms</small></span></div><div><PropertyIcon name="bath"/><span><strong>{property.baths}</strong><small>Bathrooms</small></span></div><div><PropertyIcon name="area"/><span><strong>{propertyAreaLabel(property)}</strong><small>Total area</small></span></div></>}
      </div>
      <div className="signature-card-highlights"><PropertyQuickFacts property={property}/>{property.distanceKm !== undefined && <span className="signature-card-distance"><PropertyIcon name="pin"/>{formatDistance(property.distanceKm)} away</span>}</div>
      <span className="signature-card-cta"><span>{property.presentation?.cardAction || (plot ? 'Explore this plot' : 'View property details')}</span><span className="signature-card-arrow"><PropertyIcon name="arrow"/></span></span>
    </div>
    </Link>
      <button type="button" className={`signature-card-save${saved ? ' is-saved' : ''}`} onClick={onSave} aria-label={`${saved ? 'Unsave' : 'Save'} ${property.title}`} aria-pressed={saved}><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 4a5.5 5.5 0 0 0-8 1 5.5 5.5 0 0 0-8-1c-3 3-2 6 0 8l8 9 8-9c2-2 3-5 0-8Z"/></svg></button>
  </article>;
}
