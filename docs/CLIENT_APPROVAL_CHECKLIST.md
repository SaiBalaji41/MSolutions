# Client Approval Checklist — MSolutions Solar Energy Website

**Date:** 2026-12-26  
**Overall Client Approval Status:** **`PENDING CLIENT APPROVAL`** (nothing below has been approved on behalf of the client)  
**Preview Environment:** Local preview only (`http://localhost:4173` on development host — no public staging URL deployed yet)

> **Important:** Do **not** switch the website to live customer traffic or remove placeholder banners until every applicable row is formally signed off by an authorized MSolutions representative.

## 1. Visual, Content & Functional Review Matrix

| Review Area | Current Build Status | Client Approval | Required Client Input / Verification |
| --- | :---: | :---: | --- |
| **Homepage Design & 3D Hero** | `WORKING AND VERIFIED` | `PENDING CLIENT APPROVAL` | Approve forest-green/solar-lime identity, hero headline, CTA wording, procedural 3D array, and mobile WebP fallback. |
| **Company Information (`/about`)** | `WORKING AND VERIFIED` (UI) | `PENDING CLIENT APPROVAL` | Supply official legal name, founding story/background, mission/vision, core values, and verified team profiles (optional). |
| **Brand Logo & Identity** | `WORKING AND VERIFIED` (provisional) | `PENDING CLIENT APPROVAL` | Approve or supply official MSolutions vector logo SVG/PNG replacing `public/brand/*` and `favicon.svg`. |
| **Product Information (`/products`)** | `WORKING AND VERIFIED` (demo data) | `PENDING CLIENT APPROVAL` | Replace demo items with verified manufacturers, model numbers, wattage, efficiency, dimensions, warranties, real photos, and PDF datasheets. |
| **Services & Solutions (7 Pages)** | `WORKING AND VERIFIED` (UI) | `PENDING CLIENT APPROVAL` | Confirm MSolutions actually provides each listed option (Residential, Commercial, Industrial, Rooftop, On-Grid, Off-Grid, Hybrid). |
| **Project Portfolio (`/projects`)** | `WORKING AND VERIFIED` (demo labelled) | `PENDING CLIENT APPROVAL` | Supply real completed installation photos, verified capacities, locations, and customer publishing permissions. |
| **Contact Details (`/contact`, Footer)** | `PENDING CLIENT APPROVAL` | `PENDING CLIENT APPROVAL` | Supply official phone, WhatsApp Business number, email, office address, business hours, CIN/GST, social URLs, and map coordinates. |
| **Enquiry Forms & Quote Wizard** | `BLOCKED` (live email/DB) | `PENDING CLIENT APPROVAL` | Confirm destination sales inbox (`ENQUIRY_TO_EMAIL`), sender domain (`RESEND_FROM_EMAIL`), and test receipt once deployed. |
| **Solar Calculator (`/solar-calculator`)** | `WORKING AND VERIFIED` | `PENDING CLIENT APPROVAL` | Approve state irradiation assumptions, default tariffs, loss factors, and disclaimer wording (no guaranteed savings). |
| **Admin Dashboard (`/admin/*`)** | `PARTIALLY IMPLEMENTED` (`BUG-11`) | `PENDING CLIENT APPROVAL` | Approve RBAC roles (`SUPER_ADMIN`, `CONTENT_MANAGER`, `SALES_MANAGER`) and nominated staff emails once PostgreSQL/Prisma CRUD is activated. |
| **Mobile Experience** | `PARTIALLY IMPLEMENTED` | `PENDING CLIENT APPROVAL` | Review on physical iOS Safari and Android Chrome devices (only headless Chrome/Edge tested so far). |
| **SEO & Domain** | `IMPLEMENTED BUT UNVERIFIED` | `PENDING CLIENT APPROVAL` | Confirm official domain (currently provisional `msolutions.energy`), verified service areas, and GA4 consent preference. |
| **Legal Pages (`/privacy-policy`, `/terms-and-conditions`)** | Draft (`noindex`) | `PENDING CLIENT APPROVAL` | Legal counsel review & sign-off (incl. DPDP Act 2023 applicability) before removing `noindex`. |
| **Customer Testimonials** | Placeholder | `PENDING CLIENT APPROVAL` | Provide verified, permissioned customer feedback — or approve keeping the section hidden. |

## 2. Formal Sign-Off Decision

- [ ] **Approved for Staging Deployment** (with remaining placeholders clearly marked)
- [ ] **Approved for Production Launch** (all `BLOCKED` items resolved and content verified)
- [ ] **Changes Requested** (logged in [`CLIENT_FEEDBACK_REGISTER.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/CLIENT_FEEDBACK_REGISTER.md))

| Representative | Name & Role | Signature | Date |
| --- | --- | --- | --- |
| MSolutions Decision-Maker | ________________________ | ________________________ | ____/____/20__ |
| Delivery Lead | ________________________ | ________________________ | ____/____/20__ |
