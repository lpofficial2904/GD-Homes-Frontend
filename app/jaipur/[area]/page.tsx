import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { areaPages, pageMetadata } from '@/lib/seo';
import { SeoShell, Breadcrumbs, SeoBrowseLinks } from '../../seo-shell';
import { SeoEnquiry } from '../../seo-enquiry-section';
import { PropertyCollection } from '../../property-collection';

type Props = { params: Promise<{ area: string }> };
export function generateStaticParams() { return Object.keys(areaPages).map(area => ({ area })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  if (!Object.hasOwn(areaPages, area)) return { title: 'Page not found', robots: { index: false } };
  const page = areaPages[area as keyof typeof areaPages];
  return pageMetadata(`Property in ${page.name}, Jaipur | Buy & Rent`, `Explore properties for sale and rent in ${page.name}, Jaipur. Compare listing prices, bedrooms and floor area with GD Homes.`, `/jaipur/${area}`);
}
export default function AreaPage({ params }: Props) {
  return <SeoShell><Suspense fallback={<p className="py-12" role="status">Loading Jaipur locality...</p>}><AreaContent params={params}/></Suspense></SeoShell>;
}
async function AreaContent({ params }: Props) {
  const { area } = await params;
  if (!Object.hasOwn(areaPages, area)) notFound();
  const page = areaPages[area as keyof typeof areaPages];
  return <><Breadcrumbs items={[{ name: 'Jaipur properties', path: '/properties' }, { name: page.name, path: `/jaipur/${area}` }]}/><div className="mt-8 rounded-2xl bg-[#eef2e7] p-7 sm:p-10"><p className="eyebrow text-gold">Jaipur neighbourhoods</p><h1 className="editorial mt-4 text-4xl leading-tight sm:text-5xl">Property in {page.name}, Jaipur.</h1><p className="mt-6 max-w-3xl text-base leading-8 text-[#687d5d]">{page.focus}</p></div><Suspense fallback={<p className="mt-8 text-sm">Loading listings…</p>}><PropertyCollection locality={page.name}/></Suspense><section className="mt-14 max-w-3xl"><h2 className="editorial text-3xl">Plan a visit to the actual property.</h2><p className="mt-5 text-base leading-8 text-slate-500">Listings in {page.name} can vary by project, street and building. Confirm the precise address, availability, ownership details and any recurring charges. For a distance-based search, use Detect on the homepage; the label of a nearby mapped place does not replace the property’s own location.</p><div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold"><Link href="/buy-property-in-jaipur" className="underline underline-offset-4">Buy in Jaipur</Link><Link href="/rent-property-in-jaipur" className="underline underline-offset-4">Rent in Jaipur</Link><Link href="/sell-property-in-jaipur" className="underline underline-offset-4">List a Jaipur property</Link></div></section><SeoEnquiry locality={page.name}/><SeoBrowseLinks/></>;
}
