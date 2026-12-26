# Content Management Guide — MSolutions

**Purpose:** Explains where every piece of public content lives **right now** (file-based data layer prior to live PostgreSQL activation) so updates can be made cleanly without breaking the design or SEO.

## 1. Where Content Currently Lives in Source Code

| Content Type | Source File(s) | Notes |
| --- | --- | --- |
| **Company Info, Phone, Email, WhatsApp, Address, Hours, Registration** | [`src/data/siteConfig.ts`](file:///c:/Users/LENOVO/Desktop/msolutions/src/data/siteConfig.ts) & [`src/config/site.ts`](file:///c:/Users/LENOVO/Desktop/msolutions/src/config/site.ts) | Single source of truth used across Navbar, Footer, Contact page, SEO, and Schema. WhatsApp floating button stays hidden until a real number is supplied. |
| **Brand Logo SVGs** | `public/brand/msolutions-icon.svg`, `msolutions-logo.svg`, `msolutions-logo-light.svg`, `public/favicon.svg` | Replace provisional geometric mark with approved client vector logo. |
| **Product Categories & Detailed Catalogue** | [`src/data/productCatalog.ts`](file:///c:/Users/LENOVO/Desktop/msolutions/src/data/productCatalog.ts) & [`src/data/products.ts`](file:///c:/Users/LENOVO/Desktop/msolutions/src/data/products.ts) | Replace demonstration items with verified manufacturer specs, model numbers, warranties, and PDF datasheets. Leave unknown fields empty rather than guessing. |
| **Solar Solutions (7 Pages)** | [`src/data/solutions.ts`](file:///c:/Users/LENOVO/Desktop/msolutions/src/data/solutions.ts) | Confirm every listed service matches what MSolutions actively offers. |
| **Projects Portfolio** | [`src/data/projects.ts`](file:///c:/Users/LENOVO/Desktop/msolutions/src/data/projects.ts) | Replace the 3 `DEMO SAMPLE` records only with verified installations and approved photos. |
| **Solar Calculator Assumptions** | `src/lib/solarCalc.ts` | Review state solar irradiation factors, loss assumptions, tariff defaults, and indicative cost guidance periodically. |
| **Articles & Guides** | [`src/data/articles.ts`](file:///c:/Users/LENOVO/Desktop/msolutions/src/data/articles.ts) | Add real author names and verified publication dates once approved. |
| **Legal Drafts** | `src/pages/PrivacyPolicyPage.tsx`, `src/pages/TermsPage.tsx` | Marked `noindex` until reviewed and signed off by legal counsel; remove `noIndex={true}` only after approval. |
| **Photos / Media** | `public/images/*.webp` (UI) & `*.jpg` (OG/social tags) | Always compress UI images to WebP (`max 1280px`, quality ~80–82) and keep a matching JPEG for social link previews (`og:image`, `twitter:image`). |
| **SEO URLs & Domain** | `index.html`, `public/robots.txt`, `public/sitemap.xml`, `VITE_SITE_URL` | Update all instances together whenever the official domain changes. |

## 2. Content Quality Rules (Keep Trust High)

1. **Never publish fabricated claims** — no fake customer reviews, ratings, warranties, founding dates, awards, certifications, or guaranteed savings percentages.
2. **Always provide descriptive `alt` text** on every image (verified automatically by `responsiveAudit.test.ts`).
3. **Keep filenames lowercase and hyphenated** (e.g., `rooftop-warehouse-array.webp`).
4. **Re-run checks after any source edit:** `npm run lint`, `npx tsc -b --noEmit`, `npm test`, and `npm run build`.

*Once Phase 7 PostgreSQL + Prisma CRUD APIs are activated, routine updates to products, projects, articles, and resources move directly into `/admin` without code deployments.*
