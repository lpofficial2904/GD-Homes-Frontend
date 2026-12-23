# GD Homes live website audit

Checked 2026-12-22T10:12:06.445Z. Read-only review of https://gdhomes.in/. No production code, database or forms changed.

## Verified coverage

- 44 distinct public HTML destinations checked: all returned 200. All 34 canonical sitemap URLs were checked.
- No broken internal destination, missing/duplicate H1, missing canonical, duplicate title/description or invalid JSON-LD syntax was recorded by the bounded checker. This checker is not a complete semantic SEO assessment.
- 61 discovered first-party image/script/stylesheet asset URLs returned 200 to HEAD requests. Availability does not certify visual quality, resolution or decoded rendering.
- All complete HTML documents contained one H1 and content. 34 pages streamed content outside the first main segment; their initial loading text must not be mistaken for a blank rendered page.
- 12 property detail pages were checked. No forms, calls, WhatsApp messages or admin changes were submitted.
- Browser host was unavailable. Mobile visual layout, interactive filters/wishlist, enquiry delivery and authenticated admin publishing were not verified in this live audit.

## Priority findings

| Priority | Finding | Evidence / next action |
|---|---|---|
| High | Inventory-backed locality pages remain noindex | `/jaipur/ajmer-road`, `/jaipur/vaishali-nagar`, `/jaipur/sanganer` return 200 but noindex. Improve/review their unique content and release the prepared eligibility fixes; retain noindex for genuinely empty pages. |
| High | HTTP does not redirect | Direct `http://gdhomes.in/` returned 200 without Location. Configure the actual hosting edge to redirect to HTTPS and recheck. HTTPS canonical is useful but does not replace this redirect. |
| Medium | Unknown apartment bathrooms show zero | Homepage, apartment details and several collections show `0 Bathrooms`; 10 checked pages affected. Use Not specified or omit unknown counts. Workspace fix exists but is absent from live output. |
| Medium | Property URLs are still UUIDs | All 12 checked details use `/properties/:uuid`. Not inherently unindexable; readable saved slugs need the prepared coordinated release, single-hop redirects and canonical/internal-link update. Do not break old URLs. |
| Medium | Homepage H1 is generic | Live H1: Find your place. In Jaipur. Metadata title already targets buy/sell/rent. Prepared property-intent H1 is not live. |
| Medium | Rental discovery lacks actual supply | Rent page is 200 and displays No matching listings are available here yet, with zero rental results. Do not fabricate inventory. Add genuine listings to support rental-intent usefulness. |
| Low | Long/truncated landing-page descriptions | Several curated buyer descriptions end mid-word. Rewrite concise complete sentences when publishing the next release. Google may generate its own snippets. |
| Low | Repeated branding in privacy title | Privacy Policy title repeats GD Homes. Clean up title-template composition. |

## SEO suitability for Jaipur

- Buy: strongest existing scope. Actual plot projects, two apartments, asking rates/areas, locality collections and five focused buyer landing pages provide relevant searchable content. Inventory is heavily concentrated in plots.
- Sell: dedicated indexable seller page, explanatory copy and listing/enquiry calls to action are present. Form opening/submission still needs browser and safe-delivery testing.
- Rent: dedicated indexable page and relevant guidance are present, but actual rental inventory is empty; do not claim a strong rental catalogue.
- Technical foundation: unique titles/descriptions, canonical tags, one H1 per complete document, crawlable property URLs, sitemap index, robots declaration and JSON-LD syntax passed observed checks. Syntax is not Schema.org/Google rich-result eligibility certification.
- Local relevance: phone/address/contact page and actual Jaipur locality/price details are present. Priority locality noindex and limited verified location content constrain the current opportunity. No current GSC position, traffic change, keyword volume or ranking outcome was measured.

## Redirects and robots

- http://gdhomes.in/: 200
- https://www.gdhomes.in/: 308 ? https://gdhomes.in
- https://gdhomes.in/buy-property-in-jaipur/: 308 ? /buy-property-in-jaipur
- https://gdhomes.in/seo-audit-missing-page-20261222: 404

www and trailing-slash normalization currently use permanent 308 responses. The nonexistent test URL correctly returned 404. Robots allows public pages and media and declares https://gdhomes.in/sitemap.xml; private API/admin paths are excluded. Empty categories/localities and wishlist noindex are generally intentional.

## Live mobile performance

Single Lighthouse lab run against the deployed homepage: **Performance 70 / Accessibility 97 / Best practices 96 / SEO 100**. LCP **4.3s**, total blocking time **570ms**, CLS **0.01**. No run warnings or console errors were recorded. LCP exceeds the 2.5s target; TBT is a lab diagnostic and is not field INP. SEO 100 reflects the automated checklist, not content quality, Google indexing eligibility for every route or ranking. These results are distinct from newer local-build scores. Full report: workspace `reports/performance/live-home-mobile-2026-12-22.json`; portable summary: `live-mobile-lighthouse-summary-2026-12-22.json`.

## All observed pages

| URL | HTTP | Index directive | Main content in complete HTML |
|---|---:|---|---|
| [/](https://gdhomes.in/) | 200 | indexable | Present |
| [/our-story](https://gdhomes.in/our-story) | 200 | indexable | Present |
| [/connect-with-us](https://gdhomes.in/connect-with-us) | 200 | indexable | Present |
| [/privacy-policy](https://gdhomes.in/privacy-policy) | 200 | indexable | Present |
| [/guides/jaipur](https://gdhomes.in/guides/jaipur) | 200 | indexable | Present |
| [/listing-information-policy](https://gdhomes.in/listing-information-policy) | 200 | indexable | Present |
| [/properties](https://gdhomes.in/properties) | 200 | indexable | Present |
| [/property-types/flats](https://gdhomes.in/property-types/flats) | 200 | indexable | Present |
| [/buy-property-in-jaipur](https://gdhomes.in/buy-property-in-jaipur) | 200 | indexable | Present |
| [/rent-property-in-jaipur](https://gdhomes.in/rent-property-in-jaipur) | 200 | indexable | Present |
| [/sell-property-in-jaipur](https://gdhomes.in/sell-property-in-jaipur) | 200 | indexable | Present |
| [/jaipur/sodala](https://gdhomes.in/jaipur/sodala) | 200 | indexable | Present |
| [/jaipur/narayan-vihar](https://gdhomes.in/jaipur/narayan-vihar) | 200 | indexable | Present |
| [/jaipur/diggi-road](https://gdhomes.in/jaipur/diggi-road) | 200 | indexable | Present |
| [/properties/4a4fe13d-6f59-4205-ad2c-09f128c13364](https://gdhomes.in/properties/4a4fe13d-6f59-4205-ad2c-09f128c13364) | 200 | indexable | Present |
| [/properties/c2774385-a8d0-40dc-9198-ac3db1a377d4](https://gdhomes.in/properties/c2774385-a8d0-40dc-9198-ac3db1a377d4) | 200 | indexable | Present |
| [/properties/936b2ab8-fe57-487e-b9e0-93ea577011d8](https://gdhomes.in/properties/936b2ab8-fe57-487e-b9e0-93ea577011d8) | 200 | indexable | Present |
| [/properties/b55efdac-4ad0-491d-8182-f245a92064f4](https://gdhomes.in/properties/b55efdac-4ad0-491d-8182-f245a92064f4) | 200 | indexable | Present |
| [/properties/1625bd51-31ce-473f-8607-51056ea6a757](https://gdhomes.in/properties/1625bd51-31ce-473f-8607-51056ea6a757) | 200 | indexable | Present |
| [/properties/63d96639-660b-48cd-9698-093a503c9e47](https://gdhomes.in/properties/63d96639-660b-48cd-9698-093a503c9e47) | 200 | indexable | Present |
| [/properties/c40d89d6-c144-4238-87a6-c4ab0f969563](https://gdhomes.in/properties/c40d89d6-c144-4238-87a6-c4ab0f969563) | 200 | indexable | Present |
| [/properties/b0b10996-a012-468f-a328-151da14bf5ab](https://gdhomes.in/properties/b0b10996-a012-468f-a328-151da14bf5ab) | 200 | indexable | Present |
| [/properties/0ef96750-0687-40d9-aefe-6fdde61b0c7c](https://gdhomes.in/properties/0ef96750-0687-40d9-aefe-6fdde61b0c7c) | 200 | indexable | Present |
| [/properties/172c9780-7026-4044-81da-e84436cb2ef4](https://gdhomes.in/properties/172c9780-7026-4044-81da-e84436cb2ef4) | 200 | indexable | Present |
| [/properties/dc1327a6-de4a-4787-a239-d9a2300227fc](https://gdhomes.in/properties/dc1327a6-de4a-4787-a239-d9a2300227fc) | 200 | indexable | Present |
| [/properties/87e5ac6a-7e35-4ee6-8e26-477f1bd0a821](https://gdhomes.in/properties/87e5ac6a-7e35-4ee6-8e26-477f1bd0a821) | 200 | indexable | Present |
| [/guides/jaipur/compare-plot-prices-and-gaj-measurements](https://gdhomes.in/guides/jaipur/compare-plot-prices-and-gaj-measurements) | 200 | indexable | Present |
| [/guides/jaipur/prepare-a-jaipur-property-listing](https://gdhomes.in/guides/jaipur/prepare-a-jaipur-property-listing) | 200 | indexable | Present |
| [/guides/jaipur/check-a-jaipur-property-before-a-site-visit](https://gdhomes.in/guides/jaipur/check-a-jaipur-property-before-a-site-visit) | 200 | indexable | Present |
| [/buy/jaipur/ajmer-road/residential-plots](https://gdhomes.in/buy/jaipur/ajmer-road/residential-plots) | 200 | indexable | Present |
| [/buy/jaipur/diggi-road/residential-plots](https://gdhomes.in/buy/jaipur/diggi-road/residential-plots) | 200 | indexable | Present |
| [/buy/jaipur/vaishali-nagar/2-bhk-flats](https://gdhomes.in/buy/jaipur/vaishali-nagar/2-bhk-flats) | 200 | indexable | Present |
| [/buy/jaipur/sodala/3-bhk-flats](https://gdhomes.in/buy/jaipur/sodala/3-bhk-flats) | 200 | indexable | Present |
| [/buy/jaipur/plots-under-20-lakh](https://gdhomes.in/buy/jaipur/plots-under-20-lakh) | 200 | indexable | Present |
| [/property-types/villas](https://gdhomes.in/property-types/villas) | 200 | noindex | Present |
| [/property-types/independent-houses](https://gdhomes.in/property-types/independent-houses) | 200 | noindex | Present |
| [/jaipur/mansarovar](https://gdhomes.in/jaipur/mansarovar) | 200 | noindex | Present |
| [/jaipur/vaishali-nagar](https://gdhomes.in/jaipur/vaishali-nagar) | 200 | noindex | Present |
| [/jaipur/jagatpura](https://gdhomes.in/jaipur/jagatpura) | 200 | noindex | Present |
| [/jaipur/sanganer](https://gdhomes.in/jaipur/sanganer) | 200 | noindex | Present |
| [/jaipur/malviya-nagar](https://gdhomes.in/jaipur/malviya-nagar) | 200 | noindex | Present |
| [/jaipur/ajmer-road](https://gdhomes.in/jaipur/ajmer-road) | 200 | noindex | Present |
| [/property/jaipur/pincode/302020](https://gdhomes.in/property/jaipur/pincode/302020) | 200 | noindex | Present |
| [/wishlist](https://gdhomes.in/wishlist) | 200 | noindex | Present |

## Evidence and limits

Machine-readable files: `live-complete-audit-2026-12-22.json` and `live-content-assets-2026-12-22.json`. The local implementation report describes newer workspace code; it must not be conflated with what is deployed. This live audit does not authorize deployment, route migration, Nginx changes or GSC submissions.
