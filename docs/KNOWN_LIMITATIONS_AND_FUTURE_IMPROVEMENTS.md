# Known Limitations and Future Improvements — MSolutions

**Date:** 2026-12-26

## 1. Current Known Limitations & Release Blockers

| ID / Area | Priority | Honest Limitation | Recommended Resolution |
| --- | :---: | --- | --- |
| **`BUG-08` / `SEC-01`** | **P1** | `react-router-dom@6.30.6` triggers 2 `npm audit --omit=dev` advisories (1 moderate, 1 high). | Schedule breaking upgrade to `react-router-dom@7.x`, update routing APIs as needed, re-run full tests. |
| **`BUG-11`** | **P1** | `@prisma/client` and `prisma` are not yet installed in `package.json`; `api/admin/{products,categories,quotations,enquiries PATCH,media}.ts` return `501 MIGRATIONS_PENDING`; `api/enquiry.ts` forwards to Resend/webhook without writing to PostgreSQL. | Install Prisma packages, complete CRUD handlers + S3/R2 presigner, wire enquiry DB insert, run `prisma migrate deploy` on managed PostgreSQL. |
| **Live Infrastructure** | **P1** | No `.git` repo, GitHub remote, Vercel deployment, PostgreSQL DB, Resend sender domain, S3/R2 bucket, or client-approved domain exist yet. | Provision approved accounts owned by MSolutions and follow [`PRODUCTION_DEPLOYMENT_GUIDE.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/PRODUCTION_DEPLOYMENT_GUIDE.md). |
| **`BUG-09` (Rate Limits)** | **P2** | `api/enquiry.ts` and `api/admin/login.ts` use process-local in-memory `Map` counters that do not share state across serverless instances. | Replace with Upstash Redis / Vercel KV rate limiting. |
| **Placeholder Content** | **P1** | Contact info, logo, CIN/GST, team, product specs/datasheets, projects, testimonials, and legal pages remain provisional drafts. | Replace with verified client-approved material (see [`CONTENT_PLACEHOLDER_REGISTER.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/CONTENT_PLACEHOLDER_REGISTER.md)). |
| **Cross-Browser / Device Lab** | **P2** | Verified on headless Chrome & Edge (desktop/tablet/mobile screenshots); **Firefox, Safari iOS, and physical phones are unverified**. | Run manual QA pass on physical iOS/Android devices and Firefox post-deploy. |
| **Performance Telemetry** | **P2** | Lighthouse CLI not installed; no CrUX field data or live DB latency benchmarks exist yet. | Run Lighthouse mobile/desktop and enable Vercel Speed Insights / consent-gated GA4 `web-vitals` after launch. |
| **Monitoring & Backups** | **P2** | Runbook documented, but no live uptime monitor, error tracker, or automated DB backups are active yet. | Configure UptimeRobot/Better Stack, Sentry (optional), and Neon/Supabase daily backups + PITR. |

## 2. Recommended Future Enhancements (Post-Launch Roadmap)

1. **Responsive `srcSet` & AVIF Imagery:** Generate `480w`, `768w`, and `1280w` WebP/AVIF variants once real client installation photos arrive.
2. **Self-Hosted Subsetted WOFF2 Fonts:** Eliminate the external `fonts.googleapis.com` stylesheet round-trip for faster FCP/LCP.
3. **Interactive Real-Time Irradiation API:** Upgrade Solar Calculator assumptions with verified regional solar irradiance datasets (e.g., MNRE/PVGIS) and optional utility tariff presets.
4. **Dynamic Sitemap Generation:** Generate `/sitemap.xml` dynamically from published PostgreSQL products, projects, and articles once Phase 7 backend is live.
5. **Multilingual Support (Regional Indian Languages):** Optional i18n expansion (e.g., Telugu, Hindi, Tamil) based on verified service territories.
6. **CRM Integration & WhatsApp Business API:** Two-way lead sync into Zoho/HubSpot or automated WhatsApp follow-up templates once approved.
7. **Bundle Trim:** Evaluate replacing homepage GSAP scroll reveals with Framer Motion (already bundled) or IntersectionObserver to trim `index-*.js` further.
