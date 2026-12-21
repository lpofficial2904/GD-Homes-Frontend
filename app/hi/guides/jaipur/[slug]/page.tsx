import { Suspense } from 'react';
import { SeoShell } from '../../../../seo-shell';
import { GuideArticle, guideMetadata } from '../../../../guide-article';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){return guideMetadata((await params).slug,'hi');}
async function Content({params}:Props){return <GuideArticle slug={(await params).slug} language="hi"/>;}
export default function Page({params}:Props){return <SeoShell><Suspense fallback={<p role="status">मार्गदर्शिका लोड हो रही है…</p>}><Content params={params}/></Suspense></SeoShell>;}
