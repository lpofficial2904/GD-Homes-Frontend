import {discoveryPage,discoveryPaths} from '@shared/discovery-routes';
import { propertyPath } from '@shared/property-url';
import 'server-only';
import { staticSeoPaths, absoluteUrl, indexingEnabled } from './seo';
import { getSeoConfiguration, getSeoInventory } from './public-seo';
import { askingStatistics, matchingInventory, publicInventory } from '@shared/seo-policy';
import { verifiedPostalOffices } from '@shared/seo-registry';
import { curatedLandings, landingInventory } from '@shared/seo-landings';
import { propertyTypes } from '@shared/property-types';
export type SitemapEntry={path:string;lastmod?:string;images?:string[]};
export const xmlEscape=(value:string)=>value.replace(/[<>&"']/g,char=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[char]!));
export async function sitemapGroups(){
  if(!indexingEnabled)return{};
  const config=await getSeoConfiguration(),properties=publicInventory(await getSeoInventory());
  const blocked=new Set(config.pages.filter(page=>page.noindex).map(page=>page.path));
  const groups:Record<string,SitemapEntry[]>={static:staticSeoPaths.filter(path=>!path.startsWith('/jaipur/')&&!['/properties','/buy-property-in-jaipur','/rent-property-in-jaipur'].includes(path)&&!path.startsWith('/property-types/')).map(path=>({path})),localities:[],properties:[],guides:[{path:'/blog'}],buy:[],pincodes:[]};
  groups.static.push({path:'/listing-information-policy'});if(askingStatistics(properties).some(row=>row.sufficient))groups.static.push({path:'/jaipur/property-market'});
  groups.discovery=discoveryPaths(properties,config).filter(page=>page&&(!page.location||page.category||page.purpose)).map(page=>({path:page!.path}));
  for(const location of config.locations){const eligibility=discoveryPage(['jaipur',location.slug,'properties'],properties,config);if(eligibility?.indexable)groups.localities.push({path:`/jaipur/${location.slug}/properties`});}
  for(const property of properties.filter(property=>!property.seo?.noindex)){const modified=property.updatedAt||property.createdAt;groups.properties.push({path:propertyPath(property),...(modified&&Number.isFinite(Date.parse(modified))?{lastmod:new Date(modified).toISOString()}:{}),images:[...new Set([property.image,...(property.details?.photos||[])].filter(Boolean))]});}
  for(const page of curatedLandings)if(landingInventory(properties,page).length)groups.buy.push({path:`/buy/jaipur/${page.slug}`});
  for(const postal of verifiedPostalOffices)if(matchingInventory(properties,{pincode:postal.code}).length)groups.pincodes.push({path:`/jaipur/pincode/${postal.code}`});
  for(const article of config.articles)if(article.status==='published')groups.guides.push({path:`${article.language==='hi'?'/hi/guides/jaipur':'/blog'}/${article.slug}`,...(article.updatedAt&&Number.isFinite(Date.parse(article.updatedAt))?{lastmod:new Date(article.updatedAt).toISOString()}:{} )});
  for(const group of Object.keys(groups))groups[group]=groups[group].filter(item=>!blocked.has(item.path));
  groups.static=groups.static.filter(item=>{const slug=item.path.split('/property-types/')[1];return !slug||!Object.hasOwn(propertyTypes,slug)||matchingInventory(properties,{type:propertyTypes[slug as keyof typeof propertyTypes].type}).length>0;});
  return Object.fromEntries(Object.entries(groups).filter(([,items])=>items.length));
}
export function sitemapXml(entries:SitemapEntry[]){return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+entries.map(entry=>`<url><loc>${xmlEscape(absoluteUrl(entry.path)!)}</loc>${entry.lastmod?`<lastmod>${entry.lastmod}</lastmod>`:''}${(entry.images||[]).map(image=>`<image:image><image:loc>${xmlEscape(absoluteUrl(image)||image)}</image:loc></image:image>`).join('')}</url>`).join('')+'</urlset>';}
