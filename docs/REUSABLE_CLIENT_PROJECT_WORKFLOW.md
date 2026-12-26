# Reusable Client Project Workflow (Discovery → Handover)

**Date:** 2026-12-26  
**Purpose:** Repeatable SOP distilled from the 16-phase MSolutions build so future client website projects stay fast, honest, secure, and well-documented.

## 1. Project Discovery Checklist (Before Writing Code)

- [ ] **Business Goal:** Lead-gen, brand credibility, catalogue, booking, or e-commerce?
- [ ] **Target Audience & Service Areas:** Who visits and which real locations are served?
- [ ] **Verified Content Inventory:** Logo vector, brand colors, legal name, contact details, products/datasheets, real photos, testimonials, legal policies.
- [ ] **Domain & Account Ownership:** Confirm client owns GitHub, Registrar, Hosting, DB, Email, and Storage accounts directly.
- [ ] **Integrations Needed:** Email provider, CRM webhook, WhatsApp Business, analytics + cookie consent, payment gateway (if any).
- [ ] **Technical Stack Selection:** Match complexity to requirements (e.g., Vite SPA + Serverless vs. Next.js SSR) and lock dependencies early (`@prisma/client`, router version, etc.).
- [ ] **Scope & Change-Request Rules:** Written agreement separating core scope from future enhancements.

## 2. Reusable Project Delivery Checklist

1. **Phase A — Foundation & Repo:** Initialize Git + `.gitignore` + `.env.example` on **Day 1**; configure strict TS, lint, test runner, and CI checks.
2. **Phase B — Design System & Content Model:** Build centralized tokens, typography, accessible components, and placeholder register (zero fabricated claims).
3. **Phase C — Core Pages & Key Workflows:** Public pages, responsive mobile-first layouts, lazy-loaded heavy assets (3D/charts), interactive tools, and validated forms.
4. **Phase D — Backend, DB & Auth (If Required):** Install ORM dependencies upfront, wire real CRUD (avoid leaving `501` stubs past backend phase), use hashed passwords + `HttpOnly`/`Secure` sessions + distributed rate limiting.
5. **Phase E — SEO, Security & Performance:** `robots.txt`, `sitemap.xml`, canonicals, `noindex` separation, CSP/HSTS/cache headers, `npm audit`, WebP/AVIF compression, bundle splitting, and explicit `width`/`height` dimensions.
6. **Phase F — QA & Real Browser Checks:** Run unit/integration tests + real screenshots across desktop/tablet/mobile browsers (log any untested browsers honestly).
7. **Phase G — Staging Deployment & Client Review:** Deploy preview URL, collect feedback in a structured register, secure written client & legal approval.
8. **Phase H — Production Launch & Handover:** Connect DNS/HTTPS, run live smoke tests (delete test rows), enable uptime alerts & automated backups, deliver Admin/Maintenance/Rollback docs, complete training & formal acceptance sign-off.
9. **Phase I — Portfolio Case Study (With Permission):** Document real architecture, verified measurements, real screenshots, and honest lessons learned — never fabricate metrics or reviews.
