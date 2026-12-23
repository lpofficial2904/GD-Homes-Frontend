'use client';
﻿import Link from 'next/link';

import { usePublicBusiness } from '@/lib/use-public-business';
import { absoluteUrl } from '@/lib/seo';
import { SeoShell, Breadcrumbs, JsonLd } from '../seo-shell';
import { PropertyImage } from '../property-image';
import { PropertyIcon } from '../property-icon';
import styles from '../company-pages.module.css';
import {WebsiteServices} from '../website-services';


export default function AboutPage() { const business = usePublicBusiness();
  return <SeoShell><div className={styles.page}><Breadcrumbs items={[{ name: 'Our Story', path: '/our-story' }]}/>
    <section className="company-hero company-about-hero"><div><p className="eyebrow text-gold">{business.aboutEyebrow}</p><h1 className="editorial">{business.aboutTitle}<br/><em>{business.aboutAccent}</em></h1><p>{business.aboutIntro}</p><div className="company-actions"><Link href="/properties">Discover properties <PropertyIcon name="arrow"/></Link><Link href="/connect-with-us">Talk to GD Homes</Link></div></div><figure className="company-hero-photo"><PropertyImage src={business.aboutImage} alt={business.aboutImageAlt} width={900} height={1000} sizes="(min-width: 900px) 50vw, 100vw" fetchPriority="high"/><figcaption><span>OUR FOCUS</span><p className="editorial">{business.aboutPhotoTitle}</p></figcaption></figure></section>
    <div className={styles.identityStrip}><span><PropertyIcon name="pin"/> {business.aboutIdentityOne}</span><span><PropertyIcon name="home"/> {business.aboutIdentityTwo}</span><span><PropertyIcon name="message"/> {business.aboutIdentityThree}</span></div>
    <section className="company-story"><div><p className="eyebrow text-gold">A LOCAL PERSPECTIVE</p><h2 className="editorial">{business.aboutStoryTitle}</h2><p className={styles.storySignature}>{business.tagline}</p></div><div><p>{business.aboutStoryText}</p><p>{business.aboutStoryDetail}</p><Link href="/buy-property-in-jaipur?category=plots">Explore land and plots <PropertyIcon name="arrow"/></Link></div></section>
    <section className="company-services"><div className="company-section-heading"><p className="eyebrow text-gold">{business.servicesEyebrow}</p><h2 className="editorial">{business.servicesTitle}</h2></div><WebsiteServices variant="about"/></section>
    <section className="company-values"><div><PropertyIcon name="pin"/><h3>{business.aboutValueOneTitle}</h3><p>{business.aboutValueOneText}</p></div><div><PropertyIcon name="home"/><h3>{business.aboutValueTwoTitle}</h3><p>{business.aboutValueTwoText}</p></div><div><PropertyIcon name="check"/><h3>{business.aboutValueThreeTitle}</h3><p>{business.aboutValueThreeText}</p></div></section>
    <section className={styles.journey}><div><p className="eyebrow text-gold">{business.aboutJourneyEyebrow}</p><h2 className="editorial">{business.aboutJourneyTitle}</h2><p>{business.aboutJourneyIntro}</p></div><ol>{[{ title: business.aboutStepOneTitle, text: business.aboutStepOneText }, { title: business.aboutStepTwoTitle, text: business.aboutStepTwoText }, { title: business.aboutStepThreeTitle, text: business.aboutStepThreeText }].map((step, index) => <li key={index}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol></section>
    <section className="company-closing"><div><p className="eyebrow">YOUR NEXT CHAPTER STARTS WITH A CONVERSATION</p><h2 className="editorial">{business.aboutClosingTitle}</h2><p>{business.aboutClosingText}</p></div><Link href="/connect-with-us">Connect With Us <PropertyIcon name="arrow"/></Link></section>
    <p className="company-small-note">Listing details are supplied by advertisers. Please confirm current prices, availability, ownership, approvals and transaction terms before proceeding.</p>
    {absoluteUrl('/') && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'AboutPage', '@id': absoluteUrl('/our-story') + '#page', url: absoluteUrl('/our-story'), name: `${business.storyLabel} | ${business.name}`, about: { '@id': absoluteUrl('/') + '#organization', name: business.name }, inLanguage: 'en-IN' }}/>}
  </div></SeoShell>;
}
