# Security, routing and production implementation report

21 December 2026. Workspace verification only. No production release, firewall/SSH change or property URL migration was applied.

## Architecture and audit

Public website and separate admin use Next.js App Router, React 19.3.1, TypeScript, native metadata, server components, route handlers, proxy and Next Image/Link. Backend is Express 5 / Node 24 with native MongoDB Atlas driver and JSON development compatibility. Existing property IDs, customer records, brand/layout and authenticated admin APIs are preserved. Website/admin source imports shared models from the sibling `backend/lib` directory: deployments must retain this layout or package those shared modules deliberately.

Initial npm audits reported zero advisories in all three applications. This is an advisory-database result, not evidence of complete security. `npm outdated` and `npm ls --depth=0` were inspected. Next was 16.5.1, Nodemailer 10.6.7; compatible patches were available. No Helmet, React Helmet or React Router frontend packages were added.

## Fixed gaps

| Gap | Implemented control |
|---|---|
| Missing CSP baseline | Shared `backend/lib/security-headers.ts`: enforced object/base/frame restrictions, plus report-only script/style/resource policy in website/admin. No production `unsafe-eval`. |
| HSTS environment risk | Explicit `ENABLE_HTTPS_HSTS=true` opt-in; disabled by default and verified absent on HTTP previews. No speculative includeSubDomains/preload. |
| Missing shared request quotas | `backend/src/api-security.ts`: atomic Atlas counters with TTL, bounded fixed buckets by hashed network identity and route class. JSON mode has process-local counters. Login, admin writes, enquiries, listing submissions, uploads, geocoder/search reads are covered. |
| Spoofable forwarding risk | Express trusts no forwarded client IP by default. Only operator-specified `TRUSTED_PROXY_CIDRS` enables trust. Tests confirm rotating fake X-Forwarded-For values cannot bypass default quotas. |
| Cross-origin public mutations | Exact allowlisted CORS and rejection of untrusted Origin on state-changing requests; no unrestricted credentialed CORS. Existing admin-specific Origin/X-Admin-Request checks remain. |
| Upload type mismatch | Existing binary signature, count, byte-size and UUID naming checks now also verify declared MIME and filename extension. SVG uploads remain rejected; existing published SVG resources keep their sandbox response policy. |
| Internal error diagnostics | `safeValidationError` retains bounded expected validation messages and suppresses driver/filesystem diagnostics. Upload/admin save catches use it. Other public handlers already use generic errors. |
| Missing runtime fallbacks | Native `error.tsx` and `global-error.tsx` in both apps; public `loading.tsx`; no stack/secret rendering. |
| Request handling defaults | Server request/header/keepalive timeouts explicitly configured; optional minimal structured security logs and generated request IDs. |

Helmet supplies API security headers while preserving cross-origin public media compatibility. CSP is not used to authorize API access. Admin HTML has noindex and private no-store. Existing API auth, no-store and JSON-LD escaping (`<` to Unicode escape) remain intact.

## Authentication, secrets and database

Existing admin sessions are opaque random tokens, stored server-side as digests; cookies are HttpOnly, SameSite Strict and Secure in production. Sessions expire after eight hours and invalidate on password change/logout. Existing login failure controls and new shared network quotas both apply. Authorization is checked in the Express router before private data/mutations. No browser localStorage authentication was introduced.

The existing salted **scrypt** password format was retained. It was not silently converted to bcrypt/Argon2, which would require a credential migration and compatibility tests. Password recovery remains the existing interactive operator CLI, not an unauthenticated reset endpoint. The application has a single administrator credential, not multi-user registration: RBAC, email verification and optional MFA were not added or claimed.

No private `.env` was edited or added to Git. Existing database/SMTP credentials stay server-side. Previously shared credentials should be rotated privately by the owner in Atlas/hosting and then updated in the private environment; do not paste replacements into chat. Atlas least-privilege roles, network access and provider-side API-key restrictions cannot be verified from source code and were not changed.

MongoDB queries use explicit validated values, not raw request objects. Zod validates the new slug lookup boundary; existing rich property/settings/enquiry validators remain in place rather than being duplicated. The new rate-limit collection stores hashed identities, counts and expiry, not raw IP addresses, names, messages or credentials. Hashing is minimization, not a claim of irreversible anonymization. The shared provider code is implemented; real multi-worker Atlas load/concurrency testing was not performed. JSON fallback does not provide distributed quotas.

## Dependencies

- Website/admin Next: **16.5.3**; matching website eslint-config-next **16.5.3**.
- Website ESLint: **10.17.0**. Upstream Next lint plugins still advertise ESLint <=9 peer ranges. A compatibility check found ESLint 9 deprecated, so the supported existing 10 line was retained; full lint passes, but upstream peer warnings remain a supply-chain compatibility item.
- Backend Nodemailer: **10.6.8**.
- Added backend production libraries: **helmet**, **cors**, **zod**; development types: **@types/cors**.
- No framework/React major upgrade or `audit fix --force` was performed. Lockfiles updated.
- Final npm audit JSON reports in `reports/security/`: zero reported vulnerabilities in website, admin and backend.

## Routing and SEO continuity

The preceding URL pass remains present: ID-free `/jaipur/ajmer-road/plots/shree-ji-vihar-ii`, saved slug/history fields, exact server-side 301 migration redirects, shared canonical/internal links/schema/sitemap helpers and an additive dry-run/apply/rollback tool. Read-only Atlas preview: 18 additions, no invalid records. **Apply approval remains pending.** See `PROPERTY-URL-MIGRATION.md` for details and unimplemented URL namespace requirements.

Existing native metadata, robots, split sitemaps, consent-gated analytics, sourced guides, contact actions and local inventory controls are retained. Search/filter variants remain excluded from indexing. No automatic new cities, fake market facts/reviews, ranking guarantees or crawler-specific content were introduced. Search crawler access is not restricted by these security headers. No special AI training preference was selected for the owner.

## Verification performed

- Backend TypeScript check and complete automated test suite passed after final error-response changes.
- Frontend complete automated test suite and full ESLint passed.
- Frontend and admin production builds passed on patched Next 16.5.3.
- New tests cover untrusted origins, CORS allowlists, 429/Retry-After, fake forwarding headers, CSP/HSTS configuration, safe error responses. Existing authentication/origin/session/upload/enquiry/catalogue tests remain passing.
- Local production HTTP checks: website and admin return 200, report-only CSP and enforced frame/object policy, no X-Powered-By and no HSTS on HTTP. Admin response also has noindex and no-store.
- Earlier actual-inventory HTTP check: old UUID route 301, requested clean route 200 and matching canonical HTML.
- No intrusive live scan, ZAP run, browser/device visual regression, external schema validation, field Core Web Vitals measurement or production TLS/firewall check was performed.

## Deployment procedure and required configuration

No exact PM2 process names, frontend/admin absolute release paths or Nginx server blocks have been verified in this session. Do not run guessed restart/firewall commands or overwrite aaPanel configuration. Obtain an inventory of the actual processes, owners, reverse proxies and release directories before approving rollout.

In a reviewed staging checkout preserving sibling folders, the reproducible application commands are:

```sh
npm --prefix backend ci
npm --prefix backend run typecheck
npm --prefix backend test
npm --prefix frontend ci
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix admin ci
npm --prefix admin run build
```

Retain the current private environment and persistent media/Atlas data. Configure `PUBLIC_SITE_URL`, exact HTTPS `ADMIN_ORIGIN`, private `MONGODB_URI`/`MONGODB_DB` and SMTP as before. New optional settings are documented in `backend/.env.example`:

- `CORS_ORIGINS`: exact additional browser origins; never `*` for credentials.
- `TRUSTED_PROXY_CIDRS`: only the actual trusted proxy addresses/CIDRs. **Verify this before production:** otherwise requests behind one reverse proxy share a quota; do not set blanket trust or trust arbitrary client-supplied headers. Nginx/Cloudflare must strip/replace forwarding headers and origin access must be restricted appropriately.
- `ENABLE_HTTPS_HSTS=true`: enable in backend/website/admin environments only after end-to-end production HTTPS and all target hosts are verified.
- `SECURITY_LOGGING=true`: emits minimal action/result records with request IDs. It does not yet provide a durable actor-specific admin audit trail.

The Atlas application user needs access to its own `api_rate_limits` collection and TTL index. No external Redis service is required; existing Atlas is reused. On limiter storage failure, protected APIs return 503 rather than disabling protection. Assess this availability tradeoff in staging. SSE streams are exempt from per-request quotas to preserve live updates; proxy connection limits remain a deployment task.

Deploy backend/shared modules and compatible frontend/admin together only after approval. Confirm header ownership across Nginx/Cloudflare/Next to prevent conflicting policies. Monitor report-only browser violations before attempting script CSP enforcement. PPR/static shell scripts are incompatible with naive per-request nonce enforcement; no nonce enforcement was claimed. Allowlisted third-party sources should be verified against real browser integrations before tightening. HSTS rollback cannot immediately undo a browser's cached policy.

Rollback: keep previous builds and lockfiles; restore application artifacts/environment flags, preserving customer records/media and additive rate-limit records. Do not reset Atlas collections or rotate existing admin hashes as a rollback shortcut. If route migration is approved later, use its separate guarded field-only rollback file. Re-run auth, property/enquiry, sitemap/robots, CSP and streaming smoke checks after rollback.

## Remaining work and risk

This is a verified hardening pass, not completion of every item in the broad brief. Remaining: production infrastructure access/review, MFA and multi-user roles if needed, durable per-actor mutation audit, centralized error-monitoring integration, shared session store for multiple backend workers, image re-encoding/malware scanning, owner-approved CAPTCHA configuration if real abuse warrants it, measured native query/pagination optimization and frontend performance, complete location/filter/blog URL expansion, approved property migration and external indexing checks. Public listing/upload flows remain anonymous as existing business functionality requires; quotas/type validation mitigate abuse but do not constitute advertiser identity verification. No claim of 100% security is made.

References consulted: [installed-compatible Next CSP guidance](https://nextjs.org/docs/app/guides/content-security-policy), [OWASP HTTP headers](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html), [OWASP CSP](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [OWASP Next.js security](https://cheatsheetseries.owasp.org/cheatsheets/Nextjs_Security_Cheat_Sheet.html). Local installed Next docs were read before changing framework features.
