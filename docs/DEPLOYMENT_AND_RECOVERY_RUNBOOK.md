# Deployment and Recovery Runbook — MSolutions

**Date:** 2026-12-26  
**Target Hosting:** Vercel (Vite SPA + Serverless Functions) + Managed PostgreSQL + Resend + S3/Cloudflare R2  
**Live Status:** `BLOCKED` (infrastructure not yet provisioned — follow this runbook once approved)

## 1. Standard Release Deployment

1. Confirm all pre-deployment blockers are cleared (`SEC-01` `react-router-dom` upgrade, `BUG-11` Prisma install + CRUD wiring, `BUG-09` Redis rate limit, client-approved domain & content).
2. On a clean Git branch with passing CI/local gates:
   ```powershell
   npm ci
   npm run lint
   npx tsc -b --noEmit
   npm test
   npm run build
   ```
3. Push to the approved GitHub repository. Review the **Vercel Preview Deployment** URL first.
4. Apply any new backwards-compatible database migration **before** promoting code:
   ```bash
   npx prisma migrate deploy
   ```
5. Promote to **Production** in Vercel (or merge PR to `main`).
6. Run the smoke test checklist in [`PRODUCTION_SMOKE_TEST_RESULTS.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/PRODUCTION_SMOKE_TEST_RESULTS.md).

## 2. Emergency Rollback Procedure

- **Frontend / Serverless Code Issue:** Vercel Dashboard → **Deployments** → pick last known-good Production deployment → `⋯` → **Instant Rollback**. Re-check `/`, `/products`, and `/api/enquiry`.
- **Database Schema / Data Issue:** Restore from the latest verified backup or PITR snapshot onto a **fresh recovery database first**, validate row counts (`Product`, `Category`, `Enquiry`, `Quotation`, `Article`, `AuditLog`), and cut over `DATABASE_URL` only after verification.
- **Compromised Credential:** Immediately rotate affected secret (`SESSION_SECRET`, `RESEND_API_KEY`, `DATABASE_URL`, `STORAGE_SECRET_ACCESS_KEY`) in the provider AND Vercel Environment Variables, then trigger a fresh deployment (rotating `SESSION_SECRET` automatically invalidates all active admin sessions).

## 3. Disaster Recovery Checklist

1. Confirm DNS records still point to Vercel (`A` / `CNAME`).
2. Confirm TLS certificate is valid and HTTPS redirect works.
3. Confirm database connectivity and latest backup timestamp.
4. Test `POST /api/enquiry` with a labelled test submission and verify inbox receipt.
5. Delete the test submission and document incident timeline + root cause.
