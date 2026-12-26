# Production Database Setup — Phase 14

**Date:** 2026-12-26  
**Status:** `BLOCKED` (no PostgreSQL instance provisioned, no `DATABASE_URL`, and `prisma` / `@prisma/client` are **not yet installed** in `package.json`)

## 1. Current State Verified

- Schema file present: [`prisma/schema.prisma`](file:///c:/Users/LENOVO/Desktop/msolutions/prisma/schema.prisma) — **11 normalized models** (`AdminUser`, `Category`, `Product`, `Enquiry`, `Quotation`, `Project`, `Article`, `Resource`, `MediaAsset`, `SiteSetting`, `AuditLog`) with composite indexes and foreign-key constraints.
- Seed script present: [`prisma/seed.ts`](file:///c:/Users/LENOVO/Desktop/msolutions/prisma/seed.ts) — bootstraps `SUPER_ADMIN` from `BOOTSTRAP_ADMIN_*` env vars (never hardcodes passwords); demo categories only created if `DEMO_SEED=true`.
- **Critical Gap Discovered in Phase 14 Audit:**
  1. `package.json` does **not** currently list `prisma` (devDependency) or `@prisma/client` (dependency).
  2. `api/admin/products.ts`, `categories.ts`, `quotations.ts`, and `enquiries.ts` (`PATCH`) still return `501 MIGRATIONS_PENDING`.
  3. `api/enquiry.ts` currently forwards only to Resend/webhook and does **not** insert rows into `Enquiry`.

## 2. Step-by-Step Production Setup (When Approved & Provisioned)

1. **Provision Managed PostgreSQL:** Create a dedicated production database (e.g., Neon or Supabase — separate from dev/staging) with SSL enforced (`?sslmode=require`) and automated daily backups enabled.
2. **Install Prisma dependencies (local repo step):**
   ```bash
   npm install @prisma/client
   npm install -D prisma
   ```
3. **Configure Vercel `build` / migrations:**
   - Set `DATABASE_URL` (pooled connection) in Vercel Production env vars; optionally add `DIRECT_URL` in `prisma/schema.prisma` for schema migrations on Neon/Supabase poolers.
   - Generate client & create initial migration from a trusted environment:
     ```bash
     npx prisma generate
     npx prisma migrate dev --name init   # run once locally against a dev DB to commit prisma/migrations/
     npx prisma migrate deploy            # run against production DB during release
     ```
4. **Bootstrap Initial `SUPER_ADMIN` (Once):**
   - Temporarily provide `DATABASE_URL`, `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, and strong `BOOTSTRAP_ADMIN_PASSWORD` (keep `DEMO_SEED` unset/`false`).
   - Run `npx tsx prisma/seed.ts` (or compiled seed).
   - Remove `BOOTSTRAP_ADMIN_PASSWORD` from the environment after verifying login and password rotation.
5. **Complete Remaining API CRUD Wiring:**
   - Replace `501` stubs in `api/admin/{products,categories,quotations,enquiries PATCH}.ts` with real Prisma queries protected by `requireAdminSession`.
   - Persist validated submissions inside `api/enquiry.ts` before/alongside email notification.
6. **Verify Backups & Access Control:** Confirm point-in-time recovery (PITR) or scheduled daily dumps, least-privilege DB role, and IP/SSL restrictions.
