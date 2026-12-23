import {Suspense} from 'react';
import {PropertyContent as DetailContent,generateMetadata as detailMetadata} from '../../../properties/[...segments]/page';
import {DiscoveryContent,discoveryMetadata} from '../../../discovery-page';
import {SeoShell} from '../../../seo-shell';
type Props={params:Promise<{area:string;route:string[]}>};
function isDiscovery(area:string,route:string[]){return ['properties','buy','rent'].includes(area)||['properties','buy','rent'].includes(route[0]);}
function converted({params}:Props){return {params:params.then(({area,route})=>({segments:['jaipur',area,...route]}))};}
export async function generateMetadata(props:Props){const {area,route}=await props.params;return isDiscovery(area,route)?discoveryMetadata(['jaipur',area,...route]):detailMetadata(converted(props));}
async function Content(props:Props){const {area,route}=await props.params;if(!isDiscovery(area,route))return <DetailContent {...converted(props)}/>;return <DiscoveryContent parts={['jaipur',area,...route]}/>;}
export default function Page(props:Props){return <SeoShell><Suspense fallback={<p className="py-12" role="status">Loading Jaipur properties...</p>}><Content {...props}/></Suspense></SeoShell>;}
