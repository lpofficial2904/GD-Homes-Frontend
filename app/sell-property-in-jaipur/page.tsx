import { intentPages, pageMetadata } from '@/lib/seo';
import { IntentLanding } from '../intent-page';

const slug = 'sell-property-in-jaipur';
const page = intentPages[slug];
export const metadata = pageMetadata(page.title, page.description, '/' + slug);
export default function Page() { return <IntentLanding intent={slug}/>; }
