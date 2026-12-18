'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useId, useRef, useState } from 'react';

export function PropertyImageViewer({ images, initial, title, onClose }: { images: string[]; initial: number; title: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const heading = useId();
  const [active, setActive] = useState(initial);
  const [zoom, setZoom] = useState(1);
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const [space, setSpace] = useState({ width: 0, height: 0 });
  const [failed, setFailed] = useState(false);
  const fit = natural.width && space.width ? Math.min(space.width / natural.width, space.height / natural.height, 1) : 0;

  useEffect(() => {
    const element = dialog.current!;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    const observer = new ResizeObserver(([entry]) => setSpace({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(viewport.current!);
    return () => {
      observer.disconnect();
      element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function navigate(direction: number) {
    setActive(value => (value + direction + images.length) % images.length);
    setNatural({ width: 0, height: 0 });
    setFailed(false);
    setZoom(1);
    viewport.current?.scrollTo(0, 0);
  }

  return <dialog ref={dialog} className="property-image-viewer" aria-labelledby={heading} onCancel={event => { event.preventDefault(); onClose(); }} onKeyDown={event => {
    if (event.key === 'ArrowLeft' && zoom === 1) { event.preventDefault(); navigate(-1); }
    if (event.key === 'ArrowRight' && zoom === 1) { event.preventDefault(); navigate(1); }
    if (event.key === '+' || event.key === '=') { event.preventDefault(); setZoom(value => Math.min(8, value + .5)); }
    if (event.key === '-') { event.preventDefault(); setZoom(value => Math.max(1, value - .5)); }
    if (event.key === '0') setZoom(1);
  }}>
    <header className="image-viewer-header"><div><h2 id={heading}>{title}</h2><p aria-live="polite">Image {active + 1} of {images.length}</p></div><button type="button" onClick={onClose} aria-label="Close image viewer">✕</button></header>
    <div className="image-viewer-viewport" ref={viewport} tabIndex={0} aria-label="Full property image. Scroll to explore when zoomed.">
      <div className="image-viewer-canvas">
        {failed ? <p role="status">This image could not be loaded. Try opening the original below.</p> : <img key={images[active]} src={images[active]} alt={`${title} — image ${active + 1}`} onLoad={event => setNatural({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} onError={() => setFailed(true)} style={fit ? { width: natural.width * fit * zoom, height: natural.height * fit * zoom } : { maxWidth: '100%', maxHeight: '100%' }} />}
      </div>
    </div>
    <footer className="image-viewer-toolbar">
      {images.length > 1 && <button type="button" onClick={() => navigate(-1)} aria-label="Previous image">←</button>}
      <button type="button" onClick={() => setZoom(value => Math.max(1, value - .5))} disabled={zoom === 1} aria-label="Zoom out">−</button>
      <button type="button" onClick={() => { setZoom(1); viewport.current?.scrollTo(0, 0); }} aria-label="Fit complete image">Fit</button>
      <button type="button" onClick={() => setZoom(value => Math.min(8, value + .5))} disabled={zoom === 8} aria-label="Zoom in">+</button>
      {images.length > 1 && <button type="button" onClick={() => navigate(1)} aria-label="Next image">→</button>}
      <a href={images[active]} target="_blank" rel="noopener noreferrer">Open original ↗</a>
    </footer>
  </dialog>;
}
