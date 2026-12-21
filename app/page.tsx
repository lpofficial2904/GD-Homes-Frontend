import { SeoDiscovery } from './seo-discovery';
﻿import Home from './home';
import { SeoHomeContent } from './seo-shell';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { getProperties } from '@/lib/backend-client';
import { seedProperties } from '@shared/properties';
import { isJaipurCity } from '@shared/service-area';
async function HomepageContent() {
 await connection();
 let initialProperties = seedProperties;
 let initialError = '';
 try { initialProperties = (await getProperties()).filter(property => isJaipurCity(property.city)); }
 catch { initialError = 'Saved listings could not be loaded. Showing clearly marked samples. Refresh to retry.'; }
 return <Home initialProperties={initialProperties} initialError={initialError} seoContent={<><SeoHomeContent/><SeoDiscovery/></>}/>;
}
export default function Page() {
 return <Suspense fallback={<div className="flex min-h-[70vh] items-center justify-center bg-cream px-6 text-center"><p role="status" className="editorial text-3xl text-navy">Finding your next address in Jaipur...</p></div>}><HomepageContent/></Suspense>;
}
