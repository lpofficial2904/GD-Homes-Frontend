import type { NextConfig } from "next";
import path from 'node:path';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'www.gdhomes.in' }], destination: 'https://gdhomes.in/:path*', permanent: true },
      { source: '/about-gd-homes', destination: '/our-story', permanent: true },
      { source: '/contact-gd-homes', destination: '/connect-with-us', permanent: true },
      { source: '/property-types/plots', destination: '/buy-property-in-jaipur?category=plots', permanent: true },
      { source: '/properties/vizata-enclave-sanganer-plots', destination: '/properties/87e5ac6a-7e35-4ee6-8e26-477f1bd0a821', permanent: true },
      { source: '/properties/ds-enclave-diggi-road-plots', destination: '/properties/dc1327a6-de4a-4787-a239-d9a2300227fc', permanent: true },
      { source: '/properties/golden-city-diggi-road-plots', destination: '/properties/172c9780-7026-4044-81da-e84436cb2ef4', permanent: true },
    ];
  },
  async rewrites() {
    const backend = (process.env.BACKEND_URL || 'https://api.gdhomes.in').replace(/\/$/, '');
    return ['seo-config', 'catalogue-events', 'catalogue-revision', 'properties', 'enquiries', 'location', 'property-media'].map(endpoint => ({ source: `/api/${endpoint}`, destination: `${backend}/api/${endpoint}` }));
  },
  async headers() {
    return [
      { source: '/:path*', headers: [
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
