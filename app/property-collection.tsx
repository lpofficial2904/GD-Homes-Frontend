import { propertyPath } from '@shared/property-url';
import Link from 'next/link';
import { connection } from 'next/server';
import { getProperties } from '@/lib/backend-client';
import { isJaipurCity } from '@shared/service-area';
import { absoluteUrl } from '@/lib/seo';
import { JsonLd } from './seo-shell';
import { PropertyResults } from './property-results';
import { BuyerPropertyResults } from './buyer-property-results';
import { collectionMatches } from '@shared/property-category';
import { matchesLocality } from '@shared/property-localities';

export async function PropertyCollection({ purpose, locality, propertyType, excludePlots = false, buyerCategories = false }: { purpose?: string; locality?: string; propertyType?: string; excludePlots?: boolean; buyerCategories?: boolean }) {
  await connection();
  let properties;
  try { properties = (await getProperties()).filter(property => isJaipurCity(property.city) && (!property.status || property.status === 'published') && collectionMatches(property, { purpose, propertyType, excludePlots }) && (!locality || matchesLocality(property, locality))); }
  catch { return <p role="alert" className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm">Listings could not be loaded. Please refresh to retry.</p>; }
  const realListings = properties.filter(property => !property.id.startsWith('gd-'));
  return <section id="page-property-results" className="property-collection"><div className="collection-heading"><div><p className="eyebrow text-gold">The Jaipur collection</p><h2 className="editorial text-3xl">{propertyType ? `${propertyType === 'Apartment' ? 'Flat & apartment' : propertyType} listings in Jaipur` : locality ? `Listings in ${locality}` : purpose === 'Rent' ? 'Rental listings in Jaipur' : purpose === 'Buy' ? 'Properties for sale in Jaipur' : 'Explore Jaipur property listings'}</h2><p className="collection-description">{properties.length} listings · Sample properties are clearly marked for demonstration.</p></div><span className="collection-count"><strong>{String(properties.length).padStart(2, '0')}</strong> {properties.length === 1 ? 'property' : 'properties'}</span></div>{properties.length ? buyerCategories ? <BuyerPropertyResults properties={properties}/> : <PropertyResults properties={properties}/> : <p className="mt-6 rounded-xl bg-[#eef2e8] p-6 text-sm leading-7">No matching listings are available here yet. <Link href="/properties" className="font-semibold underline">Explore all Jaipur properties</Link> or <Link href="/sell-property-in-jaipur" className="font-semibold underline">list your property</Link>.</p>}{absoluteUrl('/') && realListings.length > 0 && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: realListings.map((property, index) => ({ '@type': 'ListItem', position: index + 1, name: property.title, url: absoluteUrl(propertyPath(property)) })) }}/>}</section>;
}
