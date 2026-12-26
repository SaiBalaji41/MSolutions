# Maintenance and Support Guide — MSolutions

**Date:** 2026-12-26  
**Support Agreement Status:** **Pending client agreement** — no SLA, warranty period, retainer duration, or post-launch response window is invented or implied here.

## 1. Routine Maintenance Schedule (Recommended)

| Frequency | Task | Owner |
| --- | --- | --- |
| **Weekly** | Check sales inbox / CRM for enquiries; review uptime alerts (once configured). | Sales / Ops |
| **Monthly** | Review Vercel runtime error logs, Resend email bounce rates, and verify contact/quote forms end-to-end with a clearly labelled test. | Technical Maintainer |
| **Quarterly** | Run `npm audit`, update safe patch/minor dependencies, verify SSL auto-renewal, test backup restoration to a staging DB, and review calculator tariff assumptions. | Developer |
| **Annually** | Review Privacy Policy / Terms with legal counsel, refresh project photography, audit SEO rankings / Search Console coverage, and rotate API secrets / admin passwords. | Owner + Legal + Dev |

## 2. Updating Dependencies Safely

```powershell
# 1. Check outdated packages and security advisories
npm outdated
npm audit --omit=dev

# 2. Apply updates on a separate Git branch, NEVER directly on live prod
git checkout -b chore/deps-update
npm update   # (or targeted install for major upgrades like react-router-dom@7.x)

# 3. Verify all 4 quality gates
npm run lint; npx tsc -b --noEmit; npm test; npm run build
```

Deploy via a Vercel Preview URL first, visually test key journeys (home, products, comparison, calculator, quote wizard, contact, admin), and merge only after passing.

## 3. Common Troubleshooting

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Enquiry form shows backend error (`503`) | `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ENQUIRY_TO_EMAIL`, or `WEBHOOK_URL` missing | Add values in Vercel Production env vars and redeploy. |
| Admin login shows `503 BACKEND_NOT_CONFIGURED` | `DATABASE_URL` or `SESSION_SECRET` (<24 chars) missing | Set both in Vercel env vars; verify PostgreSQL is reachable. |
| Admin login shows `500` error | `@prisma/client` missing or migrations not applied | Install Prisma deps, run `npx prisma generate` and `npx prisma migrate deploy`. |
| Updated image not showing immediately | 30-day `Cache-Control` header on `/images/*` | Rename file (e.g., `hero-v2.webp`) or purge CDN cache on Vercel. |
| `npm run build` fails on TypeScript | Strict type mismatch after edit | Read the exact line reported by `tsc -b` and fix before deploying. |

## 4. Backup & Security Hygiene

- Follow [`BACKUP_AND_RECOVERY_GUIDE.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/BACKUP_AND_ROLLBACK_GUIDE.md) and [`DEPLOYMENT_AND_RECOVERY_RUNBOOK.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/DEPLOYMENT_AND_RECOVERY_RUNBOOK.md).
- Deactivate admin accounts immediately when staff leave.
- Never commit `.env` or `.env.local` to Git.
