# Portfolio Case Study — Commercial Solar Energy Platform

> **Usage & Permission Notice:** Obtain written permission from MSolutions before publicly displaying the client name, provisional logo, or client-specific screenshots. For public portfolios without permission, replace "MSolutions" with **"SolarGrid Enterprise (Anonymized Concept)"** and note that product/project records shown are demonstration placeholders. **Zero fabricated client testimonials, traffic figures, conversion lifts, or Lighthouse scores are included.**

---

## 1. Project Overview

- **Title:** Modern Corporate Website, Interactive 3D Hero & Solar Sizing Platform for MSolutions
- **Industry:** Renewable Energy / Solar Panels & Rooftop EPC
- **Role:** Full-Stack Architecture, UI/UX Design System, 3D Web Graphics, SEO Engineering, Security Hardening & Performance Optimization
- **Delivery Format:** Responsive Multi-Page Web App (`31` route declarations) + Serverless API Layer + Prisma PostgreSQL Schema + Admin Portal UI
- **Build & Test Status:** Verified locally — `8/8` Vitest suites (`48/48` tests), strict TypeScript (`tsc -b`), ESLint (`0` errors), Vite production build (`2008` modules, `39` JS chunks, `0` chunk warnings). *(Production launch pending client domain, cloud provisioning, Prisma setup & `react-router-dom@7.x` upgrade.)*

## 2. Business Challenge & Objectives

Many regional solar businesses rely on cluttered brochure templates that fail to convey engineering credibility, hide sizing assumptions, or overwhelm mobile visitors. The goal was to architect an original, high-trust digital platform that:
- Communicates premium renewable-energy engineering without generic template aesthetics.
- Lets homeowners, commercial facilities, and industrial buyers browse products, compare specs side-by-side, and estimate preliminary solar needs transparently.
- Converts visitors cleanly through product enquiries and a 4-step quotation request wizard while maintaining zero fake claims or unverified delivery messages.
- Prepares a scalable backend, RBAC admin portal, and technical SEO foundation ready for cloud activation.

## 3. Design Direction & Identity

- **Palette:** Deep forest green (`#103D2D`), emerald (`#1E754D`), strategic solar lime (`#C8F169`), warm off-white (`#F8FAF6`), charcoal (`#17221D`), soft border (`#E4EAE4`).
- **Typography:** `Space Grotesk` (editorial headings), `Inter` (readable body), `JetBrains Mono` (technical specs & calculator outputs).
- **Motion System:** Respects `prefers-reduced-motion` (`<MotionConfig reducedMotion="user">`), subtle GSAP reveals keeping hero headlines readable on first paint, and clean Framer Motion interactions.

## 4. Technology Stack

- **Frontend:** React `18.3.1`, TypeScript `5.6.2` (`strict: true`), Vite `6.4.6`, Tailwind CSS `3.4.17`, React Router DOM `6.30.6`
- **3D & Motion:** Three.js `0.170.0` (procedural solar array, lazy-loaded), GSAP `3.15.1`, Framer Motion `11.15.0`, Lucide React `0.469.0`
- **Testing & Quality:** Vitest `2.1.9`, ESLint `10.17.0`
- **Backend Architecture (Prepared for Deployment):** Vercel Serverless Functions (`api/*.ts`), PostgreSQL schema via Prisma (`prisma/schema.prisma`, 11 indexed models), `node:crypto` `scrypt` hashing & HMAC-SHA256 `HttpOnly` sessions, Resend email integration, S3/R2 upload validation

## 5. Standout Features Built

1. **Lazy-Loaded Procedural 3D Solar Array:** Custom Three.js solar panels with canvas-generated cell grid, sunlight-arc slider, drag/orbit interaction, `document.hidden` frame skip, full GPU disposal, and automatic fallback to an optimized `170 KB` WebP photo on mobile (`<640px`) or reduced-motion devices.
2. **8-Category Product Catalogue & Side-by-Side Comparison:** Multi-facet filtering, search, sorting, detail views, graceful image fallbacks, and category-aware comparison drawer (up to 3 items).
3. **Interactive Solar Savings Calculator (`/solar-calculator`):** Transparent, editable assumptions estimating preliminary system capacity, generation, and savings — explicitly distinguishing estimates from guaranteed quotes.
4. **4-Step Smart Quotation Wizard (`/request-quote`):** Preserved cross-step state, inline validation, consent checkbox, honeypot spam protection, and honest `503` handling when email credentials are not yet connected.
5. **Protected Admin Portal UI (`/admin/*`):** Role-based access control (`SUPER_ADMIN`, `CONTENT_MANAGER`, `SALES_MANAGER`), `no-store`/`noindex` headers, formula-safe CSV export logic, and zero hardcoded credentials.

## 6. Verified Engineering Outcomes (Measured Facts Only)

- **Image payload reduced by 80.4%:** `2,976,010 B` (2.84 MB JPEGs) → `582,770 B` (0.56 MB WebP via Pillow `quality=82`, `method=6`), saving **`2,393,240 B` (2.28 MB)**.
- **Code-split production build:** `39` JS chunks; `three` (`475.02 kB` raw / `119.46 kB` gzip) completely deferred off initial load; entry chunk `366.50 kB` raw (`124.12 kB` gzip); compiled CSS `43.52 kB` raw (`8.41 kB` gzip); built in `7.11s`.
- **Automated quality gates:** `8/8` Vitest suites (`48/48` tests passed in `1.75s`), `0` ESLint errors, `0` TypeScript errors.
- **Security hygiene:** CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, origin checks, 32 KB body cap, `0` hardcoded secrets, `0` production `localhost` URLs.

## 7. Real Captured Screenshots (`docs/screenshots/`)

- Desktop Homepage (Chrome `1440×900`): [`home-desktop-1440x900.png`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/screenshots/home-desktop-1440x900.png)
- Desktop Homepage (Edge `1440×900`): [`home-edge-1440x900.png`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/screenshots/home-edge-1440x900.png)
- Tablet Homepage (`768×1024`): [`home-tablet-768x1024.png`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/screenshots/home-tablet-768x1024.png)
- Product Catalogue (`1440×900`): [`products-desktop-1440x900.png`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/screenshots/products-desktop-1440x900.png)
- Solar Calculator (`1440×900`): [`calculator-desktop-1440x900.png`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/screenshots/calculator-desktop-1440x900.png)
- Design System Showcase (`1440×900`): [`design-system-desktop-1440x900.png`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/screenshots/design-system-desktop-1440x900.png)
- Mobile Products (`390×844`): [`products-mobile-390x844.png`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/screenshots/products-mobile-390x844.png)
- Mobile Quote Wizard (`360×800`): [`quote-mobile-360x800.png`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/screenshots/quote-mobile-360x800.png)

## 8. Key Lessons Learned

- **Visual verification catches what unit tests miss:** Initial headless Chrome screenshots caught a tilted 3D panel orientation and a hero `opacity: 0` stagger delay — both fixed immediately.
- **Keep backend readiness explicit:** Returning honest `503`/`501` states and keeping placeholder content labelled avoids misleading clients or users during staged delivery.
- **Check `package.json` vs. dynamic imports early:** Verifying that `@prisma/client` was actually installed alongside `prisma/schema.prisma` surfaced a real launch gap during pre-deployment audit.

---

### Short Adaptations

- **LinkedIn Summary:** *"Designed and engineered a full-stack solar energy website concept for MSolutions using React 18, TypeScript, Vite, Tailwind CSS, and a lazy-loaded procedural Three.js solar array with automatic mobile WebP fallback. Includes an 8-category product catalogue with comparison, interactive solar calculator, 4-step quote wizard, RBAC admin UI, technical SEO, CSP/HSTS headers, and WebP asset optimization (-80.4% raster payload). 48/48 Vitest checks passing."*
- **Proposal Talking Point:** Highlights zero-fabrication honesty, modular scalable architecture, mobile-first 3D degradation, and turnkey documentation handover.
