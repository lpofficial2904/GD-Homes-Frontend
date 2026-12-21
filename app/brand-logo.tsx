'use client';
/* eslint-disable @next/next/no-img-element */
import { usePublicBusiness } from '@/lib/use-public-business';

/** One original logo asset for every public-facing brand placement. */
export function BrandLogo({ className = '', priority = false }: { className?: string; priority?: boolean }) {
  const business = usePublicBusiness();
  return <img src={business.logoUrl} alt={business.logoAlt || business.name} width={1340} height={1170} loading="eager" fetchPriority={priority ? 'high' : 'auto'} decoding="async" className={`brand-logo-image ${className}`}/>;
}
