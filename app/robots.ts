import type { MetadataRoute } from 'next';
import { absoluteUrl, indexingEnabled } from '@/lib/seo';
export default function robots(): MetadataRoute.Robots {
  return { rules: indexingEnabled ? { userAgent: '*', allow: ['/', '/api/property-media/'], disallow: ['/api/','/admin/'] } : { userAgent: '*', disallow: '/' }, ...(indexingEnabled ? { sitemap: absoluteUrl('/sitemap.xml') } : {}) };
}
