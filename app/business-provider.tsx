'use client';
import { createContext, type ReactNode } from 'react';
import { defaultSiteSettings, type SiteSettings } from '@shared/public-business';
export const BusinessContext = createContext<SiteSettings>(defaultSiteSettings);
export function BusinessProvider({ value, children }: { value: SiteSettings; children: ReactNode }) {
  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
}
