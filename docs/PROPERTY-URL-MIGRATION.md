# Property URL architecture migration — 21 December 2026

## Audit and implemented changes

The application remains Next.js 16 / React 19 with Express 5, Node 24 and Atlas. Internal property IDs remain unchanged. The earlier public route contained UUIDs, followed by a transitional city/area/title/reference route. Both are now resolved to the requested ID-free route:

`/jaipur/ajmer-road/plots/shree-ji-vihar-ii`

`backend/lib/property-url.ts` owns normalization, reserved names, category mapping, route allocation and lookup. Property `route` stores `slug`, `citySlug`, `areaSlug`, `propertyTypeSlug`, `canonicalPath`, and `previousPaths`. Initial names prefer supplied project names; otherwise a trailing size suffix is removed from the listing title. Same-scope duplicates receive deterministic `-2`, `-3` suffixes. Allocation respects saved and historical routes. Ordinary title/location edits preserve a saved URL. Explicit admin slug edits validate conflicts and save the prior path. Existing transaction serialization and a partial unique canonical-path MongoDB index protect persisted allocation.

Public cards, recommendations, collections, canonical metadata, property JSON-LD and sitemap entries use the same path helper. UUID APIs, wishlist IDs, references and enquiry relations remain internal IDs. The frontend proxy issues a direct **HTTP 301** to the current canonical route for UUID, transitional and saved historical paths. Invalid properties continue to return 404. The Next page resolver is a fallback during proxy/backend failures; its framework fallback is a 308 redirect.

Admin Page customization now has a property slug editor and saved-URL preview. Existing title/description fields, counters and automatic defaults remain available. No new social-image override or separate indexing toggle has been added in this pass.

Public lookup: `GET /api/properties/by-slug/:city/:area/:type/:slug`. It validates all segments, uses the unique canonical-path index when migrated and preserves a catalogue fallback for unmigrated installations. Public projection and company-contact replacement are maintained. Unpublished properties are excluded.

## Migration and rollback

Run from the **backend** directory with its private existing environment. The default is read-only:

```powershell
node scripts/migrate-property-urls.mjs
```

The actual Atlas preview found **18 route additions, zero invalid records**. It did not change records. Apply only after explicit migration approval and a verified private Atlas backup:

```powershell
node scripts/migrate-property-urls.mjs --apply
```

This adds route fields without deleting/recreating properties. It stores a private field-only rollback file under ignored `data/backups/`. Repeating the migration after successful application makes no further changes. Restore only the route fields using the exact printed backup filename:

```powershell
node scripts/migrate-property-urls.mjs --rollback data/backups/property-urls-TIMESTAMP.json
```

Rollback refuses to overwrite a later route edit. Do not remove the uniqueness index or restore whole customer collections to reverse this migration. Deploy the migration tool and shared modules together, apply the approved route migration, then release the compatible frontend/admin. An unmigrated fallback is provided, but migration should precede public URL rollout so subsequent edits cannot regenerate unsaved paths.

## Verification

- Backend typecheck and full backend test suite passed.
- Frontend full test suite passed after updating route expectations.
- Frontend and admin production builds passed.
- Actual Shree Ji inventory preview: old UUID URL returned 301; `/jaipur/ajmer-road/plots/shree-ji-vihar-ii` returned 200 with matching canonical HTML.
- Unit checks cover duplicate allocation, stable URLs after ordinary edits, explicit slug redirects and reserved/conflicting slugs.

## Deployment and scope still pending

No production migration or deployment was performed. Production server access/configuration is not available in this workspace, so exact PM2/Nginx mutations cannot be verified here. Existing production applications must not be modified speculatively. After an approved release, verify the redirect with `curl -I`, inspect page source/canonical/schema, fetch `/sitemap.xml` and `/sitemaps/properties.xml`, and submit the index in the existing verified GSC property. Keep old redirects indefinitely and inspect Page Indexing/404 reports.

The full attached 26-section brief is **not completed by this route pass**. Existing locality/category buying routes, guides, filter forms, business schema, robots and split sitemaps are preserved. Additional city service areas require business authorization and inventory; the site still accepts Jaipur listings only. The proposed city/intent/category URL namespace, query-synchronized advanced filter expansion, `/blog` migration/history, sitemap alias endpoints, expanded breadcrumbs, individual social/indexing controls, external rich-result validation, mobile visual checks, field Core Web Vitals and production server/GSC checks remain to implement or verify. No rankings, field performance or Google indexing outcomes are claimed.
