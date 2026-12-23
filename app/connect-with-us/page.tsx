import { Suspense } from 'react';
import { DynamicMetadata } from '../dynamic-metadata';
import { pageMetadata } from '@/lib/seo';
import Content from './content';
import { getServerBusiness } from '@/lib/server-business';
export async function generateMetadata() {
  const business = await getServerBusiness();
  return pageMetadata(`${business.contactLabel} | Buy, Sell & Rent in ${business.city}`, `Contact ${business.name} in ${business.locality}, ${business.city}. Call ${business.displayPhone}, chat on WhatsApp or send an enquiry about buying, selling, renting and site visits.`, '/connect-with-us');
}
export default function Page() { return <><Content/><Suspense fallback={null}><DynamicMetadata/></Suspense></>; }
