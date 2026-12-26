# Client Handover Requirements — Phase 14

**Date:** 2026-12-26  
**Purpose:** Everything required from the **MSolutions** business owner / legal / marketing teams before switching from a staging preview to public customer launch.

## 1. Domain, Hosting & Accounts Approval

- [ ] **Approved Official Domain Name** (confirm whether `msolutions.energy` is owned or provide the real domain).
- [ ] **DNS Registrar Access** (or coordination with IT team to enter Vercel `A`/`CNAME`/`TXT` and Resend `SPF`/`DKIM`/`DMARC` records).
- [ ] **GitHub Organization / Repository** where source code should be pushed.
- [ ] **Cloud Accounts & Billing Approval** (Vercel, Neon/Supabase PostgreSQL, Resend email, Cloudflare R2/S3 storage, optional Upstash Redis & Sentry).

## 2. Verified Business & Legal Details (Replace All Placeholders)

- [ ] Official registered **company legal name**, CIN / GSTIN (if displaying publicly).
- [ ] Official **logo** SVG/PNG (replace provisional brand mark in `public/brand/` and `favicon.svg`).
- [ ] Verified **phone number**, **WhatsApp Business number** (floating button stays hidden until set), **official email address**, **office address**, **business hours**, and **Google Maps link/embed**.
- [ ] Verified **service areas / states / cities** where MSolutions actively operates (for local SEO & calculator scope).
- [ ] Verified **social media profile URLs** (LinkedIn, Instagram, YouTube, Facebook).
- [ ] Approved **company background / story / mission / vision** and verified **team profiles** (optional).
- [ ] Legal counsel review & sign-off on **Privacy Policy** (incl. DPDP Act 2023 applicability) and **Terms & Conditions** (currently marked draft + `noindex`).
- [ ] Approval to enable **Google Analytics 4** (`VITE_GA_MEASUREMENT_ID`) + cookie/consent notice if tracking is desired.

## 3. Verified Product, Project & Solar Content

- [ ] Real **product catalogue** records: manufacturer, model number, ratings, efficiency, dimensions, warranty terms, genuine high-res product photos, and real PDF datasheets.
- [ ] Verified **completed installation projects** (photos, approximate capacity, location, customer permission to publish).
- [ ] Verified **customer testimonials** (name, permission, optional designation) — otherwise keep hidden/labelled sample.
- [ ] Confirmed **Solar Calculator assumptions** (state irradiation values, indicative INR/kW cost ranges if publishing prices, tariff assumptions, subsidy disclaimer review).
- [ ] Approved **brochures / resources** PDFs (no fabricated PDFs).

## 4. Operational Ownership

- [ ] Nominated initial **`SUPER_ADMIN`**, **`CONTENT_MANAGER`**, and **`SALES_MANAGER`** email addresses (use strong unique passwords; rotate bootstrap password immediately on first login).
- [ ] Destination **sales/enquiry inbox** (`ENQUIRY_TO_EMAIL`) and verified **sender domain** (`RESEND_FROM_EMAIL`).
- [ ] Designated owner for uptime alerts, backups, and quarterly dependency security updates.
