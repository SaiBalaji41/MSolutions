# Production Environment Variables — Phase 14

**Date:** 2026-12-26  
**Template File:** [`.env.example`](file:///c:/Users/LENOVO/Desktop/msolutions/.env.example)  
**Status:** `BLOCKED` (all production secrets & URLs are currently **unset**; zero real values stored in repo or docs)

> Security Rule: Only variables prefixed with `VITE_` are exposed to the browser bundle. **Never** prefix secrets (`DATABASE_URL`, `SESSION_SECRET`, `RESEND_API_KEY`, `STORAGE_*`, `BOOTSTRAP_ADMIN_*`, `WEBHOOK_URL`) with `VITE_`.

## 1. Frontend Public Variables (Build-Time, Safe in Client Bundle)

| Variable | Required? | Where Read | Purpose |
| --- | :---: | --- | --- |
| `VITE_SITE_URL` | **Yes** | `src/` SEO/canonical + `api/_lib/security.ts` (`isAllowedOrigin`) | Approved HTTPS production origin (currently defaults to provisional `https://msolutions.energy`; **no trailing slash**). |
| `VITE_ENQUIRY_ENDPOINT` | Optional | `src/` form handlers | Defaults to `/api/enquiry` on same origin. |
| `VITE_GA_MEASUREMENT_ID` | Optional | `src/lib/analytics.ts` | Google Analytics 4 measurement ID (leave empty until client approves privacy notice & tracking). |

## 2. Server-Only Variables (Runtime Only — Vercel Environment Settings)

| Variable | Required? | Where Read | Notes |
| --- | :---: | --- | --- |
| `DATABASE_URL` | **Yes** (for Admin/DB) | `prisma/schema.prisma`, `api/_lib/auth.ts` | Production PostgreSQL connection string (pooled URL with `sslmode=require`). Never reuse dev DB. |
| `SESSION_SECRET` | **Yes** (for Admin/DB) | `api/_lib/auth.ts` | Random secret, **min 24 chars** (generate 32+ random bytes: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`). |
| `BOOTSTRAP_ADMIN_NAME` | Seed only | `prisma/seed.ts` | Initial `SUPER_ADMIN` display name (remove after bootstrap if desired). |
| `BOOTSTRAP_ADMIN_EMAIL` | Seed only | `prisma/seed.ts` | Initial `SUPER_ADMIN` email address. |
| `BOOTSTRAP_ADMIN_PASSWORD` | Seed only | `prisma/seed.ts` | Strong unique password; rotate immediately after first login and **remove from CI/runtime env**. |
| `DEMO_SEED` | Seed only (leave unset/`false` in prod) | `prisma/seed.ts` | Controls whether 3 DRAFT demo categories are seeded. **Keep `false`/unset in production.** |
| `RESEND_API_KEY` | **Yes** (if email active) | `api/enquiry.ts` | Resend transactional email API key. |
| `RESEND_FROM_EMAIL` | **Yes** (if email active) | `api/enquiry.ts` | Verified sender address on client's domain (e.g., `noreply@<client-domain>`). |
| `ENQUIRY_TO_EMAIL` | **Yes** (if email active) | `api/enquiry.ts` | Verified company destination inbox for customer enquiries. |
| `WEBHOOK_URL` | Optional | `api/enquiry.ts` | Alternative/additional CRM webhook HTTPS endpoint. |
| `STORAGE_ENDPOINT` | For uploads | `api/admin/media.ts` | S3-compatible / Cloudflare R2 endpoint URL. |
| `STORAGE_BUCKET` | For uploads | `api/admin/media.ts` | Production bucket name. |
| `STORAGE_ACCESS_KEY_ID` | For uploads | `api/admin/media.ts` | Least-privilege bucket access key ID. |
| `STORAGE_SECRET_ACCESS_KEY` | For uploads | `api/admin/media.ts` | Least-privilege bucket secret key. |
| `STORAGE_PUBLIC_BASE_URL` | For uploads | `.env.example` (future presigner) | Public CDN base URL for uploaded assets. |
| `NODE_ENV` | Auto-set by host | `api/_lib/auth.ts` | Vercel sets `production`, activating the `Secure` flag on `ms_admin_session` cookie. |

## 3. Environment Separation

- Configure distinct values in Vercel **Production**, **Preview**, and **Development** scopes.
- Never point Preview/Staging deployments at the Production `DATABASE_URL` or live `ENQUIRY_TO_EMAIL` inbox.
