'use client';
/* eslint-disable @next/next/no-img-element */
import {responsiveImageProps} from '@/lib/responsive-images';
import { usePublicBusiness } from '@/lib/use-public-business';

/** One original logo asset for every public-facing brand placement. */
export function BrandLogo({ className = '', priority = false }: { className?: string; priority?: boolean }) {
  const business = usePublicBusiness();
  return <img src={business.logoUrl} {...responsiveImageProps(business.logoUrl,priority?'(max-width:760px) 264px, 340px':'96px')} alt={business.logoAlt || business.name} width={1340} height={1170} loading="eager" fetchPriority={priority ? 'high' : 'auto'} decoding="async" className={`brand-logo-image ${className}`}/>;
}
