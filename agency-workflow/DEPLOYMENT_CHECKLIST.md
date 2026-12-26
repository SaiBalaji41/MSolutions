# Production Deployment Checklist

**Project:** `[PROJECT_NAME]` | **Target URL:** `[HTTPS_URL]` | **Release Date:** `[YYYY-MM-DD]`

## 1. Pre-Deployment Gates
- [ ] All critical/high bugs closed and `npm audit --omit=dev` clean (or formally risk-accepted in writing).
- [ ] Clean Git branch merged; `.gitignore` blocks `.env*` (except `.env.example`), `node_modules`, and build output.
- [ ] `npm ci`, `lint`, strict `tsc`, `test`, and production `build` all exit `0`.
- [ ] Production environment variables configured in host dashboard (separated from Preview/Dev).
- [ ] Production database provisioned (separate from dev/staging), SSL enforced, daily backups enabled.
- [ ] Backwards-compatible DB migrations applied (`prisma migrate deploy` or equivalent).
- [ ] Initial admin account bootstrapped safely and temporary bootstrap password removed.
- [ ] Email provider sender domain verified (`SPF`/`DKIM`/`DMARC`).
- [ ] Object storage bucket configured with least-privilege credentials (for persistent uploads).

## 2. Deployment & Domain Cutover
- [ ] Preview deployment tested and approved by client before switching live DNS.
- [ ] DNS records (`A` / `CNAME` / `TXT`) match **exact** values from hosting dashboard.
- [ ] SSL certificate active; `http://` → `https://` and `www`/non-`www` canonical redirect verified.
- [ ] Production `Cache-Control`, `CSP`, `HSTS`, and `X-Robots-Tag: noindex` (on `/admin/*`, `/api/admin/*`) verified with `curl -I`.

## 3. Post-Deployment Smoke Tests (Delete Test Data Afterward!)
- [ ] Homepage, key inner pages, calculator/tool, and 404 return expected status & render cleanly on desktop + real mobile device.
- [ ] Submit labelled test enquiry → confirm backend receipt + email delivery + admin inbox visibility → delete test record.
- [ ] Admin login → create/edit/publish test record → confirm live change → delete test record → logout → confirm `401` on protected endpoint.
- [ ] `/robots.txt` and `/sitemap.xml` reachable on canonical HTTPS domain; submit sitemap in Google Search Console (when approved).
- [ ] Uptime monitor, error tracking, and deployment failure alerts active and tested.
- [ ] Last known-good deployment rollback procedure confirmed accessible.

## 4. Sign-Off
- **Deployed By:** `[NAME]` · **Verified By:** `[NAME]` · **Timestamp:** `[YYYY-MM-DD HH:MM]`
