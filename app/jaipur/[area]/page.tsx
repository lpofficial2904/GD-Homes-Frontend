import {MarketContent,marketMetadata} from '../../market-insights';
import {DiscoveryContent,discoveryMetadata} from '../../discovery-page';
import {permanentRedirect} from 'next/navigation';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { localityEligibility, managedMetadata } from '@/lib/public-seo';
import { SeoShell } from '../../seo-shell';

type Props = { params: Promise<{ area: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  if(area==='property-market')return marketMetadata();
  if(['properties','buy','rent'].includes(area))return discoveryMetadata(['jaipur',area]);
  const data=await localityEligibility(area);if(!data)notFound();
  return managedMetadata(`Property in ${data.location.name}, Jaipur | Buy & Rent`, `Explore property listings in ${data.location.name}, Jaipur. Compare supplied asking prices, areas and property details with GD Homes.`, `/jaipur/${area}`, !data.indexable);
}
export default function AreaPage({ params }: Props) {
  return <SeoShell><Suspense fallback={<p className="py-12" role="status">Loading Jaipur locality...</p>}><AreaContent params={params}/></Suspense></SeoShell>;
}
async function AreaContent({params}:Props){const {area}=await params;if(area==='property-market')return <MarketContent/>;if(['properties','buy','rent'].includes(area))return <DiscoveryContent parts={['jaipur',area]}/>;const page=await localityEligibility(area);if(!page)notFound();permanentRedirect('/jaipur/'+area+'/properties');}
