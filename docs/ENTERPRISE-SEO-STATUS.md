# GD Homes enterprise SEO implementation status

Updated 22 December 2026. This is the current workspace implementation report for the latest master brief. It supplements the earlier security and property-URL reports; it does not describe a production deployment.

### Continued property SEO controls

Property Page customization now also supports an optional social-sharing image, a noindex checkbox and a text search-result preview. The backend validates indexing as a boolean and accepts only existing safe internal-media/HTTPS image URL formats; invalid script URLs are rejected. Older editor saves preserve previously saved image/index flags. Property metadata uses the selected social image, property noindex directives are generated server-side, and the property sitemap excludes noindex records. This does not make the listing private or remove it from normal browse results. Automated backend tests verify validation/preservation; the sitemap fixture verifies omission. Frontend/backend tests and both builds passed after this addition. Detailed schema preview remains pending.

### Continued enquiry flow

Enquiry forms now offer details, callback or site-visit request intent. A site visit may include an optional preferred calendar date, validated server-side as a real date between today in Jaipur and the next year. The date is a preference, not a confirmed appointment. Admin enquiry rows/detail dialogs and private notification emails show the request type and preferred date. Older requests default to details; existing follow-up statuses remain unchanged. Submitted callback/site-visit events are emitted only after a successful server response, contain no preferred date/contact fields, and use the existing optional analytics consent gate.

Prepared property WhatsApp URLs now contain only advertised property context and its canonical link. Customer names, email addresses, phone numbers and free-text messages are excluded from the generated URL; those remain private in the enquiry record and configured email. Unit/API checks cover valid requests, invalid/past dates, no-extra-record/email behavior and absence of customer fields from WhatsApp URLs. No customer messages were sent by these tests. Team assignment, completed-visit workflow and a scheduling/calendar integration remain pending.

## Latest continuation

See `GSC-CRAWLING-FIXES.md` for the latest local evidence: desktop Lighthouse 97/mobile 88, final accessibility 97 with remaining muted-text contrast failures, crawlable homepage location links, and the correction excluding generic platform home URLs from business `sameAs`. The latest bounded crawl remains 56 HTML pages / 37 sitemap URLs / zero recorded issues. These are local checks; no production deployment or Google ranking improvement is claimed.

## Outcome and verification

The latest production-preview crawl checked **56 HTML pages and 37 sitemap URLs with zero recorded issues**. Evidence: `reports/seo/enterprise-health.json`. The crawler is read-only, bounded at 200 pages and checks HTTP responses, canonical consistency, metadata/H1 presence, JSON-LD syntax, observed internal links, image alt attributes and sitemap/indexability consistency. This is not a Google indexing/ranking or rich-result certification, a mobile visual audit, or field Core Web Vitals.

Frontend complete tests, full ESLint and production build passed. Backend TypeScript and complete tests passed. Admin production build passed. Representative new canonical pages returned 200. Unknown locality/category/blog/property URLs returned actual HTTP 404, and additional query filters returned `X-Robots-Tag: noindex, follow`.

The first expanded crawl found a missing discovery child-sitemap allowlist entry and a noindex locality-listing page in the sitemap. Both were fixed. A separate HTTP check found streamed soft-404 responses for invalid dynamic routes. Validation now runs in the proxy before rendering; unavailable validation services yield 503/Retry-After rather than pretending missing data is a valid property or redirecting to the homepage. The final crawl passed after these corrections.

## Architecture audit

The stack is Next.js **16.5.3** / React **19.3.1**, a separate Next admin, Express 5 / Node 24 and the native MongoDB Atlas driver. JSON mode remains available for isolated/local tests. Public catalogue data, private listing contacts, customer enquiries, admin credentials, media and SEO configuration retain their existing storage boundaries. Existing private APIs remain server-authorized. No replacement framework, browser router or Helmet-style client metadata library was added.

The shared SEO layer contains property URL normalization/allocation, discovery route validation, locality/PIN matching, page eligibility, metadata, asking-price summaries and configuration/history. Public HTML uses server-generated metadata/content/schema. Data reads use request memoization and no-store for live catalogue/configuration; content changes do not require a full rebuild. Existing live-update events refresh open website tabs after admin changes. No cross-service revalidation secret/webhook was added because these reads do not use a persistent catalogue cache; targeted tag invalidation should accompany any future caching change.

## Final route namespace in this pass

| Intent | Canonical route |
|---|---|
| All current Jaipur listings | `/jaipur/properties` |
| Sale / rental collections | `/jaipur/buy`, `/jaipur/rent` |
| City category | `/jaipur/buy/plots`, `/jaipur/buy/flats`, corresponding supported type/rent variants |
| Locality collection | `/jaipur/ajmer-road/properties` |
| Locality intent/category | `/jaipur/ajmer-road/buy/plots`, `/jaipur/jagatpura/rent/flats` |
| Exact supplied PIN | `/jaipur/pincode/302020` |
| Individual property | `/jaipur/ajmer-road/plots/shree-ji-vihar-ii` |
| Inventory asking-price snapshot | `/jaipur/property-market` |
| English content | `/blog`, `/blog/:slug` |
| Existing Hindi content infrastructure | `/hi/guides/jaipur/:slug` |
| Sell/list workflow | Existing `/sell-property-in-jaipur` and listing studio retained |
| Business/contact | `/our-story`, `/connect-with-us` retained |

Old `/properties`, buy/rent landing paths, existing category paths, guide paths and PIN paths permanently redirect to the corresponding canonical route. Legacy locality links receive direct 301 redirects after validating the location. UUID/transitional property paths and saved slug history resolve to the current property URL. Internal database IDs remain unchanged for wishlist, admin and enquiries.

City/locality/category/intent matching is centralized in `backend/lib/discovery-routes.ts`; unknown combinations return 404. The actual business service area remains Jaipur. The data model should not be mistaken for authorization to publish unverified cities or add unsupported commercial listing forms. Commercial search variants can be non-indexable empty pages; property creation still supports the existing residential/plot categories.

## Eligibility and duplicate-content policy

City/category collections require genuine published inventory. Supported but empty routes remain noindex. Locality names must be approved records in the existing SEO configuration, with a useful source-backed description. Locality intent/category facets default to noindex unless explicitly reviewed through a page entry containing a target keyword and substantive description. The manual page override can suppress indexing, but cannot bypass missing-inventory/quality checks.

Only eligible canonical pages enter the sitemap. Generic locality collection paths use the same eligibility logic as their actual page. Additional filter parameters do not create indexable combinations. Related intent/category navigation only links to categories with actual inventory, reducing crawl space: the corrected observed crawl fell from 160 pages in the initial expanded pass to 56 after empty navigation combinations were removed. This is crawl scope, not a traffic/performance gain claim.

The existing five curated specific buyer guides remain canonical at their existing `/buy/jaipur/...` paths; broad generic locality facets remain noindex until editorial review, preventing an automatic competing page for the same intent. Reviewed future landing pages must be checked for overlap before being enabled.

## Shareable filters

The existing filter UI now reads and writes supported URL parameters: `bhk`, `minPrice`, `maxPrice`, `furnishing`, `listedBy`, `parking`, `sort` and selected `area`. Example:

`/jaipur/buy/flats?bhk=3&minPrice=3000000&maxPrice=7000000`

Filters are validated centrally, update without a reload and restore after copying/reopening or browser navigation. Marketing parameters are preserved. Sorting and filtering variants receive noindex and canonicalize to the underlying collection. Device coordinates remain outside shareable URLs. This pass does not add server-side pagination, BHK-specific path pages or a complete size/availability query UI. Server HTML contains the unfiltered base collection; client-side filters apply the shared URL after hydration.

## Location, PIN and business data

The existing nine approved location/road records and seven source-backed postal-office references remain in use. They are not a complete Jaipur geography database or verified boundary polygons. Properties join PIN pages only from their own supplied exact PIN; no locality-to-property inference is made. No map coordinates, nearby schools, hospitals, distances, offices or approvals were invented. Unknown PINs return 404; known PINs without exact inventory stay noindex and out of the sitemap.

The owner explicitly confirmed retaining **+91 9828325258**. The additional number in the brief was not published. Existing dynamic business settings, email, address, logo and contact buttons remain authoritative. GBP link, hours, team photography, reviews and new area coverage require owner-provided verification before publishing.

## Listing lifecycle and market data

Admin now supports `availability`: `available`, `sold`, `rented`, `expired`. New/legacy listings default to available when no value exists. Explicitly unavailable listings are excluded from public catalogue reads, SEO inventory, sitemap, slug lookup and new enquiries. Internal property and enquiry-history records remain intact. They return 404 publicly; no invented substitute listing or broad homepage redirect is used. A useful historical sold/rented public page design is not implemented.

`/jaipur/property-market` calculates current inventory minimum, maximum, median total asking amounts and median comparable rates. Every statistic requires at least **three** valid observations per transaction/property category. Plot rates use supplied per-gaj values; plot totals are listing minimum totals; other rates divide the asking amount by supplied square-foot area. Rental amounts/rates are monthly. Sample sizes, calculation method, limitations and latest supplied record date are displayed. Small samples are suppressed. There is no transaction-price index, appreciation forecast, rental-yield claim or historical trend.

## Metadata, schema, content and sitemaps

Shared native metadata creates title, description, canonical, robots and social fields from actual inventory/configuration. New city/locality/category pages include one H1, listing links, filters, breadcrumbs, collection ItemList schema and existing enquiry forms. English guides now use BlogPosting schema at `/blog/:slug`, with existing authorship, sources and real content modification dates. Existing business/property schema and safe JSON serialization are retained. External Google rich-result/Schema.org tests remain pending.

`/sitemap.xml` is an index. Child endpoints under `/sitemaps/` are `static.xml`, `localities.xml`, `properties.xml`, `guides.xml`, `buy.xml`, `pincodes.xml` and `discovery.xml`, emitted only when nonempty. Only current eligible canonical records are included, with actual supplied dates/images where available. Alternate suggested root sitemap filenames were not duplicated. `robots.txt` points to the canonical sitemap and keeps private endpoints excluded while allowing noindex directives to be read.

## Leads, analytics and admin

Existing call, WhatsApp, email, property/general enquiries, listing studio, mobile contact bar, private enquiry management, consent-gated GA4 and first-party source attribution are retained. Contact-click tracking now locates the internal property ID in server-rendered page data rather than assuming the ID is in the URL. Clicks remain distinct from submitted enquiries; no account IDs or performance numbers were invented.

Existing SEO administration provides location records, page title/description/keyword overrides, guide publishing, redirects, quality issues and history. Property administration has slug editing/preview and the new availability control. Actual Google rank/traffic/index metrics are unavailable until authorized accounts are connected. Advanced lead assignments, a complete qualified/completed-site-visit/deal CRM, detailed schema preview and the complete lead CRM are not implemented. Property social-image/index controls and a text search preview are now available.

## Database changes and migration

Route fields, history and partial unique canonical index from the preceding URL pass remain. The new availability field is additive. No existing records were deleted/recreated and no production migration was executed. The private Atlas dry-run found 18 route additions and no invalid records. Apply/rollback commands are in `PROPERTY-URL-MIGRATION.md`; explicit approval is still required before `--apply`. Deploy backend/shared models and compatible frontend/admin together so availability exclusions and URL allocation agree.

Ordinary catalogue reads use projections instead of loading customer data. Exact canonical slug lookup has an indexed MongoDB query and legacy fallback. There is no measured explain-plan/load profile, native geospatial search rewrite or large-catalogue pagination implementation in this pass. Those remain capacity work rather than claimed results.

## Brief coverage and limitations

| Phase | Current status |
|---|---|
| 1 Audit/research | Repository, dependencies, local routes/crawl and earlier public competitor patterns documented. No GSC/keyword-volume/production-log access. |
| 2 Keyword mapping | Editable page-keyword mapping and existing intent map; search volumes/difficulty remain unverified hypotheses. |
| 3 Location/PIN | Approved registry/exact PIN architecture implemented; broad verified location import and normalized geographic relationships pending. |
| 4 URLs | Property/city/locality/category/PIN/blog architecture implemented for actual Jaipur coverage; more cities and all proposed service routes not enabled. |
| 5 Programmatic/lifecycle | Validated facets, indexing gate, dynamic inventory and unavailable exclusions implemented; public historical listing lifecycle pending. |
| 6 Rendering | Server-generated HTML/native metadata and true pre-render 404 checks verified; no persistent cache webhook needed for current live reads. |
| 7 Metadata/entities | Shared dynamic metadata, canonical/schema and existing business identity retained; no fabricated entity claims. |
| 8 Hyperlocal/market | Source-linked locality context plus thresholded inventory medians implemented; genuine field research/historical datasets pending. |
| 9 Schema | Existing entity/property/collection plus BlogPosting retained; external eligibility validation pending. |
| 10 Sitemaps/indexing | Dynamic split sitemap, filter directives and true dynamic 404s verified locally. |
| 11 Linking | Crawlable inventory-aware categories, locality/property/blog/market links implemented; local crawl has no observed orphan sitemap URLs. |
| 12 Local business | Existing verified settings preserved; GBP account, additional evidence and profile changes pending. |
| 13 GEO/AEO | Crawlable facts, useful guides/methodology and sources; no AI visibility guarantee or special AI file claim. |
| 14 Trust/content | Existing three guides and editorial/correction policy; broader reviewed articles, team media and genuine testimonials pending. |
| 15 Media | Existing responsive gallery/alt/illustration labels and image sitemap retained; no invented video schema or claimed field LCP. |
| 16 Leads | Existing contact/forms/source/spam controls retained; expanded booking and CRM assignment/status workflow pending. |
| 17 Analytics | Existing consent/event integration preserved and property context fixed; actual GSC/GA4 dashboard data blocked on authorized configuration. |
| 18 Performance | Crawl-space reduction and existing request memoization/projections; Local Lighthouse measured (desktop 97/mobile 88); repeated controlled benchmarks and real-user CWV remain pending. |
| 19 Backend/database | Shared validated routes/filter helpers, availability, stats and existing protected APIs; larger-scale explain plans/pagination pending. |
| 20 Admin | Existing SEO controls, property slug and availability controls implemented; property image/index controls and text preview implemented; full schema preview pending. |
| 21 Authority | Ethical marketing checklist below; no outreach/submissions performed. |
| 22 Deployment | Compatible build procedure and guarded migration/rollback documented; no production access/change authorized. |
| 23 QA | Full suites/builds/lint, representative HTTP checks and bounded crawl passed; device/external schema checks pending; latest local Lighthouse results are recorded in the continuation report. |
| 24 Deliverables | This report and machine-readable crawl delivered; remaining/unverified work explicitly listed. |

## Deployment, rollback and Search Console

Use the actual reviewed deployment directories and service owners. Exact Nginx/PM2 mutations cannot be verified without server access; do not copy guessed service commands over unrelated websites. Reproducible staging commands and security environment settings are in `SECURITY-PRODUCTION-REPORT.md`.

Before release: private Atlas/media/config backup, approved field-only route migration, backend typecheck/tests, frontend tests/lint/build, admin build, local crawl. Preserve the sibling folder/shared-module layout. Release the backend/shared code first, then compatible website/admin artifacts under an approved maintenance plan. Confirm HTTPS, canonical origin, trusted proxy CIDRs and private caching; preserve live-update streaming. Smoke-test old UUID/legacy redirects, new routes/refresh, actual 404s, manual/GPS search, filters, wishlist, admin CRUD/settings and availability changes. Do not submit customer test forms unintentionally.

Rollback application artifacts/lockfiles/environment flags to the previous release while preserving live customer records and media. Route-field rollback uses the migration's private backup and refuses later edits. Do not reset entire collections. After an approved release, submit `https://gdhomes.in/sitemap.xml` in the existing verified domain property, inspect representative canonical property/city/blog URLs, check old redirects, Page Indexing, 404s and CWV reports. No ranking or indexing outcomes are promised.

## Local authority and 30/60/90-day plan

**First 30 days:** approve/deploy verified code, connect real GSC/GA4/GBP, correct actual map pins/PINs, validate indexed canonicals and establish qualified-enquiry baselines. Verify GBP name/address/phone/category/hours; add original business/property photographs and accurate services. Do not create fake offices or buy reviews. Numeric growth targets require the baseline.

**Days 31–60:** prioritize pages with actual impressions and weak CTR, review locality content and legal/approval guides with qualified reviewers, add reviewed Hindi counterparts and original media. Publish only meaningful inventory-backed combinations after checking keyword overlap. Assess mobile Lighthouse and field CWV separately.

**Days 61–90:** review enquiry quality by landing/category, improve callback/site-visit workflow based on real demand, profile important MongoDB queries and pagination needs, consolidate overlapping pages and refresh outdated inventory. Pursue genuine Jaipur partnerships, relevant citations/portal profiles and useful editorial coverage only with outreach authorization. Keep NAP consistent; no spam backlinks, PBNs or automated directory/comment submissions.

Earlier public competitor observations and official Google/postal/JDA/RERA reference links are in `reports/seo/IMPLEMENTATION-REPORT.md`. They are dated observations, not current ranking/traffic/keyword-volume measurements. This work does not establish first-position rankings, trending status, guaranteed organic leads or AI citations.
