'use client';

import Link from 'next/link';
import type { Property } from '@shared/properties';
import { useSavedProperties } from '@/lib/saved-properties';
import { PropertyListingCard } from './property-listing-card';

export function WishlistResults({ properties }: { properties: Property[] }) {
  const [saved] = useSavedProperties();
  const matches = properties.filter(property => saved.includes(property.id));
  return <><p className="wishlist-summary" aria-live="polite">{matches.length} {matches.length === 1 ? 'property' : 'properties'} saved on this browser</p>{matches.length ? <div className="collection-card-grid">{matches.map(property => <PropertyListingCard key={property.id} property={property}/>)}</div> : <div className="wishlist-empty"><span aria-hidden="true">♡</span><h2 className="editorial">Keep your favourites close.</h2><p>Tap the heart on any property to save it here.</p><Link href="/properties">Explore Jaipur properties →</Link></div>}</>;
}
