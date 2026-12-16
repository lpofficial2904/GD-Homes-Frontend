import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { absoluteUrl, indexingEnabled, staticSeoPaths } from '@/lib/seo';
import { getProperties } from '@/lib/backend-client';
import { isJaipurCity } from '@shared/service-area';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingEnabled) return [];
  await connection();
  const properties = (await getProperties()).filter(property => isJaipurCity(property.city) && !property.id.startsWith('gd-'));
  return [...staticSeoPaths, ...properties.map(property => `/properties/${property.id}`)].map(path => ({ url: absoluteUrl(path)!, changeFrequency: 'weekly', priority: path === '/' ? 1 : path.startsWith('/properties/') ? 0.6 : 0.8 }));
}
