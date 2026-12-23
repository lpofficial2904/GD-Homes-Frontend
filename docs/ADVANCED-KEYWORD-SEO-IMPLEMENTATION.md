# GD Homes advanced keyword SEO implementation

Updated 22 December 2026. This is a workspace implementation and verification report for the advanced keyword/near-me brief. It is not a production deployment or proof of Google indexing, rankings, trends, AI visibility or lead growth.

## Verified result

- Fresh live public crawl: **44 HTML destinations, 34 sitemap URLs, zero issues in the bounded automated checker**. Live output still uses the older route/content release; the earlier detailed live audit records inventory-backed locality noindex, UUID URLs, unknown bathrooms displayed as zero, and missing HTTP-to-HTTPS redirection. A clean bounded crawl does not negate those semantic/hosting findings.
- Final local production-preview crawl: **56 HTML destinations, 37 sitemap URLs, zero recorded issues**, with **37 indexable candidates and 19 intentional noindex pages**. All 56 observed pages have a title, description, canonical and contextual keyword tag. These statuses are website directives, not Google's selected indexing status.
- **226 owner-supplied keyword seeds in 10 clusters**, with planning targets and explicit null demand/ranking/competition metrics. These are not researched search volumes.
- Full frontend tests and ESLint passed; frontend production build passed. Backend full suite and TypeScript passed. Final admin production build passed. A subsequent keyword-target test/typecheck passed after the seed mapping was refined.
- No production forms were submitted; no database migration, live configuration write or deployment was executed. The authenticated SEO save regression uses an isolated temporary JSON store, not Atlas/customer data.

## New implementation in this pass

1. **Central keyword library:** shared backend/lib/seo-keyword-library.ts holds the 226 editorial seeds. Admin SEO & Content now has a searchable Keyword Library. Suggested mappings separate rental, seller, category and house/villa intent; approval claims, unsupported budget-specific pages and untranslated Hindi intent require editorial work first. Mapping never creates a route or automatically publishes a page.
2. **Existing SEO admin extended:** Page SEO supports primary keyword (existing keyword field), up to 10 secondary phrases and up to 10 semantic phrases. Each phrase is bounded at 120 characters. Inputs are server-validated, trimmed and deduplicated; legacy records without the optional arrays remain valid. Existing authenticated saves, private change history and live-update signals are retained. The dashboard warns when a primary phrase is assigned to multiple pages or phrases repeat within a mapping. These are editorial warnings, not ranking scores.
3. **Metadata respects intent:** saved primary keywords and up to six secondary phrases supplement a small generated keyword array. Semantic phrases remain internal editorial planning data; they are not automatically inserted into public text. Rental details can infer rental intent from the actual title/description rather than a path lacking a rent segment. House/commercial categories and PIN pages have distinct keyword handling. Empty collection and noindex policy are unchanged.
4. **Audit output expanded:** the public crawler records observed keyword arrays, primary/secondary labels, canonical, indexing directives, HTTP status and per-page issues. It checks duplicate title/description/canonical tags and missing Open Graph/Twitter fields as well as its earlier checks. A primary label derived from HTML is explicitly identified as a derived label, not measured keyword demand or an approved admin assignment.
5. **Repeatable reports:** frontend/scripts/keyword-report.mjs generates the page-wise JSON/CSV comparison from public local/live snapshots. Before metadata is included only when a path or exact title confidently matches a deployed page. Unknown equivalents remain null; no baseline is fabricated.

## Page and keyword artifacts

- advanced-live-audit.json ? fresh read-only deployed snapshot, 44 pages.
- advanced-local-audit.json ? final local snapshot, 56 pages, including observed HTML keyword tags and issues.
- master-keyword-database.json ? 10 clusters / 226 supplied seed phrases; not automatically published.
- advanced-page-keyword-map.json ? every observed local public URL, title, description, primary/secondary keywords, canonical, HTTP/index directives, detected issues, conditional baseline and seed-to-page planning suggestions. City/locality/PIN/category/transaction fields are route-derived; they do not assert a property's postal address.
- advanced-page-keyword-map.csv ? page-wise old/new metadata comparison for review.
- Existing docs/SEO-KEYWORD-CONTENT.md explains visible content changes and the intent map.

The seed mapping intentionally allows several related phrases to suggest a single canonical collection. Only an editor selects the primary phrase; it does not imply 226 new pages. Commercial seeds identify search intent, not a claim that commercial inventory or listing forms are available. Budget/size-specific pages are limited to existing reviewed destinations, otherwise held for review.

## Coverage against the 30-part brief

| Part | Implemented / actual limit |
|---|---|
| 1 Live/source audit | Refreshed bounded public crawl and inspected existing metadata/admin/storage. Browser visual interaction and private GSC data are not covered. |
| 2 Master keyword database | 226 seeds, 10 clusters, internal library; no invented metrics. |
| 3 Research/mapping | Machine-readable canonical planning map, intent and null demand metrics. GSC, Planner, Trends and Bing account data remain unavailable. |
| 4 Metadata | Native shared title/description/canonical/social/robots/keyword engine; overrides retained. Meta keywords are not a Google ranking factor. |
| 5 Homepage | Existing property-intent H1, dynamic business defaults, visible buy/sell/rent and nearby FAQs retained; custom owner copy remains authoritative. |
| 6 Buy | Current /jaipur/buy canonical, inventory filters, nearby guidance and actual property links. No new namespace. |
| 7 Sell | Existing listing studio, owner guidance and seller FAQs; no unsupported commercial form fields added. |
| 8 Rent | Existing filters, requirement form, owner listing option and honest empty state. Actual rental inventory is still absent. |
| 9 Plots | Current /jaipur/buy/plots, actual areas/rates/totals and project detail pages retained; no new approval claims. |
| 10 Categories | Separate buy/rent flat/villa/house/commercial search metadata. Empty types stay noindex. Shops/offices/commercial plot creation workflow is not implemented. |
| 11 Near me | Existing permission-based device search, denial/manual fallback, radius and saved-pin distances retained; no permanently indexed personalized URLs. |
| 12 Hyperlocal | Approved locality registry and actual inventory gates retained. New broad coverage such as Jhotwara is enquiry intent only until supplied/reviewed location evidence and listings exist. |
| 13 PIN | Existing exact property-PIN matching and verified postal-office references retained; keyword intent refined. No broad postal import or guessed property PINs. |
| 14 Property SEO | Existing name/type/area/price/locality metadata, stable slugs, legacy redirects, gallery/schema/breadcrumbs and sitemap. Admin property-specific overrides retained. |
| 15 Priority | Managed page override > property/locality generated facts > category > shared defaults. Request-time configuration is not persistently cached; existing event refresh retained. |
| 16 On-page | Prior visible content/category/locality/company/footer updates retained. Utility/policy text is not filled with sales phrases. |
| 17 Opportunities | Seed library and saved keyword-intent overlap checks implemented. No GSC/Trends feed or verified trend/opportunity dashboard is claimed. |
| 18 Content clusters | Existing reviewed guides, authorship/sources and category guidance retained. New legal/RERA/JDA/registration/Hindi articles require reliable sources and review; not mass-published. |
| 19 Maps/local business | Existing verified phone/address/directions/schema retained. GBP profile URL, verified hours and coordinates still require supplied evidence. Checklist below. |
| 20 Schema | Existing business, breadcrumb, collection, listing/offer and article schemas retained; safe serialization and syntax crawl pass. External Schema.org/Rich Results eligibility validation remains pending. |
| 21 Sitemaps | Dynamic split sitemap and current eligible inventory only. 37 local canonical sitemap URLs verified. Google/Bing verification environment support retained. |
| 22 GEO/AI | Server HTML, factual entities, sources and direct answers retained. Wildcard robots permits public search crawlers while blocking private routes. No training-crawler preference change was made; no AI recommendation claim. |
| 23 Leads | Existing call/WhatsApp/enquiry, callback/site-visit preference and seller/rental listing flows preserved. Advanced commercial/team assignment CRM remains pending. |
| 24 Analytics | Existing consent-gated integration and successful-server-response conversion events retained. Authorized GA4/GSC/GTM account configuration and qualified/deal outcome data are still missing. |
| 25 Admin SEO | New library/secondary/semantic management and overlap warnings; existing metadata/slug/image/noindex/history controls retained. Property-level primary/secondary/semantic controls now implemented in the follow-up below; a read-only saved-property schema preview is now implemented in the follow-up below. |
| 26 Storage/API | Optional additive fields use existing JSON/Atlas SEO configuration and protected API. No migration needed for old records. New native 2dsphere query implementation/load profiling is not included. |
| 27 Technical/performance | Existing server rendering, true 404s, redirects, optimized hero/lazy editor and public headers retained. Prior local desktop97/mobile88 vs deployed mobile70 are separate single lab runs; field INP/75th percentile CWV unavailable. |
| 28 Off-page | Ethical plan below. No directory/profile writes, outreach, review requests or backlink purchases performed. |
| 29 QA | Full tests/builds and expanded local/live crawls passed. Browser interaction/external schema/account validation remain pending. |
| 30 Delivery | This report, seed DB, full page map and before/after CSV; deployment/rollback and remaining tasks explicitly separated. |

## Data/schema, release and rollback

The only new saved configuration fields are optional secondaryKeywords and semanticKeywords arrays on SeoPage. No existing properties, enquiries, routes, media or credentials were changed. Existing MongoDB seo_settings/history storage persists these fields on an explicitly saved admin edit. The isolated authenticated-save test verifies persistence, history, refresh signal and preservation after invalid input. Old page records retain their prior shape when no arrays are supplied. An older admin may not expose new controls; deploy the compatible backend/shared modules, frontend and admin together.

No automatic database migration is needed for the optional fields. The separate previously prepared property-route migration still requires explicit approval, a private backup and its dry-run/apply/guarded rollback procedure in docs/PROPERTY-URL-MIGRATION.md. Do not conflate building code with applying that migration.

Safe reproducible checks from the workspace root (PowerShell):

~~~powershell
npm.cmd --prefix backend run typecheck
npm.cmd --prefix backend test
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run build
npm.cmd --prefix admin run build
~~~

After a completed frontend build, start an isolated production preview on an unused port and run the read-only crawler. Do not rebuild into the same output while that preview is serving requests. Reproduce the keyword artifact after updating both crawl snapshots with node scripts/keyword-report.mjs from frontend.

Exact hosting deployment paths/processes are not verified. Do not run guessed PM2/Nginx commands. Release requires explicit approval under this brief. Preserve the existing environment and shared sibling-folder layout; back up Atlas/media/config privately, release compatible code, then verify representative pages, redirects, robots/sitemaps and authenticated saves. HTTP-to-HTTPS redirection must be corrected and verified at the actual edge; it was not changed here.

Rollback application artifacts and lockfiles to the previous release while preserving customer records and media. Optional keyword arrays may remain stored safely; do not replace whole collections. If the separate route migration is applied later, use only its guarded field-backup rollback and retain edits created after migration.

## Manual Google Business Profile checklist

- Confirm ownership of the existing genuine GD Homes profile; supply the verified profile link before publishing it as the business identity.
- Match the actual business name, Jaipur office address, confirmed +91 9828325258 and email to the website. Do not create duplicate profiles or additional fake locality offices.
- Confirm categories, hours, service area and directions. Publish current original office/property photographs with rights to use them.
- Request honest customer feedback only from real customers; do not offer incentives or fabricate reviews. Respond to real questions using accurate services/inventory.
- Use tagged website links without customer data and distinguish profile clicks from submitted/qualified enquiries.

## 30 / 60 / 90-day work plan

**Days 1?30:** Review and approve the coordinated release; provide GSC Page Indexing/Performance exports with date range, authorized GA4/GBP/Bing configuration, verified property pins/PINs and actual rental/commercial availability. Recheck locality eligibility, old URLs and edge HTTPS after release. Establish a qualified-enquiry baseline before setting numerical targets.

**Days 31?60:** Prioritize actual high-impression low-CTR queries and relevant inventory, compare landed-page enquiries, and refine titles only when justified. Review original locality/measurement guides and Hindi counterparts. Publish new combinations only after confirming distinct user value, inventory and evidence; maintain stable existing URLs.

**Days 61?90:** Compare qualified lead outcomes and field CWV by device and landing page. Profile API/MongoDB queries against actual catalogue scale. Consolidate overlapping pages, refresh sold/expired inventory and pursue genuine Jaipur partnerships, relevant citations and editorial opportunities with authorization. No spam directories, fake reviews or paid manipulative links.

## Remaining unverified or blocked items

No authorized external performance/keyword account data is available, so no volume, competition, rank, trending or conversion gains are asserted. No new city coverage, legal approval verification, postal facts, business profile, testimonials or property inventory was invented. New legal/locality research, full Hindi localization, commercial listing workflow, geospatial query rewrite, external schema validation and advanced qualified/deal CRM remain separate work. Admin production browser interaction was not performed; its build plus protected API tests passed. Live deployment, public route migration, actual server HTTPS configuration and Search Console submissions remain pending approval/access.

References: Google title-link guidance (https://developers.google.com/search/docs/appearance/title-link), supported meta tags (https://developers.google.com/search/docs/crawling-indexing/special-tags), and spam/keyword-stuffing guidance (https://developers.google.com/search/docs/essentials/spam-policies#keyword-stuffing). The full earlier architecture and security limitations remain in docs/ENTERPRISE-SEO-STATUS.md and docs/SECURITY-PRODUCTION-REPORT.md.

## Property keyword controls follow-up

The property editor now includes optional primary keyword, secondary keyword and semantic phrase fields alongside its title, description, social image and noindex controls. Placeholders show generated defaults from the current draft. Default primary is the actual listing name; secondary defaults use actual type, locality, transaction and positive bedroom count. Plot defaults omit BHK and approval assertions, rental defaults omit sale phrases, and locality normalization avoids appending Jaipur twice. No keywords or property facts are written automatically to existing database records.

Optional fields on Property.seo are primaryKeyword (up to 160 characters), secondaryKeywords and semanticKeywords (up to 10 phrases, 120 characters each). Backend validation rejects invalid arrays/types and excessive lengths, trims/deduplicates valid entries, and preserves existing fields when an older editor omits them. Empty primary reverts to generated defaults; an explicit empty secondary array clears its custom list. Semantic phrases remain planning inputs and are not inserted into visible content. Existing authorized property save/authentication and refresh behavior remain.

Property metadata precedence: page-level admin mapping, then property keyword overrides, then generated factual defaults. Existing title/description precedence, canonical, redirects and noindex policy are preserved. Targeted backend tests cover validation, older editor preservation and factual defaults. Full frontend tests/lint and builds passed during this follow-up; final build and HTTP evidence are recorded with the property keyword verification artifact. No production property save was performed.

Final follow-up verification, 23 December 2026: three actual property pages (DS Enclave, Shree Ji Vihar II and the Sodala 3 BHK apartment) returned 200 with canonical URLs and generated property-specific keyword defaults in the server HTML. Evidence: reports/seo/property-keyword-verification.json. Fifteen targeted backend tests passed again; prior final frontend/admin builds and full frontend lint/tests passed. Initial restricted-network preview returned 503 while the public API was unreachable from that process; after authorized public-API access the read-only preview passed. No customer or property record was modified.

## Shared schema / admin preview follow-up

The existing property JSON-LD generation now lives in backend/lib/property-schema.ts and is shared by the public property detail page and the admin Page customization panel. The admin preview uses the last saved listing and the configured public HTTPS website origin read from its authenticated settings endpoint. It does not claim to show unsaved edits or certify Google rich-result eligibility. New listings show an explanation until they have been saved. JSON is displayed as escaped React text, not executed.

The generator preserves actual listing name, description, canonical URL, images, supplied dates, locality, positive bedroom/bathroom counts and advertised offer basis. No ratings, approval assertions or coordinates were added. Missing bathrooms/pins remain omitted. Plot range prices require the supplied per-gaj pricing object; rate-only plots retain UnitPriceSpecification. Public JSON-LD still uses the established safe serializer. The dedicated tests cover rental price/business function, absent unknown bathrooms/pins/reviews, plot ranges, rate-only measurements and rejecting a non-HTTPS schema origin.

Keyword textarea newline handling was corrected in both page and property keyword editors. This does not alter saved records unless an authorized editor saves a change. External Schema.org/Google validation and interactive admin browser review remain unverified. No production write or deployment was performed.

Final shared-schema verification, 23 December 2026: frontend/admin production builds, frontend lint and backend TypeScript passed. Three dedicated schema/default tests passed. DS Enclave and the Sodala apartment returned 200; each server JSON-LD object exactly matched the shared helper used by the saved-listing admin preview. Evidence: reports/seo/shared-property-schema-verification.json. This compares functional output and syntax, not external rich-result eligibility or an interactive browser review.
