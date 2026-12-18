'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import { responsiveImageProps } from '@/lib/responsive-images';
import { PropertyIcon } from './property-icon';
import { PropertyImageViewer } from './property-image-viewer';

export function PropertyGallery({ images, title, type, locality, sample }: { images: string[]; title: string; type: string; locality: string; sample: boolean }) {
  const [active, setActive] = useState(0);
  const [viewer, setViewer] = useState(false);
  const [failed, setFailed] = useState('');
  const source = images[active];
  const graphic = type === 'Plot' || source.includes('/vizata-enclave/layout.') || source.includes('/vizata-enclave/cover.svg') || source.includes('/ds-enclave/') || source.includes('/golden-city/');
  return <div className="property-gallery property-gallery-premium"><div className="gallery-topline"><span><span className="gallery-status-dot"/>{type} collection</span><span>{graphic ? 'Project presentation' : 'Property gallery'}</span></div><figure className={`property-photo${graphic ? ' property-layout-photo' : ''}`}>
    {failed === source ? <div className="property-photo-unavailable" role="img" aria-label={`${title}: photo unavailable`}><PropertyIcon name="home"/><span>This photo could not be loaded.</span></div> : <button type="button" className="property-gallery-open" onClick={() => setViewer(true)} aria-label={`Open full-size image ${active + 1} of ${title}`}><img {...responsiveImageProps(source, '(min-width: 1280px) 1216px, 100vw')} src={source} alt={`${title}, ${type} in ${locality}, Jaipur - photo ${active + 1}`} width={1400} height={800} fetchPriority={active === 0 ? 'high' : 'auto'} onError={() => setFailed(source)}/><span className="gallery-expand-hint">View full image</span></button>}
    <div className="property-photo-tags"><span>{type}</span>{sample && <span>Sample property</span>}</div>
    {images.length > 1 && <div className="property-gallery-arrows"><button type="button" aria-label="Previous property photo" onClick={() => setActive(value => (value - 1 + images.length) % images.length)}><PropertyIcon name="arrow"/></button><button type="button" aria-label="Next property photo" onClick={() => setActive(value => (value + 1) % images.length)}><PropertyIcon name="arrow"/></button></div>}
    <figcaption><span className="gallery-location"><PropertyIcon name="pin"/>{locality}, Jaipur</span><span className="gallery-counter">{String(active + 1).padStart(2, '0')} <i>/</i> {String(images.length).padStart(2, '0')}</span></figcaption>
  </figure><div className="gallery-bottomline"><span>{graphic ? 'Project cover & layout' : 'A closer look at your next address'}</span><span>{images.length} {images.length === 1 ? 'image' : 'images'}</span></div>{images.length > 1 && <div className="property-gallery-thumbnails" aria-label="Property photos">{images.map((image, index) => <button type="button" key={image} aria-label={`Show property photo ${index + 1}`} aria-pressed={active === index} onClick={() => setActive(index)}><img src={image} alt="" aria-hidden="true" width={160} height={100} loading="lazy" {...responsiveImageProps(image, '100px')}/></button>)}</div>}{viewer && <PropertyImageViewer images={images} initial={active} title={title} onClose={() => setViewer(false)}/>}</div>;
}
