# Universal Website QA Checklist

**Project:** `[PROJECT_NAME]` | **Tested By:** `[NAME]` | **Environment:** `[Local / Staging / Production]` | **Date:** `[YYYY-MM-DD]`

> Never check a box unless actually executed. Mark unavailable browsers/devices honestly as `UNVERIFIED`.

## 1. Design & Brand Consistency
- [ ] Colors, typography, spacing, border radii, and buttons match the approved design system.
- [ ] Approved client logo renders crisply on light and dark backgrounds.
- [ ] Zero overlapping text, clipped cards, broken icons, or mismatched image aspect ratios.
- [ ] Placeholder/demo banners removed **only** after real verified content replaces them.

## 2. Functionality & Workflows
- [ ] Every desktop, tablet, and mobile nav link, dropdown, and footer link works (zero 404s).
- [ ] Search, filters, sorting, pagination, comparison, and empty states work accurately.
- [ ] Interactive calculators/tools handle normal, empty, zero, and boundary inputs cleanly.
- [ ] Forms validate client-side AND server-side; error messages preserve user input.
- [ ] Forms never report fake success when backend/email is unavailable or fails.
- [ ] Admin auth, RBAC permissions, CRUD operations, media uploads, and logout verified end-to-end (if scoped).

## 3. Responsive & Cross-Browser Behavior
- [ ] No unintended horizontal overflow at `1920×1080`, `1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844`, `360×800`.
- [ ] Touch controls and modals usable on mobile viewports.
- [ ] Chrome: `[PASS / FAIL / UNVERIFIED]` · Edge: `[PASS / FAIL / UNVERIFIED]` · Firefox: `[PASS / FAIL / UNVERIFIED]` · Safari iOS/macOS: `[PASS / FAIL / UNVERIFIED]`.

## 4. Accessibility (Target: WCAG 2.2 AA)
- [ ] Semantic HTML landmarks (`header`, `nav`, `main`, `footer`), single `h1`, proper heading order.
- [ ] All images have meaningful `alt` attributes (`alt=""` for purely decorative visuals).
- [ ] All form controls have accessible `<label>`s and `aria-describedby` / error announcements.
- [ ] Keyboard navigation works with visible focus rings; modals trap/restore focus cleanly.
- [ ] Text contrast meets AA (`≥ 4.5:1` body, `≥ 3:1` large text/UI).
- [ ] `prefers-reduced-motion: reduce` disables continuous/parallax animations and heavy 3D.

## 5. Technical SEO
- [ ] Unique `<title>` and `<meta name="description">` per indexable route.
- [ ] Valid canonical URLs matching final approved domain.
- [ ] `/robots.txt` and `/sitemap.xml` return `200`, valid format, no admin/staging/draft URLs.
- [ ] `noindex` active on `/admin/*`, `/design-system`, draft legal pages, duplicate routes, and 404.
- [ ] Open Graph / Twitter share previews point to reachable HTTPS JPEG/PNG images.
- [ ] JSON-LD schema matches visible content with **zero** fabricated ratings, prices, or addresses.

## 6. Security & Privacy
- [ ] `npm audit --omit=dev` shows **0** critical/high unresolved vulnerabilities.
- [ ] Zero secrets/keys committed or bundled with public env prefixes (`VITE_` / `NEXT_PUBLIC_`).
- [ ] Security headers active (`CSP`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- [ ] `Cache-Control: no-store` active on authenticated/admin API responses.
- [ ] Rate limiting (distributed/Redis for multi-instance prod) and honeypot/validation active.
- [ ] Consent checkboxes present; legal pages counsel-reviewed before go-live.

## 7. Performance
- [ ] Images compressed (WebP/AVIF) with explicit `width`/`height`, `decoding="async"`, `loading="lazy"` below fold.
- [ ] Heavy libraries (3D/charts/rich editors) lazy-loaded off initial route.
- [ ] Long-lived `immutable` caching on content-hashed static bundles.
- [ ] Lighthouse mobile & desktop measured **post-deployment** (never fabricated).

## 8. Final Verification Gate
- [ ] `npm run lint` (`exit 0`)
- [ ] Strict TypeScript check (`exit 0`)
- [ ] Automated test suite (`exit 0` — `[X/X passed]`)
- [ ] Production build (`exit 0` — zero unexpected warnings)
