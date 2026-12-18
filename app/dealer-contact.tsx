import { companyEmail } from '@shared/company-contact';
import type { Property } from '@shared/properties';
import { BrandLogo } from './brand-logo';
import { PropertyContactButtons } from './property-contact-buttons';

export function DealerContact({ dealer, title }: { dealer: NonNullable<Property['dealer']>; title: string }) {
  return <section className="dealer-contact" aria-labelledby="dealer-contact-title"><div className="dealer-contact-heading"><span className="dealer-brand-avatar"><BrandLogo/></span><div><p className="eyebrow">Your property contact</p><h2 id="dealer-contact-title">{dealer.name}</h2>{dealer.company && dealer.company !== dealer.name && <p>{dealer.company}</p>}</div></div><p className="dealer-contact-intro">Speak directly about availability, pricing and a site visit.</p>{dealer.address && <p className="dealer-contact-address">{dealer.address}</p>}<PropertyContactButtons dealer={dealer} title={title}/>{companyEmail && <a className="dealer-email" href={`mailto:${dealer.email}?subject=${encodeURIComponent(`Enquiry: ${title}`)}`}>{dealer.email}</a>}</section>;
}
