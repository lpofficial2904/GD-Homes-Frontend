import { Suspense } from 'react';
import { DynamicMetadata } from '../dynamic-metadata';
import { managedMetadata } from '@/lib/public-seo';
import { intentPages } from '@/lib/seo';
import { IntentLanding } from '../intent-page';

const slug = 'sell-property-in-jaipur';
const page = intentPages[slug];
export async function generateMetadata() { return managedMetadata(page.title, page.description, '/' + slug); }
export default function Page() { return <><IntentLanding intent={slug}/><Suspense fallback={null}><DynamicMetadata/></Suspense></>; }
