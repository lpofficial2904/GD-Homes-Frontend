# GD Homes SEO implementation and remaining work

Updated 21 December 2026. Canonical domain: **https://gdhomes.in**. This report describes workspace code, not a production deployment or a promise of rankings/leads.

## Verified evidence

- Frontend and backend full automated suites passed after the attribution addition. Additional targeted attribution, admin-access and SEO-policy tests passed, including duplicate prevention and attribution sanitization. Backend typecheck passed. Frontend lint had zero errors; its one unused-import warning was subsequently removed.
- Frontend production build passed with 29 route entries, including dynamic property, locality, PIN, curated buy and guide routes. Admin production build passed.
- An isolated authenticated API integration test verified SEO save/read-back, history actor, website-refresh notification and preservation of saved data after an invalid edit. It used temporary JSON storage and did not alter live Atlas settings. Targeted lint recheck passed without warnings.
- `health-latest.json`: bounded local production-preview crawl, 44 HTML pages, 34 sitemap URLs, zero recorded issues. Its scope is metadata presence, canonical consistency, one H1, JSON-LD parsing, observed links, image alt attributes, HTTP responses and sitemap/index directives. This does not prove Google rich-result eligibility or field Core Web Vitals.
- Original production baseline: `baseline-live-existing-audit.txt`. Its existing-route audit stopped at the unreachable `/our-story` internal-link check. The deployed site and workspace are not equivalent.
- New bounded production crawl: `health-live.json`, 37 HTML pages, 32 sitemap URLs. Four new workspace destinations returned 404 on the deployed site: `/our-story`, `/connect-with-us`, `/guides/jaipur` and `/listing-information-policy`. These are deployment gaps, not claims that every existing production URL is broken.
- No customer forms were submitted by the crawlers. No production deployment was performed.

## What changed

The shared SEO policy now controls which inventory and locality pages enter sitemaps. Empty, unapproved or insufficiently described locality pages remain accessible with `noindex`; invented map pins, PINs and price estimates are never used. Existing property IDs and public navigation URLs remain intact. Sample inventory is excluded from SEO inventory.

The sitemap index separates static pages, real published properties, eligible localities, guides, curated buying pages and exact supplied property PINs. Actual update dates and property images are included where available. Search/filter queries are kept out of the index with response directives; marketing parameters do not create alternate canonical pages. Wishlist remains crawlable so its noindex directive can be read.

Authenticated **SEO & Content** administration provides actual catalogue issues, locality eligibility, page title/description overrides, target-keyword mapping, source-backed location records, guide publishing, constrained legacy redirects and change-history summaries. MongoDB collections are `seo_settings` and `seo_changes`; JSON mode has separate atomic configuration and history files. Existing website settings and live refresh remain in place. SEO mutations trigger the existing website update channel.

There are nine existing locality/road records and seven source-backed postal-office references. Postal offices are not neighbourhood boundaries. A property joins a PIN landing page only when its own supplied PIN matches. Five curated buying intents are supported, rather than arbitrary indexable filter combinations. Unknown landing-page combinations return 404.

Three original English guides cover plot measurements/prices, preparing listings and pre-visit checks. Sources, organization authorship and actual content dates are visible. Hindi routes and paired hreflang are supported, but no Hindi editorial translation has been published in this implementation. Advertiser declarations remain distinct from independent approval verification.

New enquiries can carry sanitized first-party source attribution. Optional landing/referrer/campaign storage is limited to the browser tab and requires analytics permission. Without permission, only the submission path is attached. No query strings, full referrer URLs, click IDs or device coordinates are attached. Names and contact details are not sent in analytics event payloads. Contact clicks are events, not confirmed leads. Duplicate submissions within one minute are rejected before another email is sent; a six-enquiry/ten-minute per-email limit and a honeypot provide basic abuse controls. Distributed abuse prevention still needs deployment-specific controls.

Public catalogue reads now use a published-property projection instead of loading customer enquiries and private contacts. Additional ordinary MongoDB indexes support status/location/purpose and supplied PIN queries. Nearby sorting continues to use actual saved points; a database-native geospatial query engine has not been introduced.

## Priority issue register

| Severity | Finding | Current state / next action |
|---|---|---|
| High | Workspace changes are not deployed | Build and test gates passed; production rollout requires explicit authorization and server access. |
| High | Missing actual map pins / property PINs | Dashboard flags them. Advertiser/admin must supply verified data; never infer it from a locality label. |
| High | Google performance accounts unavailable | Obtain authorized GSC, GA4 and verified GBP details; no ranking, volume, traffic or conversion results claimed. |
| Medium | Small locality samples | Price summaries suppressed below three comparable listings; labels explicitly say asking prices. |
| Medium | New content needs ongoing review | Organization-authored starter guides exist; qualified legal/editorial review and broader topic coverage remain pending. |
| Medium | Lifecycle limited to existing publication states | Dedicated sold/rented/expired handling and historical availability pages remain unimplemented. |
| Medium | Performance not field-measured | HTTP crawl timing is recorded; mobile Lighthouse, CrUX/Search Console CWV and representative image/network profiling remain pending. |
| Medium | Single administrator privilege model | Existing authentication/origin protection retained; separate author/reviewer/publisher roles are not implemented. |
| Medium | External schema tools not exercised | JSON syntax verified locally; submit representative URLs to Rich Results Test and Schema Markup Validator after staging/deployment. |

## Forty-phase coverage

“Implemented” means the stated code exists; it does not imply the entire ambitious phase or external work is complete.

| Phase | Status and limits |
|---|---|
| 1 Audit | Local bounded crawl and live baseline recorded; external indexing/account audit pending. |
| 2 Competitors | Public listing-pattern observations recorded below; no automated ranking intelligence. |
| 3 Hyperlocal architecture | Shared location registry and eligibility controls implemented; broad Jaipur coverage awaits verified records/content. |
| 4 PIN pages | Seven postal references and exact-inventory matching implemented; no fabricated property PINs. |
| 5 Programmatic engine | Five curated intents, quality gate and empty-page suppression implemented; unlimited combinations intentionally unavailable. |
| 6 URL architecture | Existing routes preserved, canonical helpers and controlled legacy redirects implemented. |
| 7 Keywords | Editable keyword/page mapping and initial intent map below; volumes/difficulty unavailable. |
| 8 Next.js technical | Server metadata, directives, canonical paths, real 404s and sitemaps implemented. |
| 9 On-page | Page overrides and unique inventory/locality copy supported; editorial expansion pending. |
| 10 Property SEO | Existing visible property facts/schema retained; per-property social image restored. |
| 11 Entities | Existing business identity plus shared location/inventory context retained; further verified entity enrichment pending. |
| 12 Schema | Existing business/collection/property schemas plus guide Article added; external validators pending. |
| 13 Maps/local SEO | Existing office/contact page retained; GBP verification, office/team photography, hours and genuine reviews require owner evidence. |
| 14 Nearby | Existing permission-based GPS/distance sorting retained; PIN/Hindi aliases and 20km option added; native geospatial engine/map search pending. |
| 15 AI discovery | Crawlable sourced content and clear facts implemented; no special AI-ranking guarantee. |
| 16 Content | Three guides and publishing workflow implemented; complete topic clusters pending review/resources. |
| 17 Original data | Comparable asking-price range/sample methodology implemented; no market index, transaction data or appreciation claims. |
| 18 Internal links | Eligible location, guide, curated-intent and property links implemented; local crawl found no orphan sitemap pages. |
| 19 Crawl budget | Facet directives, exclusions and bounded curated routes implemented; server-log analysis pending. |
| 20 Sitemaps | Split XML sitemap infrastructure implemented and crawled locally. |
| 21 Robots | Environment indexing switch and private endpoint exclusions retained; wishlist directive made crawlable. |
| 22 Performance | Public read projection improved; field CWV and measured frontend optimization pending. |
| 23 Media | Existing alt/gallery support retained, sitemap images included; no unverified video schema. |
| 24 Mobile | Existing mobile navigation, full-card links and contact bar retained; visual/device regression review pending. |
| 25 Hindi | Hindi guide routing and paired hreflang implemented; reviewed translations/language switcher pending. |
| 26 Leads | Existing enquiry/contact/listing flows retained; duplicate guard and source context added; no lead-volume guarantee. |
| 27 Attribution | Sanitized consent-aware first-party source fields implemented; complete CRM/deal attribution pending. |
| 28 Analytics | Existing consent-gated GA4 and verification configuration retained; authorized IDs/accounts pending. |
| 29 Dashboard | Actual stored-catalogue/content/lead summaries and editing implemented; Google ranking metrics unavailable. |
| 30 Monitoring | Repeatable bounded health command/report implemented; no scheduled production job configured. |
| 31 CTR/rankings | Metadata controls available; experiments require actual impression/click baselines. |
| 32 Trust | Source/editorial/correction policy implemented; named experts, original team media and reviews require verification. |
| 33 Off-page | Outreach plan below; no messages, links, paid placements or citations submitted. |
| 34 Lifecycle | Existing publish/draft/archive preserved; sold/rented/expiry workflow pending. |
| 35 Security/privacy | Existing private API/auth retained, source sanitization/privacy copy and spam controls added; full security assessment pending. |
| 36 Database | Published projection and ordinary indexes implemented; geospatial queries, pagination and load profiling pending. |
| 37 QA | Automated suites/builds and local crawl completed; full device, external schema and production smoke tests pending. |
| 38 Deployment | Runbook below; no deployment authorized/performed. |
| 39 Roadmap | Evidence-dependent 180-day plan below. |
| 40 Deliverables | This report, source/intent map, roadmap and machine-readable local audit delivered; account-dependent reports pending. |

## Keyword and competitor opportunity map

This is an intent map, not researched keyword volume or a ranking claim.

| Intent | Canonical destination | Opportunity |
|---|---|---|
| Buy property in Jaipur | `/buy-property-in-jaipur` | All genuine sale categories together, clear budget/category controls. |
| Plots on Ajmer Road / Diggi Road | `/buy/jaipur/ajmer-road/residential-plots`, `/buy/jaipur/diggi-road/residential-plots` | Explain gaj rate versus total plot price and display actual size ranges. |
| 2 BHK Vaishali Nagar | `/buy/jaipur/vaishali-nagar/2-bhk-flats` | Supplied furnishing, floor area and asking price; avoid fabricated locality averages. |
| 3 BHK Sodala | `/buy/jaipur/sodala/3-bhk-flats` | Explain the supplied semi/fully furnished options. |
| Jaipur plots under 20 lakh | `/buy/jaipur/plots-under-20-lakh` | Match actual minimum total asking price, not rate per gaj. |
| Property PIN search | `/property/jaipur/pincode/[code]` | Exact property PIN inventory; empty pages stay out of sitemap. |
| Plot/document questions | `/guides/jaipur` and source-linked articles | Practical measurements, listing preparation and questions for verification. |

Observed public competitor pages combine locality, property type and budget filters. Relevant examples: [Magicbricks Ajmer Road plots](https://www.magicbricks.com/residential-plots-land-for-sale-in-ajmer-road-jaipur-pppfs), [Magicbricks Vaishali flats](https://www.magicbricks.com/flats-in-vaishali-nagar-jaipur-for-sale-pppfs), [Housing Ajmer Road plots](https://housing.com/in/buy/jaipur/ajmer-road-gid/plots-fid/?page=6). GD Homes can improve clarity through original listing photographs, accurate named projects, source/approval distinctions, response handling and useful measurement explanations. No competitor traffic, rank, backlinks or transaction prices were measured.

## Sources and account setup

- [Google Search Essentials](https://developers.google.com/search/docs/essentials) and [spam policies](https://developers.google.com/search/docs/essentials/spam-policies): helpful crawlable content and avoidance of scaled thin pages.
- [Google faceted navigation guidance](https://developers.google.com/crawling/docs/faceted-navigation): keep filter combinations from creating unnecessary crawl space.
- [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): foundational SEO applies; no special file/schema guarantees inclusion.
- [India Post postal-office reference](https://www.indiapost.gov.in/Financial/DOP_PDFFiles/PostOfficesOnline.pdf): office/PIN associations only, not locality boundaries.
- [Rajasthan RERA](https://rera.rajasthan.gov.in/) and [JDA residential schemes](https://jda.rajasthan.gov.in/content/raj/udh/jda---jaipur/en/other-initiatives/residential-schemes.html): official starting points for independent checks; no blanket project approval inferred.

Owner actions: verify the existing real Google Business Profile and NAP; provide genuine business hours, office/team photographs and authorized services; select accurate categories without keyword-stuffed business names; publish relevant updates and respond to genuine reviews without incentives. Add the canonical website link with non-personal campaign tags. Provide an authorized GA4 measurement ID and GSC verification/access. Verify the HTTPS domain property, submit `/sitemap.xml`, inspect representative URLs and monitor Page Indexing/CWV reports. Do not create virtual offices or duplicate area profiles.

## Safe deployment and rollback

1. Back up private Atlas records, current deployment files and environment configuration securely; do not commit backups, customer data or secrets. Keep the existing media store intact.
2. Run backend `npm run typecheck` and `npm test`; frontend `npm test` and `npm run build`; admin `npm run build`. Run `npm run seo:health -- http://localhost:3100 https://gdhomes.in ../reports/seo/health-latest.json` against a running production preview. External schema and mobile visual checks remain required.
3. Confirm frontend/admin/backend production origins, HTTPS, `NEXT_PUBLIC_SITE_URL=https://gdhomes.in`, `PUBLIC_SITE_URL=https://gdhomes.in`, intended indexing flag and private MongoDB URI. Public variables must never include database or email credentials.
4. With explicit deployment authorization, release backend first, then compatible frontend/admin builds. MongoDB SEO collections are additive; do not replace existing properties/enquiries. Keep the previous build for rollback. No destructive migration is required.
5. Smoke-test admin authentication, SEO save/reload, normal website setting save, live refresh in a second tab, property details/contact links, manual/nearby search, robots, sitemap children, real 404s and legacy redirects. Use a clearly identified approved test enquiry only if email submission is explicitly intended.
6. If errors increase, restore prior application builds and environment values. Preserve new/customer records. Restore a prior SEO configuration from private change history only after review; history summaries in the UI are not a one-click restore feature.

## 180-day roadmap

| Period | Work and measurement |
|---|---|
| Days 1–14 | Deploy only after approval; connect accounts, validate real pins/PINs, resolve high-severity issues and establish indexed-page, query, enquiry-quality and mobile CWV baselines. |
| Days 15–30 | Review initial guides with a qualified editor, publish verified business/team information, inspect index coverage and compare submitted enquiries with spam/duplicate rates. Set numeric targets only after the baseline exists. |
| Days 31–60 | Add useful locality details with sources and real inventory, prioritize pages with impressions but poor CTR, publish reviewed Hindi counterparts and test enquiry usability on actual phones. |
| Days 61–90 | Add explicit sold/rented lifecycle, improve native geospatial/paginated queries if profiling warrants it, and address measured mobile bottlenecks. |
| Days 91–120 | Expand evidence-backed guides, original listing media and comparable asking-price summaries; review performance by landing page and qualified enquiry rather than click counts. |
| Days 121–180 | Review content decay and empty pages, consolidate overlapping intents, improve conversion flow using actual feedback, and pursue genuine local partnerships/editorial coverage with explicit outreach authorization. |

No fixed first-page ranking, traffic, appreciation, AI inclusion or lead quantity is promised.
