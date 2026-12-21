import { propertyPath } from '@shared/property-url';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { curatedLandings, landingInventory } from '@shared/seo-landings';
import { contentEligibility } from '@shared/seo-policy';
import { managedMetadata, getSeoInventory } from '@/lib/public-seo';
import { SeoShell, Breadcrumbs, JsonLd } from '../../../seo-shell';
import { PropertyResults } from '../../../property-results';
import { SeoEnquiry } from '../../../seo-enquiry-section';
import { absoluteUrl } from '@/lib/seo';
type Props={params:Promise<{segments:string[]}>};
async function data(params:Props['params']){const slug=(await params).segments.join('/');const page=curatedLandings.find(page=>page.slug===slug);if(!page)notFound();const properties=landingInventory(await getSeoInventory(),page);return{page,properties,path:`/buy/jaipur/${slug}`};}
export async function generateMetadata({params}:Props){const {page,properties,path}=await data(params);const eligibility=contentEligibility({inventoryCount:properties.length,description:page.intro,source:'GD Homes published property inventory',approved:true});return managedMetadata(page.title,page.intro.slice(0,175),path,!eligibility.indexable);}
async function Content({params}:Props){const {page,properties,path}=await data(params);return <><Breadcrumbs items={[{name:'Buy in Jaipur',path:'/buy-property-in-jaipur'},{name:page.title,path}]}/><section className="seo-managed-hero"><p className="eyebrow text-gold">The Jaipur collection</p><h1 className="editorial">{page.title}</h1><p>{page.intro}</p></section>{properties.length?<PropertyResults properties={properties}/>:<p className="seo-empty">No matching published listings are available. Share your requirements below or explore the main Jaipur collection.</p>}<section className="seo-guide"><h2 className="editorial text-3xl">Compare the actual property.</h2><p>The advertised location, asking price and facilities are supplied with each listing. A project starting price may apply to its smallest plot. Ask for the selected property&apos;s current availability, dimensions, itemised charges and a viewing before making a decision.</p></section><SeoEnquiry purpose="Buy" locality={page.locality||undefined}/>{properties.length>0&&<JsonLd data={{'@context':'https://schema.org','@type':'CollectionPage','@id':absoluteUrl(path)+'#collection',url:absoluteUrl(path),name:page.title,description:page.intro,mainEntity:{'@type':'ItemList',itemListElement:properties.map((property,index)=>({'@type':'ListItem',position:index+1,url:absoluteUrl(propertyPath(property)),name:property.title}))}}}/>}</>;}
export default function Page({params}:Props){return <SeoShell><Suspense fallback={<p role="status">Loading the Jaipur collection…</p>}><Content params={params}/></Suspense></SeoShell>;}
