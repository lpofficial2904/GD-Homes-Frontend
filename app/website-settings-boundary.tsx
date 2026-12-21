import type { ReactNode } from 'react';
import { getServerBusiness } from '@/lib/server-business';
import { BusinessProvider } from './business-provider';
export async function WebsiteSettingsBoundary({ children }: { children: ReactNode }) {
  return <BusinessProvider value={await getServerBusiness()}>{children}</BusinessProvider>;
}
