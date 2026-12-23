import { propertyPath } from '@shared/property-url';
import { propertyAreaLabel } from '@shared/properties';
import Link from 'next/link';
import type { Property } from '@shared/properties';
import { propertyPrice } from '@shared/property-pricing';
import { formatDistance, type SearchResult } from '@shared/nearby';
import { PropertyImage } from './property-image';
import { nearbyPropertySuggestions } from '@shared/property-suggestions';
import { PropertyIcon } from './property-icon';
import { WishlistButton } from './wishlist-controls';

function NearbySuggestionCard({ property }: { property: SearchResult }) {
  const rental = property.purpose === 'Rent';
  const pricing = propertyPrice(property);
  const location = property.distanceKm === undefined ? 'Same locality' : property.distanceKm === 0 ? 'Same map point' : `${formatDistance(property.distanceKm)} away`;
  return <article className="nearby-mini-card"><div className="nearby-wishlist-control"><WishlistButton id={property.id} title={property.title}/></div><Link href={propertyPath(property)} aria-label={`Explore ${property.title} in ${property.locality}, Jaipur`}>
    <div className={`nearby-mini-photo${property.image.endsWith('/cover.svg') || property.image.includes('/layout.png') || property.image.includes('/ds-enclave/') || property.image.includes('/golden-city/') ? ' project-cover-frame' : ''}`}><PropertyImage src={property.image} sizes={'(max-width: 699px) 42vw, (max-width: 1150px) 21vw, 170px'} alt={`${property.title} in ${property.locality}, Jaipur`} width={400} height={520} loading="lazy" decoding="async"/></div>
    <div className="nearby-mini-content"><div className="nearby-mini-type"><span>{property.type}</span><span className="nearby-mini-purpose">{rental ? 'For rent' : 'For sale'}</span></div><p className="nearby-mini-price">{pricing.text}{pricing.suffix && <small> {pricing.suffix}</small>}</p>{pricing.plot && <p className="nearby-mini-total">{pricing.totalLabel}: {pricing.totalText}</p>}<h3 className="editorial">{property.title}</h3><p className="nearby-mini-locality"><PropertyIcon name="pin"/>{property.locality}, Jaipur</p><p className="nearby-mini-facts">{property.type !== 'Plot' && <><span>{property.beds} beds</span><span>{property.baths>0?property.baths:'Not specified'} baths</span></>}<span>{propertyAreaLabel(property)}</span></p><div className="nearby-mini-bottom"><span><PropertyIcon name="pin"/>{location}</span><span className="nearby-mini-arrow"><PropertyIcon name="arrow"/></span></div></div>
  </Link></article>;
}

export function NearbyPropertySuggestions({ current, properties }: { current: Property; properties: Property[] }) {
  const suggestions = nearbyPropertySuggestions(current, properties);
  const destination = current.type === 'Plot' ? '/buy-property-in-jaipur?category=plots' : current.purpose === 'Rent' ? '/rent-property-in-jaipur' : '/buy-property-in-jaipur';
  const category = current.type === 'Plot' ? (current.purpose === 'Buy' ? 'plots for sale' : 'plots for rent') : current.purpose === 'Rent' ? 'rental homes' : 'homes for sale';
  return <section className="nearby-property-section" aria-labelledby="nearby-property-title"><div className="nearby-property-heading"><div><p className="eyebrow text-gold">Explore the neighbourhood</p><h2 id="nearby-property-title" className="editorial">{suggestions.mode === 'distance' ? 'More properties, close by.' : `More properties in ${current.locality}.`}</h2><p>{suggestions.mode === 'distance' ? `All ${suggestions.properties.length} nearby ${category} within ${suggestions.radiusKm} km of ${current.title} in ${current.locality}, nearest first. Distances are straight-line estimates from saved property map points.` : `All ${suggestions.properties.length} ${category} in the same locality. Distance is not available for this comparison.`}</p></div><Link href={destination}>Explore more {category}<PropertyIcon name="arrow"/></Link></div>
    {suggestions.properties.length ? <div className="nearby-mini-grid">{suggestions.properties.map(property => <NearbySuggestionCard key={property.id} property={property}/>)}</div> : <div className="nearby-property-empty"><PropertyIcon name="pin"/><div><h3 className="editorial">No other {category} {suggestions.mode === 'distance' ? 'nearby' : `in ${current.locality}`} yet.</h3><p>{suggestions.mode === 'distance' ? `There are no other matching listings within ${suggestions.radiusKm} km in the GD Homes catalogue.` : `This listing has no comparable map distance available, so suggestions use ${current.locality}. No other matching listings are available in this locality yet.`}</p><Link href={destination}>Browse more Jaipur properties <PropertyIcon name="arrow"/></Link></div></div>}
  </section>;
}
