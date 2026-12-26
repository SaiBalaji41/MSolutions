# Client Handover Guide — MSolutions Solar Energy Website

**Date:** 2026-12-26  
**Intended Audience:** MSolutions business owner, sales team, and operations staff (non-technical).

## 1. What This Website Does

The **MSolutions Solar Energy Website** is a modern corporate website designed to:
1. Present MSolutions as a trustworthy, modern solar energy brand.
2. Showcase solar panels, inverters, batteries, accessories, and complete systems with search, filters, and side-by-side comparison (up to 3 products).
3. Explain Residential, Commercial, Industrial, Rooftop, On-Grid, Off-Grid, and Hybrid solar options.
4. Help customers estimate preliminary solar requirements via the interactive **Solar Calculator** (`/solar-calculator`).
5. Capture qualified leads via Contact forms, Product enquiries, and the 4-step **Request a Quote** wizard (`/request-quote`).
6. Provide a protected **Admin Portal** (`/admin`) to manage content, enquiries, and quotations once the database is activated.

## 2. Technology Overview (Plain English)

- **Website Interface:** React 18, TypeScript, Vite, Tailwind CSS (fast, modern, mobile-friendly).
- **Visuals & 3D:** Procedural Three.js solar array on desktop/tablet (switches automatically to a lightweight WebP image on mobile phones and reduced-motion devices), plus subtle GSAP and Framer Motion transitions.
- **Server & Forms:** Vercel-compatible serverless APIs (`/api/enquiry`, `/api/admin/*`) that validate submissions, block spam, and safely require configured credentials before claiming delivery.
- **Database Schema (Ready for Activation):** PostgreSQL via Prisma (`prisma/schema.prisma` — 11 organized tables for products, categories, enquiries, quotations, projects, articles, resources, media, settings, admin users, and audit logs).

## 3. Current Launch Status (Read Honestly)

- **Ready Now (Verified Locally):** Complete website design, all public pages, calculator, quote wizard, product catalogue & comparison, optimized WebP images, SEO structure, security headers config, and automated tests (`48/48` passing).
- **Needs Activation Before Public Customers Use It:**
  1. Connecting your approved GitHub repo, Vercel hosting, and official domain name.
  2. Completing the database setup (`@prisma/client` + PostgreSQL + remaining admin CRUD routes).
  3. Configuring email delivery (`Resend`) so enquiries reach your inbox.
  4. Replacing clearly marked placeholder business info, product specs, projects, testimonials, and draft legal pages with verified MSolutions details.
  5. Updating the `react-router-dom` package to `v7.x` to clear 2 security advisories (`SEC-01`).

## 4. Secure Credential Handover Procedure

**Never send passwords, API keys, or database URLs in plain chat or documentation files.**

When provisioning accounts:
1. MSolutions should own the primary accounts directly (**Domain Registrar, GitHub, Vercel, PostgreSQL provider, Resend Email, Cloudflare R2/S3 Storage**).
2. Share temporary setup access via a password manager (e.g., 1Password / Bitwarden) or role-based team invites — never via screenshots or PDFs.
3. Rotate the initial `SUPER_ADMIN` bootstrap password immediately after first login and remove `BOOTSTRAP_ADMIN_PASSWORD` from hosting environment variables.

## 5. Where to Find Every Detailed Guide

- **Using the Admin Portal:** [`ADMIN_USER_GUIDE.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/ADMIN_USER_GUIDE.md)
- **Updating Text, Products & Photos:** [`CONTENT_MANAGEMENT_GUIDE.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/CONTENT_MANAGEMENT_GUIDE.md)
- **Ongoing Maintenance & Updates:** [`MAINTENANCE_AND_SUPPORT_GUIDE.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/MAINTENANCE_AND_SUPPORT_GUIDE.md)
- **Deployment & Rollback Steps:** [`DEPLOYMENT_AND_RECOVERY_RUNBOOK.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/DEPLOYMENT_AND_RECOVERY_RUNBOOK.md)
- **Known Limitations & Future Ideas:** [`KNOWN_LIMITATIONS_AND_FUTURE_IMPROVEMENTS.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/KNOWN_LIMITATIONS_AND_FUTURE_IMPROVEMENTS.md)
- **Client Sign-Off Checklist:** [`CLIENT_ACCEPTANCE_CHECKLIST.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/CLIENT_ACCEPTANCE_CHECKLIST.md)
