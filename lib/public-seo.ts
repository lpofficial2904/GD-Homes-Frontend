import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import { defaultSeoConfiguration, validateSeoConfiguration } from '@shared/seo-registry';
import { getProperties } from './backend-client';
import { pageMetadata } from './seo';
import { contentEligibility, matchingInventory } from '@shared/seo-policy';
export const getSeoConfiguration=cache(async()=>{
  await connection();
  try{const response=await fetch(new URL('/api/seo-config',process.env.BACKEND_URL||'https://api.gdhomes.in'),{cache:'no-store',signal:AbortSignal.timeout(8000)});if(response.ok)return validateSeoConfiguration(await response.json());}catch{}
  return defaultSeoConfiguration();
});
export const getSeoInventory=cache(()=>getProperties());
export async function managedMetadata(title:string,description:string,path:string,noindex=false,image?:{url:string;alt:string},keywords?:{primaryKeyword?:string;secondaryKeywords?:string[]}){
  const config=await getSeoConfiguration(),override=config.pages.find(page=>page.path===path);
  return pageMetadata(override?.title||title,override?.description||description,path,noindex||Boolean(override?.noindex),image,override?.keyword||keywords?.primaryKeyword,override?.secondaryKeywords??keywords?.secondaryKeywords);
}
export async function localityEligibility(slug:string){
  const config=await getSeoConfiguration(),location=config.locations.find(location=>location.slug===slug&&location.kind!=='pincode'&&location.approved);
  if(!location)return null;
  let inventory;try{inventory=matchingInventory(await getSeoInventory(),{locality:location.name});}catch{return{location,properties:[],score:0,indexable:false,reasons:['Inventory service is unavailable']};}
  const eligibility=contentEligibility({inventoryCount:inventory.length,description:location.description,source:location.source,approved:location.approved,office:slug==='narayan-vihar',threshold:config.threshold});
  return{location,properties:inventory,...eligibility};
}
