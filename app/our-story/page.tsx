import { Suspense } from 'react';
import { DynamicMetadata } from '../dynamic-metadata';
import { managedMetadata } from '@/lib/public-seo';
import Content from './content';
export async function generateMetadata() { return managedMetadata('Our Story | Jaipur Property Buying, Selling & Renting', 'Meet GD Homes, a Jaipur property listing platform. Explore homes and plots for sale, discuss rental requirements or list your authorised property.', '/our-story'); }
export default function Page() { return <><Content/><Suspense fallback={null}><DynamicMetadata/></Suspense></>; }
