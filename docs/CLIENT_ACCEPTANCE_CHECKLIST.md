# Client Acceptance & Training Checklist — MSolutions

**Date:** 2026-12-26  
**Notice:** Items marked **Pending** reflect unprovisioned infrastructure or awaiting client data — do not sign off on those items until verified on the live production URL. Support periods, SLAs, warranties, and maintenance fees are **pending separate client agreement**.

## 1. Functional Acceptance Checklist

| Feature / Area | Pre-Launch Local Status | Live Production Sign-Off |
| --- | :---: | :---: |
| Brand identity, colors, typography & responsive layout | `WORKING AND VERIFIED` | [ ] Approved |
| Homepage + interactive 3D solar array (mobile WebP fallback) | `WORKING AND VERIFIED` | [ ] Approved |
| About Us, Solutions (7 pages), Projects, Resources & 404 | `WORKING AND VERIFIED` | [ ] Approved |
| Product catalogue (8 categories, search, filters, sort, comparison up to 3) | `WORKING AND VERIFIED` (demo data) | [ ] Real data verified |
| Solar Savings Calculator (`/solar-calculator`, transparent assumptions) | `WORKING AND VERIFIED` | [ ] Assumptions approved |
| 4-step Quotation Request wizard (`/request-quote`) | `WORKING AND VERIFIED` (UI) | [ ] Live delivery verified |
| Contact form, WhatsApp slot & email notifications | `BLOCKED` (awaiting env creds) | [ ] Live inbox test passed |
| Admin login, RBAC roles, CRUD & media upload | `PARTIALLY IMPLEMENTED` (needs Prisma/DB) | [ ] Live admin test passed |
| Legal pages (Privacy Policy, Terms & Conditions) | Draft (`noindex`) | [ ] Legal counsel signed off |
| Domain, HTTPS/SSL, `sitemap.xml`, `robots.txt` & Search Console | `BLOCKED` (awaiting domain) | [ ] Verified live |
| Security upgrade (`react-router-dom@7.x`) & Redis rate limiter | `BLOCKED` (`BUG-08` / `BUG-09`) | [ ] Confirmed resolved |
| Backups, uptime monitoring & rollback drill | `NOT IMPLEMENTED` | [ ] Configured & verified |

## 2. Client Training Checklist

- [ ] Navigating public pages, calculator assumptions, and quote request flow as a customer.
- [ ] Logging into `/admin/login` securely, changing passwords, and logging out on shared devices.
- [ ] Understanding `SUPER_ADMIN`, `CONTENT_MANAGER`, and `SALES_MANAGER` permissions.
- [ ] Adding/editing a product as `DRAFT`, uploading real datasheet PDF/image, and publishing to `PUBLISHED`.
- [ ] Reviewing incoming enquiries, assigning leads, updating statuses, writing notes, and exporting CSV.
- [ ] Publishing verified installation projects and SEO articles (without unverified claims).
- [ ] Knowing how to contact technical support / report an urgent outage (contact channel pending agreement).

## 3. Sign-Off Block (Complete Only After Launch Verification)

| Role | Name | Signature | Date |
| --- | --- | --- | --- |
| **Client Authorized Representative** | ______________________ | ______________________ | ____/____/20__ |
| **Project / Technical Lead** | ______________________ | ______________________ | ____/____/20__ |
