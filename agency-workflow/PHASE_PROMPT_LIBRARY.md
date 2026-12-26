# Reusable Phase Prompt Library (15 Modular Phases)

Use these modular prompts **one at a time** after completing `ANTIGRAVITY_MASTER_PROMPT_TEMPLATE.md`. Every prompt enforces: **inspect first → preserve working code → build only this phase → verify & report honestly**.

---

### Phase 1 — Project Foundation & Architecture
> Inspect the existing workspace first. Do not build full pages yet. Initialize or refine `[STACK]` with strict TypeScript, Tailwind CSS, ESLint, test runner, scalable folder structure (`src/`, `api/`, `public/`, `docs/`), centralized config (`site.ts`, `navigation.ts`), `.env.example`, `.gitignore`, Git initialization check, and SEO foundation (`robots.txt`, `sitemap.xml`, metadata helper). Verify `lint`, `tsc`, `test`, `build`. Create `docs/PROJECT_ARCHITECTURE.md` and `docs/DEVELOPMENT_STATUS.md`. Stop after Phase 1.

### Phase 2 — Brand Identity & Design System
> Audit Phase 1 first and preserve working configs. Implement centralized semantic CSS/Tailwind design tokens (`primary`, `secondary`, `accent`, `background`, `foreground`, `surface`, `muted`, `border`, `focus-ring`), font loading, provisional geometric SVG logo variants (label clearly if awaiting client logo), and reusable UI primitives (`Button`, `Container`, `Section`, `Cards`, `FormControls`, `Logo`). Add an internal `noindex` `/design-system` showcase. Verify `lint`, `tsc`, `test`, `build`. Stop after Phase 2.

### Phase 3 — Homepage Development
> Audit Phases 1–2 and reuse existing tokens/components. Build the responsive homepage for `[CLIENT_NAME]` including sticky navigation + mobile drawer, high-contrast hero (plus optional lazy-loaded visual/3D with mobile & reduced-motion static fallback), company intro, core offerings preview, trust/benefits section (no fake stats), interactive preview/CTA, FAQs, and footer. Verify build, tests, and real visual layout. Stop after Phase 3.

### Phase 4 — Inner Website Pages
> Audit existing routes/components and preserve the homepage. Build remaining core pages: `/about`, `/solutions` (or `/services`) + `/:slug`, `/projects` (or `/case-studies`) + `/:slug`, `/resources` + `/:slug`, `/contact`, draft `/privacy-policy` & `/terms-and-conditions` (`noindex` until counsel approval), and 404 (`noindex`). Clearly label any demo/placeholder content. Verify `lint`, `tsc`, `test`, `build`. Stop after Phase 4.

### Phase 5 — Product / Service Catalogue
> Audit existing product routes and reuse card components. Implement scalable categories, search, multi-facet filtering, sorting, empty states, pagination/reset, reusable detail template (`/:slug`), category-aware comparison (if applicable), and product enquiry handoff. Do not invent manufacturer specs, warranties, or prices. Verify unit tests for filter/sort/comparison logic + full build. Stop after Phase 5.

### Phase 6 — Interactive Business Tools & Lead Capture
> Audit Phases 1–5. Build any client-approved interactive tool (e.g., calculator, configurator, booking wizard) using transparent editable assumptions + multi-step quote/enquiry workflow with unified lead schema, validation, honeypot spam protection, consent checkbox, and clean `503` backend guard when email/DB env vars are unset. Verify unit tests + build. Stop after Phase 6.

### Phase 7 — Backend, Database & Authentication
> Audit existing APIs and `package.json` first (**verify ORM dependencies are actually installed!**). Implement normalized schema, migrations, env-driven admin bootstrap seed (no default passwords), secure password hashing (`scrypt`/`argon2`), `HttpOnly`/`SameSite`/`Secure` sessions, server-enforced RBAC, real CRUD handlers (avoid leaving `501` stubs), enquiry DB persistence, email notifications, and cloud storage upload validation/presigning. Report honestly if no live DB exists on host. Stop after Phase 7.

### Phase 8 — Admin Dashboard
> Audit Phase 7 APIs first. Build protected `/admin/login` and `/admin/*` management views (`noindex`, `no-store`) backed by real API endpoints and RBAC checks for `[PRODUCTS, CATEGORIES, ENQUIRIES, QUOTATIONS, PROJECTS, ARTICLES, RESOURCES, MEDIA, ADMINS, AUDIT_LOGS, SETTINGS]`. Include CSV formula-safe export, clear loading/empty/error states, and logout verification. Stop after Phase 8.

### Phase 9 — Technical SEO & Analytics
> Audit all public/private routes, metadata, `sitemap.xml`, `robots.txt`, canonicals, OG/Twitter tags, `alt` attributes, and JSON-LD schemas (never invent ratings, prices, addresses, or hours). Ensure staging, duplicate, admin, draft, and 404 routes are `noindex`. Wire optional consent-gated analytics hook. Stop after Phase 9.

### Phase 10 — Animations & Interactive Polish
> Audit existing motion/3D libraries; avoid adding redundant deps. Add purposeful, subtle transitions, scroll reveals (never hide critical hero text at `opacity: 0`), micro-interactions, GPU cleanup, `document.hidden` pauses, and full `prefers-reduced-motion` support. Verify build & bundle sizes. Stop after Phase 10.

### Phase 11 — Responsive Design & Accessibility
> Audit all public/admin routes across desktop, laptop, tablet, and mobile (`360px–1920px`). Fix horizontal overflow, cramped controls, wrapping issues, image ratios, touch targets, keyboard focus, contrast, ARIA labels, and form usability. Capture real screenshots where browsers exist; mark unavailable browsers (`Firefox`/`Safari`/physical phones) honestly as unverified. Stop after Phase 11.

### Phase 12 — Security, Privacy & Hardening
> Audit frontend, APIs, DB, auth, uploads, headers, `.env.example`, `.gitignore`, and `npm audit --omit=dev`. Apply CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, origin checks, body size limits, rate limiting (note if Redis needed), safe error messages, and secret scan. Never ignore high/critical advisories — flag or upgrade safely. Stop after Phase 12.

### Phase 13 — Testing, QA & Performance Optimization
> Execute comprehensive unit/integration/E2E/static checks; fix critical/high bugs and log open items in `docs/BUG_REGISTER.md`. Optimize raster images to WebP/AVIF (retaining JPEG only for social tags if needed), add `width`/`height`, `decoding="async"`, LCP priority, font hints, bundle splitting, and `Cache-Control` rules. Measure real before/after byte sizes and build outputs — never fabricate Lighthouse/CrUX scores. Stop after Phase 13.

### Phase 14 — Production Deployment & Launch
> Audit Git repo, cloud CLIs, env vars, DB migrations, DNS/domain status, and security blockers. Select compatible hosting, prepare env/DB/DNS/rollback docs, deploy ONLY when credentials/approvals exist, and execute live smoke tests using clearly labelled test data (delete afterward). Never purchase services, modify live DNS, or invent live URLs. Stop after Phase 14.

### Phase 15 — Final Audit, Handover & Portfolio
> Audit all completed phases honestly without assuming completeness. Polish stale docs/minor issues, re-run all quality gates, and create client handover, admin, content, maintenance, recovery, acceptance checklist, and portfolio case study (with permission/anonymization notes and zero fabricated metrics). Stop after final phase.
