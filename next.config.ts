import type { NextConfig } from "next";
import path from 'node:path';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    const backend = (process.env.BACKEND_URL || 'https://api.gdhomes.in').replace(/\/$/, '');
    return ['properties', 'enquiries', 'location', 'property-media', 'property-media/:path*'].map(endpoint => ({ source: `/api/${endpoint}`, destination: `${backend}/api/${endpoint}` }));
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
