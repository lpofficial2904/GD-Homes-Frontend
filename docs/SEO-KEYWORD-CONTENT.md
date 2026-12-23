# Contextual keyword content pass

Updated 22 December 2026. Workspace content changes; not a live deployment or ranking outcome.

| Search intent | Relevant content destination |
|---|---|
| Property near me / property in Jaipur | Homepage FAQ and the all-property collection guidance |
| Plot near me / plots for sale in Jaipur | Plot collections and the homepage plot-search FAQ |
| Property for rent near me / rental property in Jaipur | Rental collection guidance, rental terms and enquiry options |
| Buy property / property for sale in Jaipur | Sale collections, buyer guidance and actual property detail headings |
| Sell property / villa for sale or rent | Seller guidance and listing FAQs; About service summaries |
| Property in Mansarovar or Sanganer | Existing locality collections, specific enquiry/owner FAQ and Contact guidance |
| Property in Jhotwara | Homepage, seller and Contact requirement copy; no new availability claim or thin location landing page |
| Villas for sale / villa for rent in Jaipur | Existing villa collection headings and context-specific comparison guidance; empty collections keep their noindex policy |

The public content uses correct natural spellings (Mansarovar, Sanganer, Jhotwara; property for sale, buy property). Misspellings and identical keyword lists are not repeated on every page. Policy/privacy/wishlist utility text retains its purpose. Locality/type/purpose guidance is rendered server-side on the existing discovery templates, without generating new routes. Individual property overview headings use the listing?s actual type, transaction and locality unless the owner has supplied a custom heading. Existing metadata/custom copy overrides remain authoritative.

Near-me instructions explain optional device location, manual locality selection and the saved-pin limitation. Empty collections explicitly identify the absence of published listings and provide enquiry/listing links. Property prices, pins, addresses, availability, approvals, customer records and the database are not rewritten.

Source: [Google Search keyword-stuffing guidance](https://developers.google.com/search/docs/essentials/spam-policies#keyword-stuffing). Placement follows the page intent rather than a sitewide list of towns and search phrases. This work does not establish indexing, traffic, ranking or lead increases.

## Verification

Production build and ESLint passed. Twelve representative production-preview URLs returned 200, one H1 each, and the expected page-specific phrase in complete server HTML. Checked homepage, buy/rent, plots/villas, Mansarovar/Sanganer, seller, Our Story, Contact, blog and an actual Ajmer Road property. Empty rental/villa/Mansarovar collections retain noindex and honest empty-state copy. Evidence: reports/seo/keyword-content-verification.json.

## Search snippet continuation

Discovery metadata now describes the actual transaction/category/locality: per-gaj plot comparison, monthly rental terms or sale asking amounts. Empty collections state that no listings are published. Admin page-level overrides remain authoritative. Our Story and Contact titles include their business/property intent; no invented local office, additional landing-page namespace or guaranteed ranking claim was added.

## Category and locality coverage follow-up

Nearby guidance now distinguishes flats/villas to buy from flats/villas for rent, in addition to plots and all-property searches. Locality collections explain buying, selling and renting using their actual locality name. Inventory price headings and discovery anchor text identify their locality clearly. The shared footer uses a short natural Jaipur buy/sell/rent invitation across public pages; no sitewide block of repeated neighbourhood keywords was added. Corrected a question-mark apostrophe in the nearby guidance.

## Requested meta-keywords support

The native shared pageMetadata helper now supplies concise contextual keywords based on the page title, route category, buy/rent/sell intent and actual route locality. Managed admin target keywords are included without overwriting title/description overrides. Utility pages keep their own subject and do not inherit a sales keyword list. These tags are descriptive only: Google explicitly ignores meta keywords for indexing and ranking (https://developers.google.com/search/docs/crawling-indexing/special-tags#unsupported). Visible keyword content, canonical/indexing eligibility and existing live-vs-workspace deployment limits remain as documented above.
