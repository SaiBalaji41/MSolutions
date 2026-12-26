# Caching and CDN Strategy — Phase 13

**Date:** 2026-12-26  
**Config File:** [`vercel.json`](file:///c:/Users/LENOVO/Desktop/msolutions/vercel.json) (validated JSON)  
**Status:** `WORKING AND VERIFIED` (configuration syntax validated; live CDN edge headers will take effect and should be verified upon Vercel deployment)

## 1. Configured `Cache-Control` & Indexability Rules

| Path Pattern | `Cache-Control` Header | `X-Robots-Tag` | Rationale |
| --- | --- | --- | --- |
| `/assets/(.*)` | `public, max-age=31536000, immutable` | (default) | Vite emits content-hashed JS/CSS filenames (`index-PGR8Vn3J.js`, `index-CtXTLsER.css`). Safe to cache for 1 year without revalidation; deployments swap hashes automatically. |
| `/images/(.*)` | `public, max-age=2592000, stale-while-revalidate=86400` | (default) | Unhashed WebP/JPEG media cached for 30 days with 1-day SWR for smooth background updates. |
| `/brand/(.*)` | `public, max-age=2592000, stale-while-revalidate=86400` | (default) | Brand SVGs cached for 30 days with 1-day SWR. |
| `/admin/(.*)` | `no-store, max-age=0` | `noindex, nofollow` | Prevents browser, proxy, or CDN caching of administrative UI and prevents search indexing. |
| `/api/admin/(.*)` | `no-store, max-age=0` | `noindex, nofollow` | Guarantees private customer enquiries, quotations, and admin responses are never cached. |
| `/(.*)` (global security headers) | Default platform HTML policy | Per-page `<meta name="robots">` | Security headers (`CSP`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) applied globally. |

## 2. Privacy & Security Safeguards

- **No public caching of private data:** `/api/admin/*` and `/admin/*` explicitly emit `no-store, max-age=0`.
- **No stale HTML trapping hashed bundles:** `/` and SPA fallback routes do **not** receive `immutable` headers, so fresh deployments immediately point clients to new chunk hashes.
- **Asset URL invalidation note:** If an image file in `/images/` is replaced under the same filename before 30 days, either version its filename (e.g., `hero-v2.webp`) or trigger a CDN purge on deployment.

## 3. Recommended Production CDN Additions (Future)

- Serve future public CMS/catalog read-only API endpoints (once connected to PostgreSQL) with `public, s-maxage=60, stale-while-revalidate=300` while keeping all `POST`/authenticated/admin endpoints strictly `no-store`.
- Store uploaded media in S3 / Cloudflare R2 behind a custom CDN domain using immutable UUID-prefixed filenames.
- Verify live response headers after deployment with `curl -I https://<production-domain>/assets/...` and `/api/admin/session`.
