import { Suspense } from 'react';
import { connection } from 'next/server';
import { getProperties } from '@/lib/backend-client';
import { pageMetadata } from '@/lib/seo';
import { SeoShell, Breadcrumbs } from '../seo-shell';
import { WishlistResults } from '../wishlist-results';

export const metadata = pageMetadata('Your Property Wishlist', 'Keep your favourite Jaipur properties together with GD Homes.', '/wishlist', true);

async function SavedProperties() {
  await connection();
  let properties;
  try { properties = await getProperties(); }
  catch { return <p role="alert" className="wishlist-summary">Saved properties could not be loaded. Refresh to try again.</p>; }
  return <WishlistResults properties={properties}/>;
}

export default function WishlistPage() {
  return <SeoShell><Breadcrumbs items={[{ name: 'My wishlist', path: '/wishlist' }]}/><section className="wishlist-page"><p className="eyebrow text-gold">Your personal collection</p><h1 className="editorial">Your wishlist.</h1><p className="wishlist-intro">A little collection of places you could call home.</p><Suspense fallback={<p className="wishlist-summary" role="status">Loading your wishlist…</p>}><SavedProperties/></Suspense></section></SeoShell>;
}
