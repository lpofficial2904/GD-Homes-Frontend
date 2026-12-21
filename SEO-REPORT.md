# GD Homes SEO audit and implementation

Historical report. For the 21 December enterprise SEO implementation, current evidence, deployment gaps and remaining work, see [the current implementation report](reports/seo/IMPLEMENTATION-REPORT.md). Counts and checks below describe the earlier pass only.

Updated: 18 December 2026. Canonical website: https://gdhomes.in.

## Outcome and deployment status

The updated frontend production preview passed a crawl of 32 pages, 31 sitemap entries and 5 internal document/image links. Build, frontend tests, lint, backend typecheck and locality tests passed. These code changes are not deployed to the VPS yet. The live website still needs the updated frontend build; backend media-header changes should also be deployed.

## Live blockers observed before these changes

- /contact-gd-homes and /privacy-policy returned HTTP 404.
- /jaipur/diggi-road returned a Page not found title with HTTP 200 (soft 404).
- The live crawl stopped because contact/privacy pages were not reachable from internal links.
- Public photos live under /api/property-media/, while blanket API robots/noindex policies blocked image discovery.
- GA4, Search Console verification and the verified Google Business Profile URL are not configured locally. No IDs or ownership verification were invented.

## Completed changes

- Preserved and checked distinct homepage, buy, sell, rent, property, category and locality metadata, self-canonicals, social previews, one H1 and internal links.
- Added a useful Sodala locality page for the real apartment listing. Diggi Road and Ajmer Road collections now match road locations even when listing addresses contain additional neighbourhood details.
- Kept all published sale inventory discoverable through Find Your Home, with category links and a permanent redirect from the former plots page. Sitemap omits the redirected URL.
- Sitemap includes published real properties, actual record modification dates and gallery image URLs. Drafts, archived records and demonstration listings are excluded.
- Robots allows public property-media URLs while keeping private API endpoints blocked. A bounded frontend media handler removes legacy API noindex headers from public images. Brochures remain noindex, follow. SVGs remain sandboxed; cookies and authorization headers are not forwarded.
- Added responsive image optimization for known local/public uploaded images; arbitrary external owner URLs are unchanged. A real plot PNG measured 2,850,469 bytes versus 59,400 bytes at the 384px optimized size (about 98% smaller). This is one asset measurement, not a Lighthouse or Core Web Vitals score.
- Added a direct enquiry form on the homepage, alongside existing listing-specific forms, call/WhatsApp controls and mobile Buy/List/Rent navigation.
- Preserved the company phone +91 98283 25258, info@gdhomes.in and the supplied Narayan Vihar office address in public identity and lead flows.
- Improved business schema with the supplied map link and Jaipur property service subjects. Property schema omits unknown zero bedroom/bathroom values rather than claiming confirmed counts.
- Existing lead events cover successful saved enquiries, published listings, calls, WhatsApp, email and directions. Events exclude customer names, email addresses, phone numbers, messages and exact coordinates. Click events do not prove completed calls or sales.
- Audit script now checks soft 404 content, crawlable image rules, a sample media indexing header, image sitemap entries and the legacy plots redirect.

## Verified locally against production preview

- All 32 crawled pages had a distinct branded title, description, one H1, expected canonical/index policy and parseable JSON-LD.
- 31 sitemap URLs were linked internally; 5 internal documents/images loaded.
- robots.txt, missing-page 404 and the permanent plots redirect passed.
- Diggi Road, Ajmer Road and Sodala rendered actual matching inventory.
- Uploaded PNG returned X-Robots-Tag: index, follow; mobile optimization returned HTTP 200 and reduced bytes.
- No enquiry/listing forms were submitted during auditing. No email-delivery test or ranking improvement is claimed.

## Deploy and verify

Deploy the prepared frontend source including shared backend/lib modules, install dependencies with npm ci, build with npm run build and restart only the existing GD Homes frontend service. Deploy the prepared backend separately. Keep backend .env, Atlas credentials, SMTP settings and data backups private; do not overwrite production data.

Frontend production configuration:

BACKEND_URL=https://api.gdhomes.in
NEXT_PUBLIC_SITE_URL=https://gdhomes.in
SEO_INDEXING_ENABLED=true
GOOGLE_SITE_VERIFICATION=<real token only>
BING_SITE_VERIFICATION=<real token only>
NEXT_PUBLIC_GA_ID=<real G- measurement ID only>
GOOGLE_BUSINESS_PROFILE_URL=<verified profile URL only>

Leave optional account fields blank until real values are available. After deployment run:

npm run seo:audit -- https://gdhomes.in https://gdhomes.in

Confirm https://www.gdhomes.in redirects permanently to the canonical host without a reverse-proxy redirect loop. The API stays on https://api.gdhomes.in. Real property IDs and URLs remain unchanged.

## Account and business work remaining

1. Verify the domain/URL prefix in Google Search Console, submit https://gdhomes.in/sitemap.xml and inspect the homepage, buy/sell/rent, Contact and locality pages after deployment.
2. Provide the real GA4 ID, allow analytics with the existing consent control and mark generate_lead as a key event. Track organic enquiries through actual follow-up and site visits.
3. Claim/verify the eligible Google Business Profile for the supplied office, use consistent name/address/phone, add actual office photos and hours, and request honest reviews from real customers.
4. Keep real inventory, availability, furnishing options and prices current. Genuine rental/home inventory is needed for those searches; do not replace it with demonstration listings or unsupported approval/rating claims.
5. Review Search Console indexing, impressions, queries and clicks alongside qualified enquiries. Deployment, crawling and indexing take time. No first-place position, fixed lead volume or ranking timeline is guaranteed.

## Primary references

- Google SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Google image SEO: https://developers.google.com/search/docs/appearance/google-images
- Local business structured data: https://developers.google.com/search/docs/appearance/structured-data/local-business
- Crawlable collections and filters: https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading
