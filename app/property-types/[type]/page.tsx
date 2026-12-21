import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { propertyTypes } from '@shared/property-types';
import { areaPages } from '@/lib/seo';
import { SeoShell, Breadcrumbs } from '../../seo-shell';
import { ListPropertyButton } from '../../property-actions';
import { SeoEnquiry } from '../../seo-enquiry-section';
import { PropertyCollection } from '../../property-collection';
import { managedMetadata, getSeoInventory } from '@/lib/public-seo';
import { matchingInventory } from '@shared/seo-policy';

type Props = { params: Promise<{ type: string }> };
export function generateStaticParams() { return Object.keys(propertyTypes).map(type => ({ type })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  if (!Object.hasOwn(propertyTypes, type)) return { title: 'Page not found', robots: { index: false } };
  const page = propertyTypes[type as keyof typeof propertyTypes];
  const properties=matchingInventory(await getSeoInventory(),{type:page.type});
  return managedMetadata(page.title, page.description, `/property-types/${type}`,properties.length===0);
}
async function TypeContent({ params }: Props) {
  const { type } = await params;
  if (!Object.hasOwn(propertyTypes, type)) notFound();
  const page = propertyTypes[type as keyof typeof propertyTypes];
  return <><Breadcrumbs items={[{ name: 'Jaipur properties', path: '/properties' }, { name: page.name, path: `/property-types/${type}` }]}/>
    <section className="seo-landing-hero"><p className="eyebrow text-gold">Find your kind of home</p><h1 className="editorial">{page.title}.</h1><p>{page.intro}</p><div className="seo-link-row"><Link href="/buy-property-in-jaipur">Buying in Jaipur</Link><Link href="/rent-property-in-jaipur">Renting in Jaipur</Link><Link href="/sell-property-in-jaipur">List a property</Link></div>{page.type === 'Plot' && <ListPropertyButton propertyType="Plot" label="List a plot"/>}</section>
    <Suspense fallback={<p className="mt-8" role="status">Loading Jaipur listings...</p>}><PropertyCollection propertyType={page.type}/></Suspense>
    <section className="seo-guide"><p className="eyebrow text-gold">Compare with confidence</p><h2 className="editorial">Before shortlisting a {page.singular}.</h2><ul>{page.checks.map(check => <li key={check}>{check}</li>)}</ul><details><summary>{page.question}</summary><p>{page.answer}</p></details></section>
    <SeoEnquiry purpose="Buy"/><nav className="seo-topic-links" aria-label="Browse other property types">{Object.entries(propertyTypes).filter(([slug]) => slug !== type).map(([slug, other]) => <Link href={slug === 'plots' ? '/buy-property-in-jaipur?category=plots' : `/property-types/${slug}`} key={slug}>{other.name} in Jaipur</Link>)}</nav>
    <nav className="seo-topic-links" aria-label="Browse Jaipur localities">{Object.entries(areaPages).map(([slug, area]) => <Link href={`/jaipur/${slug}`} key={slug}>{area.name} properties</Link>)}</nav>
  </>;
}
export default function PropertyTypePage(props: Props) {
  return <SeoShell><Suspense fallback={<p className="py-12" role="status">Loading property collection...</p>}><TypeContent {...props}/></Suspense></SeoShell>;
}
