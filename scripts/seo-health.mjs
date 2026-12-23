// Bounded, read-only crawl. Does not submit forms, authenticate or access customer records.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const base=new URL(process.argv[2]||'http://localhost:3100'),canonical=new URL(process.argv[3]||'https://gdhomes.in');
const output=process.argv[4]||'../reports/seo/health-latest.json';
const queue=new Set(['/','/our-story','/connect-with-us','/privacy-policy','/guides/jaipur','/listing-information-policy']);
const pages=[],issues=[],sitemapUrls=new Set(),titles=new Map(),descriptions=new Map();
const decode=value=>value.replaceAll('&amp;','&').replaceAll('&quot;','"');
const attr=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([,key,value])=>[key,decode(value)]));
const issue=(severity,page,message)=>issues.push({severity,page,message});
async function fetchText(url){const start=performance.now();const response=await fetch(url,{signal:AbortSignal.timeout(20000)});return{response,body:await response.text(),ms:Math.round(performance.now()-start)};}
async function sitemap(file,depth=0){if(depth>2)throw new Error('Sitemap nesting limit');const{response,body}=await fetchText(new URL(file,base));if(!response.ok){issue('High',file,'Sitemap request failed');return;}const urls=[...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>decode(url));for(const url of urls){const parsed=new URL(url);if(parsed.origin!==canonical.origin){issue('High',file,'Sitemap contains another origin');continue;}if(body.includes('<sitemapindex'))await sitemap(parsed.pathname,depth+1);else{sitemapUrls.add(parsed.pathname);queue.add(parsed.pathname);}}}
try{await sitemap('/sitemap.xml');}catch(error){issue('High','/sitemap.xml',error.message);}
for(const current of queue){
 if(pages.length>=200){issue('Medium',current,'Crawl capped at 200 pages');break;}
 try{
  const{response,body,ms}=await fetchText(new URL(current,base));const finalPath=new URL(response.url).pathname;
  if(pages.some(page=>page.path===finalPath))continue;
  const tags=[...body.matchAll(/<(?:meta|link)\b[^>]*>/g)].map(([tag])=>attr(tag));
  const title=decode(body.match(/<title>([^<]*)<\/title>/)?.[1]||''),description=tags.find(tag=>tag.name==='description')?.content||'',robots=tags.find(tag=>tag.name==='robots')?.content||'',url=tags.find(tag=>tag.rel==='canonical')?.href;
  const noindex=/noindex/i.test(robots+' '+(response.headers.get('x-robots-tag')||''));
  const keywordText=tags.find(tag=>tag.name==='keywords')?.content||'';
  const keywords=keywordText.split(',').map(value=>value.trim()).filter(Boolean);
  const primaryKeyword=keywords.find(keyword=>keyword.toLowerCase()!=='gd homes')||null;
  const links=[];
  for(const[,href]of body.matchAll(/<a\b[^>]*href="([^"]+)"/g)){const link=new URL(decode(href),base);if(![base.origin,canonical.origin].includes(link.origin)||link.pathname.startsWith('/api/')||/\.[a-z0-9]+$/i.test(link.pathname))continue;links.push(link.pathname);queue.add(link.pathname);}
  pages.push({path:finalPath,status:response.status,title,description,canonical:url,noindex,htmlBytes:Buffer.byteLength(body),requestMs:ms,keywords,primaryKeyword,secondaryKeywords:keywords.filter(keyword=>keyword!==primaryKeyword&&keyword.toLowerCase()!=='gd homes'),keywordMappingSource:keywordText?'Observed HTML meta keywords (not ranking data)':'No HTML keyword tag observed',links:[...new Set(links)]});
  if(response.status!==200){issue('High',current,`HTTP ${response.status}`);continue;}
  if(!title||/page not found|404/i.test(title))issue('High',current,'Missing title or soft 404');
  if((body.match(/<title>/g)||[]).length!==1)issue('High',current,'Expected one title tag');
  if(tags.filter(tag=>tag.name==='description').length!==1)issue('High',current,'Expected one description tag');
  if(tags.filter(tag=>tag.rel==='canonical').length!==1)issue('High',current,'Expected one canonical tag');
  if(!noindex&&!tags.some(tag=>tag.property==='og:title'))issue('Medium',current,'Missing Open Graph title');
  if(!noindex&&!tags.some(tag=>tag.name==='twitter:card'))issue('Medium',current,'Missing Twitter card');
  if(!description||description.length<40)issue('Medium',current,'Missing or short description');
  if((body.match(/<h1(?:\s|>)/g)||[]).length!==1)issue('High',current,'Expected exactly one H1');
  let normalizedCanonical;try{normalizedCanonical=new URL(url).href;}catch{}
  if(normalizedCanonical!==new URL(finalPath,canonical).href)issue('High',current,'Canonical does not match final URL');
  if(sitemapUrls.has(finalPath)&&noindex)issue('High',current,'Noindex URL is present in sitemap');
  if(titles.has(title))issue('Medium',current,'Duplicate title: '+titles.get(title));else titles.set(title,current);
  if(descriptions.has(description))issue('Medium',current,'Duplicate description: '+descriptions.get(description));else descriptions.set(description,current);
  for(const[,json]of body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g))try{JSON.parse(json);}catch{issue('High',current,'Invalid JSON-LD');}
  for(const[tag]of body.matchAll(/<img\b[^>]*>/g))if(!Object.hasOwn(attr(tag),'alt'))issue('Medium',current,'Image has no alt attribute');
 }catch(error){issue('High',current,error.message);}
}
const inbound=new Set(pages.flatMap(page=>page.links));for(const url of sitemapUrls)if(url!=='/'&&!inbound.has(url))issue('Medium',url,'Sitemap URL has no observed internal link');
try{const{response}=await fetchText(new URL('/seo-definitely-missing-route',base));if(response.status!==404)issue('High','/seo-definitely-missing-route','Unknown route did not return 404');}catch(error){issue('High','/seo-definitely-missing-route',error.message);}
const report={generatedAt:new Date().toISOString(),base:base.origin,canonical:canonical.origin,method:'Bounded sequential public HTML crawl; request timings are not field Core Web Vitals',pages:pages.map(page=>({...page,detectedIssues:issues.filter(issue=>issue.page===page.path)})),sitemapUrls:[...sitemapUrls],issues};
await mkdir(path.dirname(output),{recursive:true});await writeFile(output,JSON.stringify(report,null,2));console.log(JSON.stringify({pages:pages.length,sitemapUrls:sitemapUrls.size,issues:issues.length,report:output}));
if(issues.some(issue=>['Critical','High'].includes(issue.severity)))process.exitCode=1;
