'use client';
﻿import Link from 'next/link';
import { usePublicBusiness } from '@/lib/use-public-business';
import { PropertyEnquiry } from './property-actions';

export function SeoEnquiry({ purpose, locality }: { purpose?: 'Buy' | 'Sell' | 'Rent'; locality?: string }) {
  const context = purpose === 'Sell' ? 'selling a property' : purpose === 'Rent' ? 'renting a home' : 'buying a property';
  const business = usePublicBusiness();
  return <section id="jaipur-enquiry" className="seo-enquiry-section" aria-labelledby="jaipur-enquiry-heading"><div><p className="eyebrow text-gold">YOUR JAIPUR PROPERTY ENQUIRY</p><h2 id="jaipur-enquiry-heading" className="editorial">Let’s talk about {context}{locality ? ` in ${locality}` : ' in Jaipur'}.</h2><p>Share your preferred locality, property type and budget. The GD Homes team can discuss current listings, asking prices and site-visit options. Owners can share their property details to discuss a sale or rental listing.</p><div className="seo-contact-actions"><a href={`tel:${business.phone}`}>Call GD Homes</a><a href={`https://wa.me/${business.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello GD Homes, I would like help with ${context}${locality ? ` in ${locality}` : ' in Jaipur'}.`)}`} target="_blank" rel="noopener noreferrer">WhatsApp enquiry</a></div><address><strong>Visit GD Homes in Narayan Vihar</strong><p>{business.address}</p><a href={business.mapsUrl} target="_blank" rel="noopener noreferrer">Get office directions ↗</a></address><Link href="/connect-with-us">Contact and enquiry details →</Link></div><PropertyEnquiry purpose={purpose} formId="jaipur-seo-enquiry-form"/></section>;
}
