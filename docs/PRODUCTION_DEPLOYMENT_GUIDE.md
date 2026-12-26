# Production Deployment Guide — Phase 14

**Date:** 2026-12-26  
**Target Platform:** Vercel (Vite `dist/` + Serverless Functions `api/*.ts`)  
**Status:** `BLOCKED` pending GitHub repo creation, Vercel auth, security/DB blockers, and client approval

## 1. Pre-Deployment Checklist (Resolve First)

- [ ] Upgrade `react-router-dom` from `6.30.6` to `v7.x` (`SEC-01` / `BUG-08`), update any breaking router imports, and re-run `lint`, `tsc`, `test`, `build`.
- [ ] Install `@prisma/client` and `prisma` (devDependency), finish `501` CRUD handlers (`api/admin/{products,categories,quotations,enquiries PATCH,media}.ts`), and wire enquiry DB persistence in `api/enquiry.ts`.
- [ ] Replace in-memory `Map` rate limits (`api/enquiry.ts`, `api/admin/login.ts`) with Redis/Upstash (`BUG-09`).
- [ ] Replace placeholder business/contact/product/project/legal data approved by client.
- [ ] Confirm official production domain & update `VITE_SITE_URL`, `index.html`, `public/robots.txt`, `public/sitemap.xml`, `src/data/siteConfig.ts`.

## 2. Step 1 — Initialize Git & Push to Approved GitHub Repository

```powershell
git init -b main
git status           # Confirm .env.local, node_modules, dist are NOT staged
git add .
git commit -m "chore: initial MSolutions solar website release candidate"
git remote add origin https://github.com/<approved-org>/<approved-repo>.git
git push -u origin main
```

*Verify `.gitignore` excludes `.env`, `.env.*` (except `!.env.example`), `node_modules`, and `dist` before committing.*

## 3. Step 2 — Import Project into Vercel

1. Sign in to Vercel and select **Add New → Project** → import the approved GitHub repository.
2. Confirm detected settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm ci`
   - **Node.js Version:** `20.x` or `22.x` LTS (or `24.x` once validated on Vercel)
3. Configure **all required Production environment variables** (see [`PRODUCTION_ENVIRONMENT_VARIABLES.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/PRODUCTION_ENVIRONMENT_VARIABLES.md)). Keep `Preview` scoped separately from `Production`.
4. Deploy initial **Preview** build first (do not point live DNS yet).

## 4. Step 3 — Database, Email & Storage Setup

1. Run `npx prisma migrate deploy` against the production PostgreSQL DB (see [`PRODUCTION_DATABASE_SETUP.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/PRODUCTION_DATABASE_SETUP.md)).
2. Bootstrap initial `SUPER_ADMIN` using `BOOTSTRAP_ADMIN_*` env vars (remove password afterward).
3. Verify Resend sender domain (`SPF`/`DKIM`/`DMARC`) and run a controlled test enquiry.
4. Connect S3 / Cloudflare R2 credentials + presigner for `/admin/media`.

## 5. Step 4 — Domain, HTTPS & Production Promotion

1. Configure custom domain DNS records from Vercel Domains panel (see [`DOMAIN_AND_DNS_CONFIGURATION.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/DOMAIN_AND_DNS_CONFIGURATION.md)).
2. Verify SSL certificate and `http://` → `https://` + `www` canonical redirect.
3. Promote approved preview deployment to **Production**.
4. Execute live smoke tests and record results in [`PRODUCTION_SMOKE_TEST_RESULTS.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/PRODUCTION_SMOKE_TEST_RESULTS.md).
5. Submit `https://<domain>/sitemap.xml` in Google Search Console (once verified).
