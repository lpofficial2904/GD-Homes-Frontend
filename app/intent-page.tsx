import { Suspense } from 'react';
import Link from 'next/link';
import { intentPages } from '@/lib/seo';
import { SeoShell, Breadcrumbs, SeoBrowseLinks } from './seo-shell';
import { PropertyCollection } from './property-collection';
import { intentGuidance } from '@/lib/seo-content';
import { absoluteUrl } from '@/lib/seo';
import { JsonLd } from './seo-shell';
import { SeoEnquiry } from './seo-enquiry-section';
import { ListPropertyButton } from './property-actions';

export function IntentLanding({ intent }: { intent: keyof typeof intentPages }) {
  const page = intentPages[intent as keyof typeof intentPages];
  const guidance = intentGuidance[intent];
  const faqs = [...page.faqs, ...guidance.faqs];
  const introduction = <section className="mt-8 rounded-2xl bg-[#f5f9ff] px-6 py-10 sm:px-10"><p className="eyebrow text-gold">Exclusively Jaipur</p><h1 className="editorial mt-4 max-w-3xl text-4xl leading-tight sm:text-5xl">{page.heading}</h1><p className="mt-6 max-w-3xl text-base leading-8 text-[#516a83]">{page.intro}</p>{page.purpose === 'Sell' ? <ListPropertyButton purpose="Buy" label="List a property for sale"/> : <Link href="#page-property-results" className="mt-6 inline-block rounded-lg bg-brand px-6 py-3.5 text-sm font-semibold text-white">{page.purpose === 'Rent' ? 'Explore rental homes by location and budget' : 'Explore homes and plots by location and budget'}</Link>}{page.purpose === 'Rent' && <div><ListPropertyButton purpose="Rent" label="List a property for rent"/></div>}</section>;
  const collection = page.purpose !== 'Sell' && <Suspense fallback={<p className="mt-8 text-sm text-slate-500">Loading Jaipur listings…</p>}><PropertyCollection purpose={page.purpose} excludePlots={page.purpose === 'Rent'} buyerCategories={page.purpose === 'Buy'}/></Suspense>;
  return <SeoShell><Breadcrumbs items={[{ name: `${page.purpose} property in Jaipur`, path: `/${intent}` }]}/>{page.purpose === 'Buy' && collection}{introduction}{page.purpose !== 'Buy' && collection}<section className="seo-intent-guidance" aria-label="Jaipur property guidance">{guidance.sections.map(section => <article key={section.title}><h2 className="editorial">{section.title}</h2><p>{section.text}</p></article>)}</section><section className="mt-14 max-w-3xl"><h2 className="editorial text-3xl">{page.guideTitle}</h2><ul className="mt-5 space-y-4">{page.guide.map(item => <li key={item} className="border-l-2 border-gold/40 pl-5 text-base leading-8 text-slate-500">{item}</li>)}</ul></section><section className="mt-12 max-w-3xl"><h2 className="editorial text-3xl">Questions about {page.purpose === 'Rent' ? 'renting' : page.purpose === 'Buy' ? 'buying' : 'selling'} in Jaipur</h2><div className="mt-5 space-y-3">{faqs.map(faq => <details key={faq.q} className="rounded-xl border border-[#dce7f5] bg-white px-5 py-4"><summary className="cursor-pointer text-base font-medium">{faq.q}</summary><p className="mt-3 text-sm leading-7 text-slate-500">{faq.a}</p></details>)}</div></section><SeoEnquiry purpose={page.purpose}/>{absoluteUrl('/') && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebPage', '@id': absoluteUrl('/' + intent) + '#page', name: page.title, description: page.description, url: absoluteUrl('/' + intent), inLanguage: 'en-IN', about: { '@type': 'Service', name: page.purpose === 'Buy' ? 'Jaipur property buying enquiries' : page.purpose === 'Rent' ? 'Jaipur rental property enquiries' : 'Jaipur property sale listings', areaServed: { '@type': 'City', name: 'Jaipur' }, provider: { '@id': absoluteUrl('/') + '#organization' } } }}/>}<SeoBrowseLinks/></SeoShell>;
}
