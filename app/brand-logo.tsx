'use client';
/* eslint-disable @next/next/no-img-element */
import {responsiveImageProps} from '@/lib/responsive-images';
import { usePublicBusiness } from '@/lib/use-public-business';

/** One original logo asset for every public-facing brand placement. */
export function BrandLogo({ className = '', priority = false, sizes = '96px' }: { className?: string; priority?: boolean; sizes?: string }) {
  const business = usePublicBusiness();
  return <img src={business.logoUrl} {...responsiveImageProps(business.logoUrl,sizes)} alt={business.logoAlt || business.name} width={1340} height={1170} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" className={`brand-logo-image ${className}`}/>;
}
