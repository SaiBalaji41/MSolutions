# Production Smoke Test Results — Phase 14

**Date:** 2026-12-26  
**Live Production URL:** **None yet (`BLOCKED` — not deployed to Vercel or any public host)**

> Honesty Rule: No live production smoke test is claimed as passed. Below is the exact split between **local preview verification actually executed** and **live production tests awaiting deployment**.

## 1. Local Preview Verification Actually Executed (`http://localhost:4173`)

Against the built `dist/` bundle via `npx vite preview --port 4173 --strictPort`:

| Check | Status | Actual Evidence |
| --- | :---: | --- |
| `/` (Homepage) | `WORKING AND VERIFIED` | HTTP `200`, `3,764 B` (`text/html`) |
| `/products` | `WORKING AND VERIFIED` | HTTP `200`, `3,764 B` (`text/html`) |
| `/solar-calculator` | `WORKING AND VERIFIED` | HTTP `200`, `3,764 B` (`text/html`) |
| `/request-quote` | `WORKING AND VERIFIED` | HTTP `200`, `3,764 B` (`text/html`) |
| `/images/residential-villa.webp` | `WORKING AND VERIFIED` | HTTP `200`, `188,460 B` (`image/webp`) |
| `/images/commercial-industrial.webp` | `WORKING AND VERIFIED` | HTTP `200`, `224,120 B` (`image/webp`) |
| `/images/utility-solar-farm.webp` | `WORKING AND VERIFIED` | HTTP `200`, `170,190 B` (`image/webp`) |
| `/images/residential-villa.jpg` | `WORKING AND VERIFIED` | HTTP `200`, `976,761 B` (`image/jpeg`, OG/social) |
| `/brand/msolutions-logo.svg` | `WORKING AND VERIFIED` | HTTP `200`, `910 B` (`image/svg+xml`) |
| `/robots.txt` | `WORKING AND VERIFIED` | HTTP `200`, `147 B` (`text/plain`) |
| `/sitemap.xml` | `WORKING AND VERIFIED` | HTTP `200`, `3,763 B` (`text/xml`) |
| Automated unit/audit suite (`vitest run`) | `WORKING AND VERIFIED` | **8/8 suites, 48/48 tests passed** |

## 2. Live Production Smoke Test Checklist (To Execute Immediately After Launch)

| Journey / Workflow | Status | Reason / Acceptance Criteria |
| --- | :---: | --- |
| **Public HTTPS Routes** (`/`, `/about`, `/products`, `/products/:slug`, `/solutions`, `/solutions/:slug`, `/projects`, `/resources`, `/contact`, `/solar-calculator`, `/request-quote`, 404) | `BLOCKED` | Requires live deployment URL |
| **Security & Cache Headers** (`CSP`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Cache-Control: immutable` on `/assets/*`, `no-store` on `/admin/*` & `/api/admin/*`) | `BLOCKED` | Requires Vercel edge headers (only apply post-deploy, not in `vite preview`) |
| **Contact & Product Enquiry Delivery** (submit test enquiry → backend receipt → admin inbox → Resend email → delete test row) | `BLOCKED` | Requires live `RESEND_*` / `WEBHOOK_URL` and/or DB |
| **Multi-Step Quotation Workflow** (4 steps → review → server receipt → confirmation) | `BLOCKED` | Requires live `/api/enquiry` backend |
| **Admin Auth & RBAC** (`/admin/login` → session cookie `HttpOnly`/`Secure`/`SameSite=Lax` → dashboard → CRUD → logout → `401` when logged out) | `BLOCKED` | Requires `@prisma/client`, live PostgreSQL, `SESSION_SECRET`, and CRUD stub completion |
| **Media Upload Persistence** (upload test file → verify across redeploy → delete test file) | `BLOCKED` | Requires S3/R2 credentials & presigner |
| **Real Mobile Device & 3D Fallback** (iOS Safari / Android Chrome nav, touch, reduced-motion WebP fallback) | `BLOCKED` | Requires live HTTPS URL & device lab |
| **Lighthouse Mobile/Desktop & Google Search Console** | `BLOCKED` | Requires public URL & GSC ownership verification |
