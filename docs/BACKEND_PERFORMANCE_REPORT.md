# Backend & API Performance Report — Phase 13

**Date:** 2026-12-26  
**Overall Status:** `IMPLEMENTED BUT UNVERIFIED` (schema indexes & defensive limits verified statically; live PostgreSQL/serverless latency benchmarks `BLOCKED` due to missing `.env` / `DATABASE_URL` / `psql` / `docker` on host)

## 1. Static Database Schema Index Review (`prisma/schema.prisma`)

All 11 normalized PostgreSQL models carry targeted indexes aligned with expected public and admin query patterns:

| Model | Primary / Unique Keys | Composite / Secondary Indexes | Purpose |
| --- | --- | --- | --- |
| `AdminUser` | `id`, `email` | `@@index([role, isActive])` | Fast active admin RBAC lookups |
| `Category` | `id`, `slug` | `@@index([status, sortOrder])` | Ordered public category listings |
| `Product` | `id`, `slug` | `@@index([categoryId, status])`, `@@index([featured, status])` | Filtered catalog & featured queries |
| `Enquiry` | `id`, `referenceNumber` | `@@index([status, createdAt])`, `@@index([enquiryType])`, `@@index([assignedAdminId])` | CRM inbox sorting, filtering, assignment |
| `Quotation` | `id`, `referenceNumber` | `@@index([status, createdAt])` | Active quote pipeline sorting |
| `Project` | `id`, `slug` | `@@index([status, featured])` | Published portfolio filtering |
| `Article` | `id`, `slug` | `@@index([status, publishedAt])` | Chronological published guides |
| `Resource` | `id` | `@@index([status, category])` | Categorized downloads |
| `MediaAsset` | `id` | `@@index([fileType, createdAt])` | Media library browsing |
| `SiteSetting` | `key` | — | Direct key lookup |
| `AuditLog` | `id` | `@@index([entityType, createdAt])`, `@@index([adminId, createdAt])` | Audit trail inspection |

## 2. API Payload, Guard & Serverless Efficiency

- **Body size cap:** `safeParseJsonBody` (`api/_lib/security.ts`) enforces a 32 KB JSON limit to prevent memory abuse and oversized payloads.
- **Public vs. private caching:** `vercel.json` enforces `Cache-Control: no-store, max-age=0` and `X-Robots-Tag: noindex, nofollow` on `/admin/*` and `/api/admin/*`, preventing private customer or admin data from ever entering shared CDN caches.
- **Rate limiting limitation (`BUG-09` open):** `api/enquiry.ts` and `api/admin/login.ts` use process-local in-memory `Map` counters. Under multi-region/serverless scaling, replace with Redis / Upstash rate limiting to ensure consistent protection and zero unbounded memory growth.
- **Connection pooling note:** Once deployed on serverless Vercel + PostgreSQL, configure PgBouncer / pooled `DATABASE_URL` (e.g., Neon/Supabase transaction pooler) and direct `DIRECT_URL` for Prisma migrations to avoid cold-start connection exhaustion.

## 3. Local Loopback Preview Measurements (Static SPA Shell Only)

Measured with PowerShell `Invoke-WebRequest` against `npx vite preview --port 4173 --strictPort` (local loopback only — **NOT** production network or serverless API latency):

| Route / Asset | Status | Bytes | Local Loopback Time | Content-Type |
| --- | :---: | ---: | ---: | --- |
| `/` | 200 | 3,764 B | 224 ms | `text/html` |
| `/products` | 200 | 3,764 B | 38 ms | `text/html` |
| `/solar-calculator` | 200 | 3,764 B | 38 ms | `text/html` |
| `/request-quote` | 200 | 3,764 B | 47 ms | `text/html` |
| `/images/residential-villa.webp` | 200 | 188,460 B | 369 ms | `image/webp` |
| `/images/commercial-industrial.webp` | 200 | 224,120 B | 457 ms | `image/webp` |
| `/images/utility-solar-farm.webp` | 200 | 170,190 B | 345 ms | `image/webp` |
| `/images/residential-villa.jpg` | 200 | 976,761 B | 1,700 ms | `image/jpeg` |
| `/brand/msolutions-logo.svg` | 200 | 910 B | 31 ms | `image/svg+xml` |
| `/robots.txt` | 200 | 147 B | 31 ms | `text/plain` |
| `/sitemap.xml` | 200 | 3,763 B | 31 ms | `text/xml` |

*Relative note:* Even on local loopback, serving `residential-villa.webp` (`188,460 B`, `369 ms`) was **4.6× faster** than `residential-villa.jpg` (`976,761 B`, `1,700 ms`).

## 4. Unverified / Blocked Backend Benchmarks

| Benchmark | Status | Reason |
| --- | --- | --- |
| PostgreSQL query latency (`EXPLAIN ANALYZE`) | `BLOCKED` | No `DATABASE_URL` / PostgreSQL server on host |
| Vercel Serverless cold/warm TTFB | `BLOCKED` | Not yet deployed to Vercel |
| Distributed rate-limit latency (Redis/Upstash) | `NOT IMPLEMENTED` | Currently uses in-memory `Map` (`BUG-09`) |
| Email provider latency (`Resend`) | `BLOCKED` | No `RESEND_API_KEY` configured |
