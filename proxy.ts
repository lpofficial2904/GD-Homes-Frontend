import { NextResponse, type NextRequest } from 'next/server';
export async function proxy(request:NextRequest){
  const response=NextResponse.next(),pathname=request.nextUrl.pathname;
  if([...request.nextUrl.searchParams.keys()].some(key=>!/^utm_|^(gclid|fbclid|msclkid)$/.test(key)))response.headers.set('X-Robots-Tag','noindex, follow');
  // Existing routes and assets never need a redirect lookup. Only unknown legacy paths do.
  if(pathname==='/'||/^\/(?:api|_next|images|brand|neighbourhoods|properties|jaipur|buy|property|property-types|guides|hi|our-story|connect-with-us|privacy-policy|listing-information-policy|wishlist|sitemaps)(?:\/|$)/.test(pathname)||/\.[a-z0-9]+$/i.test(pathname)||/^\/(?:buy|sell|rent)-property-in-jaipur$/.test(pathname))return response;
  try{
    const result=await fetch(new URL('/api/seo-redirects',process.env.BACKEND_URL||'https://api.gdhomes.in'),{signal:AbortSignal.timeout(1500),cache:'no-store'});
    if(result.ok){const rows:unknown=await result.json();if(Array.isArray(rows)){const redirect=rows.find(item=>item&&item.from===pathname&&typeof item.to==='string');if(redirect&&/^\/(?!\/)[a-z0-9/-]*$/.test(redirect.to)&&redirect.to!==pathname){const url=request.nextUrl.clone();url.pathname=redirect.to;return NextResponse.redirect(url,308);}}}
  }catch{ /* Unknown paths retain normal 404 handling during a backend outage. */ }
  return response;
}
export const config={matcher:['/((?!api|_next/static|_next/image|favicon.ico).*)']};
