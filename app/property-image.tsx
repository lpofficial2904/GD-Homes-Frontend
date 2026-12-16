'use client';
/* eslint-disable @next/next/no-img-element */
import { useState, type ImgHTMLAttributes } from 'react';
import { responsiveImageProps } from '@/lib/responsive-images';

export function PropertyImage({ src, alt, sizes = '100vw', ...props }: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'onError'> & { src: string; alt: string }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const failed = failedSource === src;
  return <img {...props} {...(!failed ? responsiveImageProps(src, sizes) : {})} src={failed ? '/images/property-unavailable.svg' : src} alt={failed ? `${alt} - photo unavailable` : alt} onError={() => { if (!failed) setFailedSource(src); }}/>;
}
