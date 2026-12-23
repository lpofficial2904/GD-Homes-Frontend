import {discoveryDescription} from '@/lib/discovery-description';
import {PropertySearchGuide} from './property-search-guide';
import {matchingInventory} from '@shared/seo-policy';
import {cache} from 'react';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {discoveryPage,discoveryTypes} from '@shared/discovery-routes';
import {propertyPath} from '@shared/property-url';
import {getSeoConfiguration,getSeoInventory,managedMetadata} from '@/lib/public-seo';
import {absoluteUrl} from '@/lib/seo';
import {Breadcrumbs,JsonLd} from './seo-shell';
import {LocalityInsights} from './seo-discovery';
import {PropertyResults} from './property-results';
import {SeoEnquiry} from './seo-enquiry-section';
const data=cache(async(key:string)=>{const config=await getSeoConfiguration();const page=discoveryPage(key.split('/'),await getSeoInventory(),config);if(!page)notFound();const override=config.pages.find(row=>row.path===page.path);return {...page,heading:override?.heading||page.title,intro:override?.intro||page.intro};});
export async function discoveryMetadata(parts:string[]){const page=await data(parts.join('/'));return managedMetadata(page.title,discoveryDescription(page),page.path,!page.indexable);}
export async function DiscoveryContent({parts}:{parts:string[]}){
 const page=await data(parts.join('/'));
 const scope=matchingInventory(await getSeoInventory(),{locality:page.location?.name});
 return <><Breadcrumbs items={[{name:'Jaipur',path:'/jaipur/properties'},...(page.location?[{name:page.location.name,path:`/jaipur/${page.location.slug}/properties`}]:[]),{name:page.title,path:page.path}]}/><section className="seo-managed-hero"><p className="eyebrow text-gold">The Jaipur collection</p><h1 className="editorial">{page.heading}</h1><p>{page.intro}</p></section><nav className="seo-topic-links" aria-label="Choose a property category">{['buy','rent'].filter(intent=>scope.some(property=>property.purpose===(intent==='buy'?'Buy':'Rent'))).map(intent=><Link key={intent} href={`/jaipur/${page.location?page.location.slug+'/':''}${intent}`}>{intent==='buy'?'For sale':'For rent'}</Link>)}{Object.entries(discoveryTypes).filter(([,type])=>scope.some(property=>property.type===type.type&&property.purpose===(page.purpose||'Buy'))).map(([slug,type])=><Link key={slug} href={`/jaipur/${page.location?page.location.slug+'/':''}${page.purpose==='Rent'?'rent':'buy'}/${slug}`}>{type.label}</Link>)}</nav><PropertyResults properties={page.inventory}/><PropertySearchGuide purpose={page.purpose} category={page.category} locality={page.location?.name} count={page.inventory.length}/>{page.location&&<><LocalityInsights location={page.location} properties={page.inventory}/><section className="seo-guide"><h2 className="editorial text-3xl">Questions about property in {page.location.name}</h2><h3>What is available in this collection?</h3><p>{page.inventory.length} currently published listing{page.inventory.length===1?'':'s'} match this page. Each property shows its supplied asking amount and measurement. Availability must be confirmed with GD Homes before visiting.</p><h3>Does the locality name confirm the exact address?</h3><p>No. Check the individual project or building, supplied map pin and approach road. Properties without an actual saved pin cannot be reliably ordered by distance.</p><h3>How should I compare the quoted price?</h3><p>Compare the same property type, measurement unit and furnishing condition. Plot rates per gaj are different from total plot prices. Enquire about the selected size and additional charges; these figures are asking prices, not verified transaction values.</p></section></>}<SeoEnquiry purpose={page.purpose} locality={page.location?.name}/><JsonLd data={{'@context':'https://schema.org','@type':'CollectionPage',name:page.title,url:absoluteUrl(page.path),mainEntity:{'@type':'ItemList',itemListElement:page.inventory.map((property,index)=>({'@type':'ListItem',position:index+1,name:property.title,url:absoluteUrl(propertyPath(property))}))}}}/></>;
}
