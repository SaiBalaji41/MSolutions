# MSolutions — Project Architecture

## 1. Technology Decisions

This repository was audited before Phase 1 foundation changes. It already contains a working, strict-TypeScript **React 18 + Vite 6 + Tailwind CSS 3.4 + React Router DOM 6** multi-page application. Rather than destroying and recreating the project in Next.js, the foundation reuses and standardizes the existing stack while staying cleanly structured for optional future SSR/Next.js migration.

| Layer | Active Technology | Purpose |
| :--- | :--- | :--- |
| Framework | React 18.3 + Vite 6.0 | Fast local DX, ES modules, optimized chunk splitting |
| Language | TypeScript 5.6 (`strict: true`) | Compile-time safety across configs, pages, API, and libs |
| Routing | `react-router-dom` v6.30 | Client-side multi-page routes with Vercel SPA rewrites |
| Styling | Tailwind CSS 3.4 + CSS variables | Brand token system (`#103D2D`, `#1E754D`, `#C8F169`, `#F8FAF6`, `#17221D`, `#E9EEE9`) |
| Motion | GSAP 3.15 + Framer Motion 11.15 | Scroll choreography (`ScrollTrigger`) & UI transitions |
| 3D Graphics | Three.js 0.170 (lazy chunk) | Procedural 3D solar array with WebGL fallback & reduced-motion support |
| Icons | `lucide-react` 0.469 | Crisp accessible vector icons |
| Testing | Vitest 2.1 | Fast unit tests for pure sizing & validation logic |
| Linting | ESLint 9 flat config (`eslint.config.js`) | Pure-JS React Hooks & TypeScript static analysis (replaced `oxlint` whose native binary is blocked by Windows Application Control) |
| Backend Endpoint | Vercel Serverless Function (`api/enquiry.ts`) | Secure form validation, honeypot spam protection, rate-limiting template |

> **Why not migrate to Next.js immediately?** Per Phase 1 execution rules ("preserve existing working functionality" and "reuse and improve instead of unnecessarily recreating"), the existing Vite build is clean, passing tests, and ready to scale. If full SSR/ISR for SEO-heavy catalog expansion becomes required later, the `src/config`, `src/data`, `src/lib`, and `src/types` modules are completely framework-agnostic and lift directly into a Next.js App Router `src/app/` tree.

---

## 2. Folder Structure

```text
msolutions/
├── api/
│   └── enquiry.ts                 # Serverless POST handler (validation, honeypot, rate limit)
├── docs/
│   ├── PROJECT_ARCHITECTURE.md    # Technical architecture reference
│   └── DEVELOPMENT_STATUS.md      # Audit, completed work, test outputs & pending tasks
├── public/
│   ├── images/                    # Architectural solar photography (JPG)
│   ├── favicon.svg                # Placeholder MSolutions brand mark
│   ├── robots.txt                 # Crawler directives
│   └── sitemap.xml                # Static route sitemap (update domain before launch)
├── src/
│   ├── components/                # Shared layout, SEO, calculator, form, 3D & UI components
│   ├── config/
│   │   ├── site.ts                # Canonical brand tokens, placeholders & metadata defaults
│   │   └── navigation.ts          # Route constants, primary nav & footer link definitions
│   ├── data/                      # Editable content modules (products, solutions, projects, articles, siteConfig)
│   ├── lib/
│   │   ├── __tests__/             # Vitest unit tests
│   │   ├── constants.ts           # Brand palette tokens, breakpoints, container & validation limits
│   │   ├── seo.ts                 # Title formatter, meta builder & factual JSON-LD helpers
│   │   ├── solarCalc.ts           # Pure solar sizing, generation, cost & payback engine
│   │   ├── utils.ts               # cn(), slugify(), toAbsoluteUrl()
│   │   └── validation.ts          # Client-side enquiry form validation
│   ├── pages/                     # Route views (Home, About, Products, Solutions, Projects, Calculator, Resources, Contact, 404)
│   ├── types/
│   │   └── index.ts               # Re-exported shared domain interfaces
│   ├── App.tsx                    # Router & global MotionConfig
│   ├── index.css                  # Tailwind layers, custom sliders, reduced-motion defaults
│   ├── main.tsx                   # React DOM root mount
│   └── vite-env.d.ts              # Vite client env type definitions
├── .env.example                   # Documented environment variable contract
├── .gitignore                     # Protects .env, build artifacts & local caches
├── .oxlintrc.json                 # Oxlint React + TypeScript rule set
├── index.html                     # Baseline HTML, fonts, OG & Organization JSON-LD
├── package.json
├── tailwind.config.js             # Design system palette, fonts, shadows & keyframes
├── tsconfig.json
├── vercel.json                    # SPA fallback rewrites & HTTP security headers
└── vite.config.ts                 # Vendor chunk splitting (three, motion)
```

*Reserved future folders (created when assets arrive, avoiding empty placeholders):* `public/fonts/`, `public/models/`, `src/hooks/`, `src/components/three/`, `src/components/animations/`.

---

## 3. Routing Strategy

All routes are defined in `src/App.tsx` and mirrored in `src/config/navigation.ts` (`ROUTES`) and `public/sitemap.xml`:

- `/` — Homepage
- `/about` — Company profile, values, team placeholder
- `/products` & `/products/:slug` — Product catalogue & detail template
- `/solutions` & `/solutions/:slug` — Residential, Commercial, Industrial, Rooftop, On-Grid, Off-Grid, Hybrid
- `/projects` — Demo installation portfolio
- `/calculator` — Interactive solar savings estimator
- `/resources` & `/resources/:slug` — SEO blog & article template
- `/contact` — Enquiry & quotation workflow (supports `?type=`, `?segment=`, `?product=`, `?bill=`, `?note=` prefills)
- `*` — 404 page

Vercel handles deep-link refreshes via `vercel.json` rewrites while preserving `/api/*` routes.

---

## 4. Styling Strategy

- Tailwind CSS configured with semantic brand tokens (`forest`, `limeaccent`, `warmwhite`, `charcoal`, `softgrey`, `mutedgreen`).
- Global typography: **Space Grotesk** (headings), **Inter** (body), **JetBrains Mono** (technical metrics).
- Accessibility: `:focus-visible` solar-lime outline, skip-to-main link, semantic HTML landmarks, WCAG-conscious contrast, and global `@media (prefers-reduced-motion: reduce)` handling alongside `<MotionConfig reducedMotion="user">`.

---

## 5. SEO Foundation

- Baseline static tags in `index.html` for crawlers (meta description, OG, Twitter, canonical, minimal factual `Organization` JSON-LD).
- Per-route dynamic head manager (`src/components/SeoHead.tsx`) and pure helpers (`src/lib/seo.ts`) using `VITE_SITE_URL`.
- **Honesty policy:** No fabricated addresses, ratings, reviews, founding dates, or certifications in structured data. `LocalBusiness` and `Product` offer schemas should only be added after verified company & manufacturer data is supplied.
- Static `public/robots.txt` and `public/sitemap.xml`.

---

## 6. Environment Variables & Security

See `.env.example`:
- `VITE_SITE_URL` — Public site base URL for canonical links.
- `VITE_ENQUIRY_ENDPOINT` — Submission route (defaults to `/api/enquiry`).
- `ENQUIRY_TO_EMAIL` — Server-only notification inbox.
- `RESEND_API_KEY` — Server-only email relay key (never prefixed with `VITE_`).
- `WEBHOOK_URL` — Server-only CRM / automation webhook.
- `VITE_GA_MEASUREMENT_ID` — Optional analytics ID (only enabled when provided).

HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) are configured in `vercel.json`.

---

## 7. Future Integration Points

1. **Backend & Database:** Persist submitted enquiries in PostgreSQL/Supabase or forward to HubSpot/Zoho via `api/enquiry.ts`. Replace in-memory IP rate limiting with Upstash Redis / platform KV before high-traffic production launch.
2. **Email / Transactional Messaging:** Enable Resend (or SMTP provider) via `RESEND_API_KEY` + `ENQUIRY_TO_EMAIL`.
3. **WhatsApp Business Integration:** Update `SITE_CONFIG.contact.whatsappNumber` in `src/data/siteConfig.ts` (and optionally trigger WhatsApp Cloud API confirmations server-side).
4. **CMS / Dynamic Products & Blog:** Move `src/data/products.ts` and `src/data/articles.ts` into a headless CMS (Sanity/Contentful/Strapi) or database when catalogue size grows.
5. **Optional SSR Migration:** Move `src/pages/*` into Next.js App Router (`src/app/*`) if server-rendered HTML per product/article slug is prioritized.
