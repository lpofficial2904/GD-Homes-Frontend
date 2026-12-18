import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { absoluteUrl, indexingEnabled, staticSeoPaths } from '@/lib/seo';
import { getProperties } from '@/lib/backend-client';
import { isJaipurCity } from '@shared/service-area';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingEnabled) return [];
  await connection();
  const properties = (await getProperties()).filter(property => isJaipurCity(property.city) && !property.id.startsWith('gd-') && (!property.status || property.status === 'published'));
  return [
    ...staticSeoPaths.map(path => ({ url: absoluteUrl(path)!, changeFrequency: 'weekly' as const, priority: path === '/' ? 1 : 0.8 })),
    ...properties.map(property => {
      const modified = property.updatedAt || property.createdAt;
      const images = [...new Set([property.image, ...(property.details?.photos || [])].filter(Boolean))].map(image => absoluteUrl(image) || image);
      return { url: absoluteUrl(`/properties/${property.id}`)!, images, changeFrequency: 'weekly' as const, priority: 0.7, ...(modified && Number.isFinite(Date.parse(modified)) ? { lastModified: new Date(modified) } : {}) };
    }),
  ];
}
