'use client';
import Link from 'next/link';
import {usePublicBusiness} from '@/lib/use-public-business';
import {parseWebsiteServices,parseWebsiteFaqs,defaultWebsiteServices,defaultWebsiteFaqs} from '@shared/website-content';
import {PropertyIcon} from './property-icon';
export function WebsiteServices({variant='home'}:{variant?:'home'|'about'}){
 const business=usePublicBusiness();let services=defaultWebsiteServices;
 try{services=parseWebsiteServices(business.servicesJson);}catch{}
 return <div className={variant==='about'?'company-service-grid':'seo-service-grid'}>{services.filter(service=>service.enabled).map((service,index)=><article key={service.id}>{variant==='about'?<span className="company-service-number">{String(index+1).padStart(2,'0')}</span>:<span className="eyebrow text-gold">{service.label}</span>}<h3 className="editorial">{service.title}</h3><p>{service.text}</p><Link href={service.href}>{service.link}<PropertyIcon name="arrow"/></Link></article>)}</div>;
}
export function WebsiteFaqs(){const business=usePublicBusiness();let faqs=defaultWebsiteFaqs;try{faqs=parseWebsiteFaqs(business.faqsJson);}catch{}return <div>{faqs.map(faq=><details key={faq.id}><summary>{faq.q}</summary><p>{faq.a}</p></details>)}</div>;}
