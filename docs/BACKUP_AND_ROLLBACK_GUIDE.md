# Backup, Monitoring and Rollback Guide — Phase 14

**Date:** 2026-12-26  
**Status:** `NOT IMPLEMENTED` (procedures documented below; **no live monitoring, alerting, or automated backup jobs are active yet** because no cloud host or database is provisioned)

## 1. Deployment Rollback Procedure (Vercel)

1. Open the Vercel project → **Deployments**.
2. Locate the last known-good **Production** deployment.
3. Click `⋯` → **Instant Rollback** (or **Promote to Production**).
4. Verify rollback health on `/`, `/products`, `/api/enquiry`, and `/admin/login`.
5. **Database compatibility rule:** Always keep Prisma migrations backwards-compatible (expand-and-contract pattern) so rolling back application code does **not** break against the newer database schema.

## 2. Database Backup & Restoration Plan (PostgreSQL)

Once managed PostgreSQL (Neon or Supabase) is provisioned:
- **Automated Daily Backups + PITR:** Enable platform-managed daily snapshots and Point-in-Time Recovery (minimum 7–30 day retention depending on tier).
- **Independent Off-Site Dump (recommended weekly):**
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --no-owner --no-acl -f "msolutions-backup-$(date +%F).dump"
  ```
  Store encrypted copies outside the database provider (e.g., restricted S3/R2 bucket with lifecycle retention).
- **Restoration Drill (test on a staging DB first — never overwrite prod blindly):**
  ```bash
  pg_restore --clean --if-exists --no-owner --no-acl -d "$STAGING_DATABASE_URL" msolutions-backup-YYYY-MM-DD.dump
  ```
  Verify row counts across `Product`, `Category`, `Enquiry`, `Quotation`, `Article`, and `AuditLog`.

## 3. Recommended Monitoring & Alerting (Post-Launch)

| Signal | Tool Option | Suggested Alert Threshold |
| --- | --- | --- |
| **Uptime / HTTPS** | Better Stack / UptimeRobot (free tier) | 2 consecutive failed checks on `/` and `/robots.txt` |
| **Serverless Errors** | Vercel Runtime Logs + Sentry (optional) | Any spike in `5xx` responses on `/api/enquiry` or `/api/admin/*` |
| **Failed Deployments** | Vercel GitHub / Slack / email notifications | Immediate alert on build failure |
| **Core Web Vitals** | Vercel Speed Insights or consent-gated GA4 `web-vitals` | LCP > 2.5s, INP > 200ms, CLS > 0.1 |
| **SSL Expiry** | Managed auto-renewal (Let's Encrypt) + uptime monitor alert | Alert if < 14 days remaining |
| **Email Bounce / Quota** | Resend Dashboard alerts | Failed delivery / domain verification warning |

## 4. Incident Response Steps

1. **Triage:** Check hosting status, recent deployment commits, runtime logs, and database connectivity.
2. **Contain:** Roll back bad deployments immediately; rotate compromised secrets (`SESSION_SECRET`, `RESEND_API_KEY`, `DATABASE_URL`, `STORAGE_*`) if exposure is suspected.
3. **Communicate:** Inform client stakeholder of impact, workaround, and recovery status.
4. **Verify & Document:** Confirm smoke tests pass post-recovery and log root cause + preventive action.
