'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';

export function FindHomeLink({ onClick, ...props }: Omit<ComponentProps<typeof Link>, 'href'>) {
  return <Link {...props} href="/buy-property-in-jaipur" onClick={event => {
    if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      window.dispatchEvent(new Event('gd-reset-buyer-filters'));
    }
    onClick?.(event);
  }}/>;
}
