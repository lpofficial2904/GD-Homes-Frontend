import {websiteSecurityHeaders} from '../backend/lib/security-headers';
import type { NextConfig } from "next";
import path from 'node:path';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      {source:'/guides/jaipur',destination:'/blog',permanent:true},
      {source:'/guides/jaipur/:slug',destination:'/blog/:slug',permanent:true},
      {source:'/property/jaipur/pincode/:code',destination:'/jaipur/pincode/:code',permanent:true},
      {source:'/properties',destination:'/jaipur/properties',permanent:true},
      {source:'/buy-property-in-jaipur',destination:'/jaipur/buy',permanent:true},
      {source:'/rent-property-in-jaipur',destination:'/jaipur/rent',permanent:true},
      {source:'/property-types/flats',destination:'/jaipur/buy/flats',permanent:true},
      {source:'/property-types/villas',destination:'/jaipur/buy/villas',permanent:true},
      {source:'/property-types/independent-houses',destination:'/jaipur/buy/houses',permanent:true},
      { source: '/:path*', has: [{ type: 'host', value: 'www.gdhomes.in' }], destination: 'https://gdhomes.in/:path*', permanent: true },
      { source: '/about-gd-homes', destination: '/our-story', permanent: true },
      { source: '/contact-gd-homes', destination: '/connect-with-us', permanent: true },
      { source: '/property-types/plots', destination: '/jaipur/buy/plots', permanent: true },
    ];
  },
  async rewrites() {
    const backend = (process.env.BACKEND_URL || 'https://api.gdhomes.in').replace(/\/$/, '');
    return ['seo-config', 'catalogue-events', 'catalogue-revision', 'properties', 'enquiries', 'location', 'property-media'].map(endpoint => ({ source: `/api/${endpoint}`, destination: `${backend}/api/${endpoint}` }));
  },
  async headers() {
    return [
      { source: '/:path*', headers: [
        ...websiteSecurityHeaders(false),
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'geolocation=(self), camera=(), microphone=()' },
      ] },
      { source: '/api/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/api/property-media/:name', headers: [{ key: 'X-Robots-Tag', value: 'index, follow' }] },
    ];
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
    proxyClientMaxBodySize: '65mb',
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: path.resolve(process.cwd(), '..'),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
