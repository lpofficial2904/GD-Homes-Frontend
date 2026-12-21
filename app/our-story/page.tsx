import { managedMetadata } from '@/lib/public-seo';
import Content from './content';
export async function generateMetadata() { return managedMetadata('Our Story', 'Get to know GD Homes, your Jaipur property platform for buying, selling, renting and exploring residential plots. Meet your next move with a local focus.', '/our-story'); }
export default function Page() { return <Content/>; }
