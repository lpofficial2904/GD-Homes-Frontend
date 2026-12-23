# GD Homes crawling, content and performance verification

Updated 22 December 2026. These are workspace changes; no production deployment or database migration was applied. Existing design, listings, media, enquiries and administrator authentication are preserved.

## Evidence and issues resolved

| Finding | Resolution / evidence |
|---|---|
| Two actual apartment records have bathroom count `0` | Public API confirmed this for the Vaishali Nagar and Sodala apartments. Cards, recommendations, detail essentials, specification tables and listing review now show **Not specified** for unknown/nonpositive bathroom counts. No count was invented or database record overwritten. JSON-LD continues to omit unspecified counts. Both real apartment pages returned 200 and correct labels in final local HTTP checks. |
| Original homepage H1 lacked property/search intent | The original default hero text now renders **Buy, Sell & Rent Property in Jaipur**, keeping the same layout and dynamic custom headline overrides. The original default metadata title already matches the requested title; default description now uses the requested locality/budget/type language. Previously saved custom settings remain authoritative. |
| Priority locality introductions were brief | Ajmer Road now explains the actual Shree Ji/Homeland/Unique City inventory and per-gaj comparison; Vaishali Nagar describes the supplied Gandhi Path West apartment context; Sanganer explains supplied VIZATA context and precise-address limitations. No new transport claims, approval assertions, landmarks or distances were invented. Locality pages also have visible inventory counts, asking-price methodology, visit/price FAQs and relevant contact links. |
| Potential indiscriminate noindex removal | Avoided. Final HTTP checks: Ajmer Road, Vaishali Nagar and Sanganer canonical collections are 200 and indexable. Empty Mansarovar, villas and exact-PIN 302020 collections are 200/noindex. Unknown URLs remain genuine 404. |
| Oversized original logo | Existing image optimizer now provides responsive logo variants while preserving the original asset and custom uploaded-logo behavior. Actual optimized 640px response: **77,690 bytes**, compared with **921,103 bytes** for the original logo measured by Lighthouse. Valid Next image widths are used. |
| Accessible names did not include all visible card/button text | Removed redundant override labels from full property-card/locality links and aligned the mobile listing button name. Native link text remains available; no navigation functionality removed. |
| Three old named property URLs redirected through UUIDs | Removed the hardcoded intermediate redirects. Proxy resolves those aliases directly to the current canonical path. Verified DS Enclave alias: one 301 to `/jaipur/diggi-road/plots/ds-enclave`. UUID/history redirects remain supported. |

## Continued crawlable navigation and entity identity

Homepage neighbourhood cards and multi-listing location chips now render real `a[href]` links to the existing shareable locality-filter collection. Next Link `onNavigate` preserves the existing normal-click homepage filter; modified clicks/new tabs and non-JavaScript URL discovery have a real destination. No unverified locality slugs were invented. The initial homepage HTML contained six such links (four distinct areas). All four destination URLs returned 200, `X-Robots-Tag: noindex, follow`, and the canonical `/jaipur/properties`, preserving the filter duplicate policy. The subsequent bounded crawl checked **56 HTML pages / 37 sitemap URLs / zero recorded issues** (`reports/seo/gsc-link-continuation.json`). This is not a claim that filtered pages should be indexed.

A rendered business graph exposed a generic `https://instagram.com` URL in `sameAs`. Optional social settings now contribute only supported HTTPS profile-shaped URLs, omitting platform roots, login/share/search pages, malformed links and empty arrays. Required Facebook numeric profile IDs are preserved; tracking query/fragment values are omitted from schema. Existing settings and footer links are not rewritten, and this does not certify ownership of a configured profile. Regression tests cover invalid/generic links and valid profile paths. References: [Google crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [Schema.org sameAs](https://schema.org/sameAs).

## Crawl, sitemap and indexing results

- **Production read-only crawl:** 44 HTML pages / 34 sitemap URLs / zero issues in the bounded checker. Saved as `reports/seo/gsc-live-audit.json`. This describes the deployed version observed during the prior read-only pass, not deployment of this workspace.
- **Final isolated local production build:** 56 HTML pages / 37 sitemap URLs / zero detected issues, saved as `reports/seo/gsc-local-audit.json`.
- An intermediate crawl overlapped a rebuild and saw stale chunk/manifest 500s. That run is not final evidence. The server was stopped, the completed build started independently, and the final crawl passed.
- Existing split sitemap index and child sitemaps remain in use. The discovery child was added in the preceding pass; only eligible canonical public pages are included. Existing actual lastmod/image support and robots sitemap declaration remain.
- Noindex on private wishlist/admin/utility/filter/empty pages is intentional. Redirecting legacy routes are omitted from canonical sitemaps. Filter URLs retain the appropriate collection canonical and noindex response directive. HTTPS and www edge behavior still requires verification at the actual hosting layer; no firewall/Nginx/Cloudflare settings were changed.

Old locality, category, PIN, buy/rent and property paths may already be indexed. Prior migration work in this workspace maps them to corresponding meaningful canonical pages instead of the homepage. This pass avoids further namespace changes. Published property route fields still need the previously prepared, explicitly approved migration before production rollout.

## Supplied Search Console summary

`docs/GSC-ISSUES-REGISTER.json` records the owner's figures as **user-supplied, unverified account data**: 42 indexed, 33 not indexed, 12 noindex, 12 alternative canonical, 5 duplicate without selected canonical, 2 redirects, 2 crawled-not-indexed; 151 impressions, 2 clicks, CTR 1.3%, average position 37.3. The reporting date range and exact affected URL export are missing.

The five duplicate and two crawled-not-indexed URLs cannot be individually diagnosed from counts alone. An affected-URL list/export was requested and remains pending. Do not submit intentional noindex or alternate-canonical pages for indexing just to reduce exclusions. The live/local crawls do not prove Google's current selected canonical or indexing state.

## Performance measurements and limits

Lighthouse **13.9.1** was run locally against production builds using installed Chrome. Mobile emulation is a laboratory test, not CrUX or 75th-percentile real-user data. The earlier mobile diagnostics warned about CPU calibration; the latest lazy-loaded production-build runs had no run warnings.

| Mobile lab run | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time |
|---|---:|---:|---:|---:|---:|---:|---:|
| Initial diagnostic | 57 | 96 | 92 | 92 | 6.8s | 0 | 380ms |
| Fresh-build mobile diagnostic | 40 | 100 | 92 | 100 | 5.7s | 0.006 | 3,480ms |
| Earlier desktop diagnostic | 38 | 100 | 92 | 100 | 4.2s | 0 | 6,890ms |
| Lazy-loaded hero desktop | 97 | 97 | 92 | 100 | 0.9s | 0.003 | 40ms |
| Lazy-loaded hero mobile | 88 | 97 | 92 | 100 | 2.4s | 0.003 | 310ms |

The initial diagnostic included fallback sample inventory and stale-chunk console errors, so these rows are **not a controlled before/after comparison**. The fresh mobile run had no console errors and real inventory was separately verified. The earlier fresh-build diagnostic had poor performance and blocking results. The latest desktop/mobile runs show substantially better lab measurements after native Next image preloading and deferring the property editor/mobile menu. These are single local runs, not a controlled repeated benchmark or proof of production improvement. TBT is not INP. No field INP result is available.

Reports are under the workspace `reports/performance/`. The latest desktop and mobile runs had no Lighthouse run warnings or console errors. Desktop performance was 97; mobile was 88, so a mobile score of 90 is not yet established. Accessibility findings in these runs identified inactive tab text contrast and a redundant neighbourhood-card accessible-name override; both were corrected afterward. Final accessibility-only verification on the rebuilt preview scored **97**, with no label-content-name mismatch. The remaining failed audit is color contrast across other existing muted text (including card captions, form helper text and gold headings); it is not claimed resolved. Final build, TypeScript and ESLint passed. Remaining performance work includes repeated CPU-calibrated runs and field data from Search Console/CrUX. The premium loader/design was not removed to inflate a score.

## Tests and changed source areas

Frontend full tests, ESLint and production build passed. Backend TypeScript and full tests passed. Added regression coverage verifies unknown apartment bathrooms and known-count preservation. Existing tests continue to cover locality/PIN matching, noindex/SEO sitemap policy, metadata, security/authentication, enquiry privacy, public APIs, filter parsing and property slugs. Browser device visual review, external Schema.org/Rich Results validation and real email delivery are not claimed in this pass. No production enquiry was submitted.

The performance continuation uses native Next Image for the hero, preloads the initial exterior scene, and lazy-loads the listing editor and mobile menu while retaining their existing conditional behavior. Custom external hero images retain their original direct-image behavior. No loader or listing workflow was removed.

Changed areas for this brief: `app/hero.tsx`, `app/brand-logo.tsx`, `lib/responsive-images.ts`, property cards/recommendations/detail/specifications/listing review, accessible property-search/list button labels, `proxy.ts`, `next.config.ts`, `app/discovery-page.tsx`, shared `backend/lib/seo-locations.ts`, default `backend/lib/public-business.ts`, associated tests and the report files. Earlier pending implementation files are listed in the enterprise/security reports and remain uncommitted workspace changes unless separately pushed.

## Deployment and GSC checklist

1. Review the local changes and backups; retain the actual production environment, media and customer database. Do not overwrite private `.env` files with examples.
2. Follow the compatible backend/shared-module, frontend and admin build/release procedure in `SECURITY-PRODUCTION-REPORT.md`. Exact VPS process/path commands are not verifiable without hosting access. Do not restart guessed processes or affect unrelated sites.
3. Obtain explicit approval for production release and the separate additive property-route migration. Keep the previous release for rollback; preserve new customer records. Roll back route fields only through its guarded backup tool if needed.
4. After release, verify representative old-to-new single-hop redirects, canonical self URLs, priority locality index directives, empty-page noindex, robots, sitemap children, mobile contact, search/wishlist and admin publishing.
5. In the verified GSC property, inspect the three priority locality canonicals and representative real property pages. Submit `/sitemap.xml`. Export the exact five duplicate and two crawled-not-indexed URLs; compare Google's selected canonical and last crawl with the actual response. Request indexing only for eligible changed pages, then use Validate Fix where applicable.
6. Keep an unambiguous reporting date range and compare impressions/clicks/qualified enquiries after sufficient recrawl time. No indexing or ranking improvement is claimed until actual GSC data confirms it.

Pending gaps: genuine rental/villa/house inventory, exact property PINs and pins, owner-verified bathroom counts, external schema/device checks, controlled desktop/mobile/field performance, GSC export/access and production deployment. Do not fabricate listings or remove intentional noindex to fill these gaps.
