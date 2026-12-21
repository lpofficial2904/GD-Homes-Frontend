'use client';
import { usePublicBusiness } from '@/lib/use-public-business';
import type { SiteSettings } from '@shared/public-business';
export function BusinessText({ field }: { field: keyof SiteSettings }) {
  return usePublicBusiness()[field];
}
