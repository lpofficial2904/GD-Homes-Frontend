import type { MetadataRoute } from 'next';
import { absoluteUrl, indexingEnabled } from '@/lib/seo';
export default function robots(): MetadataRoute.Robots {
  return { rules: indexingEnabled ? { userAgent: '*', allow: '/', disallow: ['/api/'] } : { userAgent: '*', disallow: '/' }, ...(indexingEnabled ? { sitemap: absoluteUrl('/sitemap.xml') } : {}) };
}
