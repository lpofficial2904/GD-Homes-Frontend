/* eslint-disable @next/next/no-img-element */

/** One original logo asset for every public-facing brand placement. */
export function BrandLogo({ className = '', priority = false }: { className?: string; priority?: boolean }) {
  return <img src="/brand/gd-homes-logo.png" alt="GD Homes — We plan. We build. We deliver." width={1340} height={1170} loading="eager" fetchPriority={priority ? 'high' : 'auto'} decoding="async" className={`brand-logo-image ${className}`}/>;
}
