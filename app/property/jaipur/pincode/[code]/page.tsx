import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { verifiedPostalOffices, postalSource } from '@shared/seo-registry';
import { matchingInventory } from '@shared/seo-policy';
import { getSeoInventory, managedMetadata } from '@/lib/public-seo';
import { SeoShell, Breadcrumbs } from '../../../../seo-shell';
import { PropertyResults } from '../../../../property-results';
import { SeoEnquiry } from '../../../../seo-enquiry-section';
type Props={params:Promise<{code:string}>};
async function getData(params:Props['params']){const {code}=await params;const postal=verifiedPostalOffices.find(item=>item.code===code);if(!postal)notFound();return{postal,properties:matchingInventory(await getSeoInventory(),{pincode:code})};}
export async function generateMetadata({params}:Props){const{postal,properties}=await getData(params);return managedMetadata(`Property in Jaipur PIN Code ${postal.code}`,`Explore listings explicitly supplied with PIN code ${postal.code}. Check postal-office references, property-specific addresses and enquiry options with GD Homes.`,`/property/jaipur/pincode/${postal.code}`,properties.length===0);}
async function Content({params}:Props){const{postal,properties}=await getData(params);return <><Breadcrumbs items={[{name:'Jaipur properties',path:'/properties'},{name:`PIN ${postal.code}`,path:`/property/jaipur/pincode/${postal.code}`}]}/><section className="seo-managed-hero"><p className="eyebrow text-gold">Postal reference · Jaipur</p><h1 className="editorial">Property in Jaipur {postal.code}.</h1><p>India Post lists {postal.offices.join(', ')} under PIN code {postal.code}. This is a postal-office association, not a verified geographic boundary or a claim that every property in a similarly named locality has this PIN. Only listings whose advertiser explicitly supplied this exact code appear below.</p><a href={postalSource} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">View the India Post postal-office source</a></section>{properties.length?<PropertyResults properties={properties}/>:<div className="seo-empty"><h2 className="editorial text-2xl">No exact-PIN listings are published yet.</h2><p>We do not infer a property&apos;s PIN from its road or locality name. <Link href="/properties" className="underline">Explore all Jaipur listings</Link> or send your requirements.</p></div>}<SeoEnquiry locality={`PIN ${postal.code}`}/></>;}
export default function Page({params}:Props){return <SeoShell><Suspense fallback={<p role="status">Loading postal-code listings…</p>}><Content params={params}/></Suspense></SeoShell>;}
