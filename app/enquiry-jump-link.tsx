'use client';

import { useEffect, useRef, type MouseEvent } from 'react';

export function EnquiryJumpLink({ className = 'contact-enquiry', children = 'Get enquiry' }: { className?: string; children?: React.ReactNode }) {
  const column = useRef<HTMLElement | null>(null);
  useEffect(() => () => { if (column.current) delete column.current.dataset.enquiryFocused; }, []);

  function openForm(event: MouseEvent<HTMLAnchorElement>) {
    const form = document.getElementById('property-enquiry-form');
    if (!form) return; // Keep the ordinary fragment link as a fallback.
    event.preventDefault();
    // A sticky parent can otherwise hold the contact card in front of the form.
    column.current = form.closest<HTMLElement>('.property-enquiry-column');
    if (column.current) column.current.dataset.enquiryFocused = 'true';
    window.history.replaceState(window.history.state, '', '#property-enquiry-form');
    const field = form.querySelector<HTMLInputElement>('input[name="name"]');
    (field || form).focus({ preventScroll: true });
    requestAnimationFrame(() => form.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }));
  }

  return <a className={className} href="#property-enquiry-form" onClick={openForm}>{children}</a>;
}
