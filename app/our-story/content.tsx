'use client';
﻿import Link from 'next/link';

import { usePublicBusiness } from '@/lib/use-public-business';
import { absoluteUrl } from '@/lib/seo';
import { SeoShell, Breadcrumbs, JsonLd } from '../seo-shell';
import { PropertyImage } from '../property-image';
import { PropertyIcon } from '../property-icon';
import styles from '../company-pages.module.css';


const services = [
  { number: '01', title: 'Find a home to buy.', text: 'Explore flats, villas and independent homes. Compare the asking price, layout and locality, and enquire about the property that feels right.', href: '/buy-property-in-jaipur', link: 'Explore homes for sale' },
  { number: '02', title: 'Make your next move.', text: 'Discover rental homes around Jaipur. Share your preferred location, budget and move-in plans so we can understand what you need.', href: '/rent-property-in-jaipur', link: 'Explore rental homes' },
  { number: '03', title: 'Give your property a new chapter.', text: 'List a home or plot you own or are authorised to market. Share clear photographs, property details and your asking price.', href: '/sell-property-in-jaipur', link: 'List your property' },
];
export default function AboutPage() { const business = usePublicBusiness();
  return <SeoShell><div className={styles.page}><Breadcrumbs items={[{ name: 'Our Story', path: '/our-story' }]}/>
    <section className="company-hero company-about-hero"><div><p className="eyebrow text-gold">OUR STORY / ROOTED IN JAIPUR</p><h1 className="editorial">{business.aboutTitle}<br/><em>{business.aboutAccent}</em></h1><p>{business.aboutIntro}</p><div className="company-actions"><Link href="/properties">Discover properties <PropertyIcon name="arrow"/></Link><Link href="/connect-with-us">Talk to GD Homes</Link></div></div><figure className="company-hero-photo"><PropertyImage src={business.aboutImage} alt="A welcoming contemporary living space with natural finishes" width={900} height={1000} sizes="(min-width: 900px) 50vw, 100vw" fetchPriority="high"/><figcaption><span>OUR FOCUS</span><p className="editorial">Jaipur homes.<br/>New possibilities.</p></figcaption></figure></section>
    <div className={styles.identityStrip}><span><PropertyIcon name="pin"/> Rooted in Jaipur</span><span><PropertyIcon name="home"/> Homes, land & new beginnings</span><span><PropertyIcon name="message"/> A personal conversation</span></div>
    <section className="company-story"><div><p className="eyebrow text-gold">A LOCAL PERSPECTIVE</p><h2 className="editorial">{business.aboutStoryTitle}</h2><p className={styles.storySignature}>WE PLAN · WE BUILD · WE DELIVER</p></div><div><p>{business.aboutStoryText}</p><p>{business.aboutStoryDetail}</p><Link href="/buy-property-in-jaipur?category=plots">Explore land and plots <PropertyIcon name="arrow"/></Link></div></section>
    <section className="company-services"><div className="company-section-heading"><p className="eyebrow text-gold">A PLACE FOR EVERY CHAPTER</p><h2 className="editorial">However you move, start here.</h2></div><div className="company-service-grid">{services.map(service => <article key={service.number}><span className="company-service-number">{service.number}</span><h3 className="editorial">{service.title}</h3><p>{service.text}</p><Link href={service.href}>{service.link}<PropertyIcon name="arrow"/></Link></article>)}</div></section>
    <section className="company-values"><div><PropertyIcon name="pin"/><h3>Focused on Jaipur</h3><p>Search Jaipur neighbourhoods and use your location to explore mapped properties nearby.</p></div><div><PropertyIcon name="home"/><h3>Details that matter</h3><p>Compare price, area, property type and the specifications supplied with each listing.</p></div><div><PropertyIcon name="check"/><h3>A clearer conversation</h3><p>Every property enquiry carries its listing reference so your requirements stay connected to the right property.</p></div></section>
    <section className={styles.journey}><div><p className="eyebrow text-gold">FROM A SEARCH TO A SHORTLIST</p><h2 className="editorial">A considered way<br/>to find your place.</h2><p>A little clarity at every step of your property journey.</p></div><ol>{[{ title: 'Tell us what feels right.', text: 'Start with your location, budget and the kind of space you need.' }, { title: 'Explore the possibilities.', text: 'Compare homes and plots, review the details and save your favourites.' }, { title: 'Take the next step.', text: 'Enquire with a property reference to discuss availability and arrange a site visit.' }].map((step, index) => <li key={step.title}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol></section>
    <section className="company-closing"><div><p className="eyebrow">YOUR NEXT CHAPTER STARTS WITH A CONVERSATION</p><h2 className="editorial">Let us hear your plans.</h2><p>Speak with GD Homes in Narayan Vihar, Jaipur.</p></div><Link href="/connect-with-us">Connect With Us <PropertyIcon name="arrow"/></Link></section>
    <p className="company-small-note">Listing details are supplied by advertisers. Please confirm current prices, availability, ownership, approvals and transaction terms before proceeding.</p>
    {absoluteUrl('/') && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'AboutPage', '@id': absoluteUrl('/our-story') + '#page', url: absoluteUrl('/our-story'), name: `${business.storyLabel} | ${business.name}`, about: { '@id': absoluteUrl('/') + '#organization', name: business.name }, inLanguage: 'en-IN' }}/>}
  </div></SeoShell>;
}
