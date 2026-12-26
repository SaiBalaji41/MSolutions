# Phase 14 — Pre-Deployment Audit

**Date:** 2026-12-26  
**Project:** MSolutions Solar Energy Website (`c:\Users\LENOVO\Desktop\msolutions`)  
**Release Readiness Verdict:** **`BLOCKED` for live production launch** (static SPA builds cleanly and passes all 48 tests, but live deployment requires Git/GitHub initialization, Vercel CLI/auth, cloud infrastructure provisioning, Prisma package installation + PostgreSQL migrations, `react-router-dom` vulnerability upgrade, and client-approved domain/business content).

## 1. Subsystem Readiness Audit

| Area | Status | Verified Facts & Findings |
| --- | --- | --- |
| **Frontend SPA & Routes** | `WORKING AND VERIFIED` | React `18.3.1` + Vite `6.4.6` + TypeScript `5.6.2` (`strict: true`). All public routes, calculator, 4-step quote wizard, product catalog/comparison, solutions, demo projects, resources, legal drafts, and admin UI compile cleanly (`39` JS chunks, `1` CSS chunk, `0` warnings). |
| **Source Control / Git** | `NOT IMPLEMENTED` | `git.exe` is installed, but **no `.git` directory exists** in `c:\Users\LENOVO\Desktop\msolutions`. No GitHub remote or branch exists yet. |
| **Hosting CLIs & Auth** | `BLOCKED` | `gh`, `vercel`, `netlify`, `wrangler`, `docker`, `psql`, and `prisma` CLIs are **all missing** on this Windows host. Cannot execute live cloud deployment. |
| **Environment Variables** | `BLOCKED` | Only `.env.example` exists. No `.env` or `.env.local` file and no hosted env secrets are configured. |
| **Database & Prisma ORM** | `BLOCKED` | `prisma/schema.prisma` (11 models, indexed) and `prisma/seed.ts` exist, **but `prisma` and `@prisma/client` are NOT installed in `package.json`**, and no PostgreSQL database or `DATABASE_URL` exists. |
| **Backend API Endpoints** | `PARTIALLY IMPLEMENTED` | `api/enquiry.ts` forwards to Resend/webhook and returns `503 BACKEND_NOT_CONFIGURED` when unset (does **not** persist to PostgreSQL). `api/admin/login.ts`, `dashboard.ts`, and `enquiries.ts` (`GET`) dynamically import `@prisma/client` (which is uninstalled). `api/admin/products.ts`, `categories.ts`, `quotations.ts`, and `enquiries.ts` (`PATCH`) return `501 MIGRATIONS_PENDING` stubs. `api/admin/media.ts` validates upload metadata and returns `501` pending S3/R2 presigner. |
| **Admin Dashboard & Auth** | `IMPLEMENTED BUT UNVERIFIED` | RBAC matrix, `scrypt` per-user salt hashing, HMAC-SHA256 `HttpOnly` `SameSite=Lax` `Secure` (in prod) cookies, origin check, and `no-store` / `noindex` headers are implemented and unit-tested (`phase7.test.ts`), but cannot run live without `@prisma/client`, PostgreSQL, and `SESSION_SECRET`. |
| **Contact Forms & Email** | `BLOCKED` | Frontend validation & anti-spam honeypot verified; `api/enquiry.ts` requires `RESEND_API_KEY` + `RESEND_FROM_EMAIL` + `ENQUIRY_TO_EMAIL` and/or `WEBHOOK_URL`. |
| **File Storage & Media** | `PARTIALLY IMPLEMENTED` | Static assets are optimized WebP (`-80.4%` vs JPEG) inside `public/images/` and cached via `vercel.json`. Dynamic admin uploads require S3/R2 credentials and presigner implementation in `api/admin/media.ts`. |
| **SEO & Analytics** | `IMPLEMENTED BUT UNVERIFIED` | `sitemap.xml`, `robots.txt`, canonical URLs, JSON-LD, Open Graph, and `noindex` on `/admin`, `/calculator`, `/design-system`, legal drafts, and 404 are verified statically; production domain `https://msolutions.energy` is **provisional**, and `VITE_GA_MEASUREMENT_ID` is unset. |
| **Security & `npm audit`** | `BLOCKED` (`SEC-01` / `BUG-08`) | `npm audit --omit=dev` exited `1` with **2 vulnerabilities (1 moderate, 1 high)** in `react-router` / `react-router-dom@6.30.6` (`GHSA-wrjc-x8rr-h8h6`, `GHSA-337j-9hxr-rhxg`, `GHSA-7m2v-44vx-v55w`, `GHSA-x8j4-g9rr-8j87`). Fix requires breaking major upgrade to `react-router-dom@7.18.8`. Rate limiting uses in-memory `Map` (`BUG-09`). |
| **Hardcoded `localhost` / Secrets** | `WORKING AND VERIFIED` | Scan across `src/`, `api/`, and `prisma/` found **0 hardcoded production `localhost` URLs** (only inside `src/lib/__tests__/apiIntegration.test.ts:143`) and **0 leaked secrets**. |
| **Performance & Assets** | `WORKING AND VERIFIED` | Phase 13 WebP conversion saved `2,393,240 B` (`-80.4%`), added `fetchPriority="high"`, `decoding="async"`, font preload hint, and `vercel.json` `Cache-Control` rules. Lighthouse/CrUX field data remain `BLOCKED` until deployed. |
| **Placeholder Content** | `BLOCKED` (Client input) | Contact details, CIN/GST, address, team, product specs/datasheets, demo projects, testimonials, WhatsApp number, and draft legal pages remain marked placeholders pending client approval. |
| **Documentation Hygiene** | `PARTIALLY IMPLEMENTED` | `README.md` still references outdated paths (`src/data/siteConfig.ts`, `/calculator`) from early phases; updated authoritative paths are documented in Phase 14 docs (`src/config/site.ts`, `/solar-calculator`). |

## 2. Deployment Blockers Ranked by Severity

1. **CRITICAL / HIGH (Security):** `react-router-dom@6.30.6` high/moderate advisories (`SEC-01` / `BUG-08`) — upgrade to `v7.x` and re-run full tests before public launch.
2. **HIGH (Infrastructure / Access):** No `.git` repo or GitHub remote, no `vercel` CLI / account access, no live environment secrets.
3. **HIGH (Backend Functionality):** `@prisma/client` and `prisma` missing from `package.json`; no PostgreSQL database; `api/admin/{products,categories,quotations,enquiries PATCH,media}` return `501` stubs; `api/enquiry.ts` does not persist enquiries to PostgreSQL.
4. **HIGH (Rate Limiting):** In-memory `Map` rate limits in `api/enquiry.ts` and `api/admin/login.ts` (`BUG-09`) do not share state across serverless instances.
5. **MEDIUM (Client Content / Legal):** Provisional domain `https://msolutions.energy`, placeholder contact/company info, demo products/projects/testimonials, and draft legal policies pending legal review.
6. **LOW (Observability):** No GA4 ID, no uptime/error monitoring (e.g. Sentry), no Lighthouse CI / CrUX data yet.
