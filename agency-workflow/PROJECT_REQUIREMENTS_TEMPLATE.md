# Project Requirements Template

**Project Name:** `[PROJECT_NAME]`  
**Client:** `[CLIENT_NAME]`  
**Version:** `v1.0` | **Date:** `[YYYY-MM-DD]` | **Status:** `[Draft / Approved]`

---

## 1. Problem Statement
Describe the business problem clearly in 3–5 sentences:
> `[CLIENT_NAME]` currently experiences `[CURRENT_PAIN_POINTS]`. This causes `[BUSINESS_IMPACT]`. A new `[WEBSITE_TYPE]` will address this by `[CORE_SOLUTION]` without introducing unnecessary operational complexity.

## 2. Project Scope
### In Scope (Included in Agreed Delivery)
- `[ITEM_1 — e.g., Responsive marketing site with X core pages]`
- `[ITEM_2 — e.g., Reusable design system & brand tokens]`
- `[ITEM_3 — e.g., Filterable catalogue / enquiry workflow]`
- `[ITEM_4 — e.g., Technical SEO baseline, security headers, QA & handover docs]`

### Out of Scope (Requires Separate Approval / Quotation)
- `[ITEM_1 — e.g., Custom copywriting, studio photography, or video production]`
- `[ITEM_2 — e.g., Legal policy drafting / legal compliance sign-off]`
- `[ITEM_3 — e.g., Paid third-party SaaS fees, domains, hosting, or ad spend]`
- `[ITEM_4 — e.g., Payment checkout / ERP sync / mobile app unless added]`

## 3. Functional Requirements Summary
| ID | Requirement | Priority | Acceptance Condition |
| --- | --- | :---: | --- |
| `FR-01` | Navigation & responsive mobile drawer | `Must` | Keyboard accessible, no overflow on `360px–1920px` |
| `FR-02` | `[PAGE / CATALOGUE / CALCULATOR]` | `Must` | `[MEASURABLE_BEHAVIOR]` |
| `FR-03` | Lead / Enquiry form with validation & spam trap | `Must` | Never reports success unless server confirms receipt |
| `FR-04` | Admin / CMS authentication & RBAC (if scoped) | `[Must/Could]` | Server-side session check & `no-store` headers |

## 4. Non-Functional Requirements
- **Performance:** Optimize images (WebP/AVIF), lazy-load heavy assets (3D/charts), code-split routes; aim for LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1.
- **Security & Privacy:** HTTPS, CSP, HSTS, input validation, rate limiting, no client-bundled secrets, zero fabricated claims, privacy consent where required.
- **Accessibility:** Target WCAG 2.2 AA (semantic HTML, contrast, labels, focus states, reduced motion).
- **SEO:** Unique titles/descriptions, canonical URLs, `robots.txt`, `sitemap.xml`, valid JSON-LD, `noindex` on private/admin/draft/404 pages.
- **Maintainability:** Strict TypeScript, modular reusable components, lint/build/test scripts, README & handover runbook.

## 5. Primary User Journeys
1. **Prospect → Discovery → Enquiry:** `[HOME]` → `[PRODUCT/SERVICE]` → `[TOOL/PROOF]` → `[FORM SUBMIT]` → `[CONFIRMATION]`.
2. **Mobile Quick Contact:** `[LANDING]` → `[NAV/CTA]` → `[PHONE/WHATSAPP/FORM]`.
3. **Admin Content Update (if scoped):** `[LOGIN]` → `[DRAFT EDIT]` → `[PREVIEW]` → `[PUBLISH]` → `[LOGOUT]`.

## 6. Sitemap Skeleton
```text
/
├── /about
├── /products (or /services)
│   └── /:slug
├── /solutions (or /industries)
│   └── /:slug
├── /projects (or /case-studies)
│   └── /:slug
├── /resources (or /blog)
│   └── /:slug
├── /[interactive-tool]
├── /request-quote (or /book)
├── /contact
├── /privacy-policy (noindex until counsel sign-off)
├── /terms-and-conditions (noindex until counsel sign-off)
└── /admin/* (optional, protected & noindex)
```

## 7. Technical Architecture Choice
- **Frontend:** `[e.g., React + TypeScript + Vite + Tailwind CSS  OR  Next.js App Router]`
- **Backend / API:** `[e.g., Vercel Serverless Functions / Next.js Route Handlers]`
- **Database (if needed):** `[e.g., Managed PostgreSQL + Prisma ORM]`
- **Email / Storage / Hosting:** `[RESEND / S3 or R2 / VERCEL]`
- **Repository & CI:** `[GitHub + automated lint/tsc/test/build]`

## 8. Acceptance Criteria (Sign-Off Gate)
- [ ] All `Must` functional requirements verified end-to-end.
- [ ] Zero critical/high unresolved security vulnerabilities (`npm audit --omit=dev`).
- [ ] Clean lint, strict type-check, automated tests, and production build.
- [ ] Verified across target desktop, tablet, and mobile viewports (untested browsers explicitly noted).
- [ ] All placeholder/demo labels replaced with client-approved data prior to public launch.
- [ ] Client handover, training, and backup/rollback guides delivered.
