import {discoveryPage} from '@shared/discovery-routes';
import {verifiedPostalOffices} from '@shared/seo-registry';
import { NextResponse, type NextRequest } from 'next/server';
import {propertyPath,resolvePropertyPath} from '@shared/property-url';
export async function proxy(request:NextRequest){
  const response=NextResponse.next(),pathname=request.nextUrl.pathname;
  const dynamic=pathname.startsWith('/properties/')||pathname.startsWith('/jaipur/')||/^\/(?:blog|hi\/guides\/jaipur)\/[^/]+$/.test(pathname);
  if(dynamic){
    const missing=()=>new NextResponse('Page not found',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex, follow'}});
    try{
      const parts=decodeURI(pathname).replace(/\/$/,'').slice(1).split('/');
      const get=async(endpoint:string)=>{const result=await fetch(new URL(endpoint,process.env.BACKEND_URL||'https://api.gdhomes.in'),{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!result.ok)throw Error('Unavailable');return result.json();};
      if(parts[0]==='blog'||parts[0]==='hi'){
        const config=await get('/api/seo-config');const language=parts[0]==='hi'?'hi':'en';if(!config.articles?.some((article:{slug:string;language:string;status:string})=>article.slug===parts.at(-1)&&article.language===language&&article.status==='published'))return missing();
      }else if(parts[0]==='jaipur'&&parts[1]==='pincode'){
        if(parts.length!==3||!verifiedPostalOffices.some(row=>row.code===parts[2]))return missing();
      }else if(parts[0]==='jaipur'&&parts.length===2){
        if(!['properties','buy','rent','property-market'].includes(parts[1])){const config=await get('/api/seo-config');if(!config.locations?.some((row:{slug:string;approved:boolean})=>row.slug===parts[1]&&row.approved))return missing();const url=request.nextUrl.clone();url.pathname='/jaipur/'+parts[1]+'/properties';return NextResponse.redirect(url,301);}
      }else{
        const rows=await get('/api/properties');if(!Array.isArray(rows))throw Error('Unavailable');
        const aliases:Record<string,string>={'vizata-enclave-sanganer-plots':'87e5ac6a-7e35-4ee6-8e26-477f1bd0a821','ds-enclave-diggi-road-plots':'dc1327a6-de4a-4787-a239-d9a2300227fc','golden-city-diggi-road-plots':'172c9780-7026-4044-81da-e84436cb2ef4'};
        const property=resolvePropertyPath(rows,parts[0]==='properties'?[aliases[parts[1]]||parts[1],...parts.slice(2)]:parts);
        if(property){if(property.availability&&property.availability!=='available')return missing();if(propertyPath(property)!==decodeURI(pathname)){const url=request.nextUrl.clone();url.pathname=propertyPath(property);return NextResponse.redirect(url,301);}}
        else{if(parts[0]==='properties')return missing();const config=await get('/api/seo-config');if(!discoveryPage(parts,rows,config))return missing();}
      }
    }catch{return new NextResponse('Property information is temporarily unavailable. Please retry.',{status:503,headers:{'Retry-After':'30','X-Robots-Tag':'noindex, follow'}});}
  }
  if([...request.nextUrl.searchParams.keys()].some(key=>!/^utm_|^(gclid|fbclid|msclkid)$/.test(key)))response.headers.set('X-Robots-Tag','noindex, follow');
  // Existing routes and assets never need a redirect lookup. Only unknown legacy paths do.
  if(pathname==='/'||/^\/(?:api|_next|images|brand|neighbourhoods|properties|jaipur|buy|property|property-types|guides|blog|hi|our-story|connect-with-us|privacy-policy|listing-information-policy|wishlist|sitemaps)(?:\/|$)/.test(pathname)||/\.[a-z0-9]+$/i.test(pathname)||/^\/(?:buy|sell|rent)-property-in-jaipur$/.test(pathname))return response;
  try{
    const result=await fetch(new URL('/api/seo-redirects',process.env.BACKEND_URL||'https://api.gdhomes.in'),{signal:AbortSignal.timeout(1500),cache:'no-store'});
    if(result.ok){const rows:unknown=await result.json();if(Array.isArray(rows)){const redirect=rows.find(item=>item&&item.from===pathname&&typeof item.to==='string');if(redirect&&/^\/(?!\/)[a-z0-9/-]*$/.test(redirect.to)&&redirect.to!==pathname){const url=request.nextUrl.clone();url.pathname=redirect.to;return NextResponse.redirect(url,308);}}}
  }catch{ /* Unknown paths retain normal 404 handling during a backend outage. */ }
  return response;
}
export const config={matcher:['/((?!api|_next/static|_next/image|favicon.ico).*)']};
