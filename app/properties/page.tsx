import { Suspense } from 'react';
import { managedMetadata } from '@/lib/public-seo';
import { SeoShell, Breadcrumbs, SeoBrowseLinks } from '../seo-shell';
import { PropertyCollection } from '../property-collection';
export async function generateMetadata() { return managedMetadata('Jaipur Properties for Sale & Rent', 'Browse Jaipur apartments, villas and houses for sale and rent. Compare location, asking price and floor area with GD Homes.', '/properties'); }
export default function PropertiesPage() {
  return <SeoShell><Breadcrumbs items={[{ name: 'Jaipur properties', path: '/properties' }]}/><h1 className="editorial mt-8 text-4xl sm:text-5xl">Properties for sale and rent in Jaipur.</h1><p className="mt-5 max-w-3xl text-base leading-8 text-slate-500">Explore the GD Homes collection. Open a property page to review details or submit an enquiry. Availability and listing information must be confirmed before transacting.</p><Suspense fallback={<p className="mt-8">Loading Jaipur properties…</p>}><PropertyCollection/></Suspense><SeoBrowseLinks/></SeoShell>;
}
