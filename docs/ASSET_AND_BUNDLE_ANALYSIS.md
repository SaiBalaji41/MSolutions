# Asset and Bundle Analysis — Phase 13

**Date:** 2026-12-26  
**Build Tool:** Vite `6.4.6` (`target: 'es2020'`)  
**Build Result:** `✓ 2008 modules transformed`, `✓ built in 23.35s`, **0 chunk-size warnings (`>500 kB`)**  
**Status:** `WORKING AND VERIFIED`

## 1. Aggregate Output Totals

| Category | Count | Total Raw Size |
| --- | ---: | ---: |
| JavaScript chunks (`dist/assets/*.js`) | 39 | 1,188,937 B (`1,161.07 kB`) |
| CSS stylesheet (`dist/assets/*.css`) | 1 | 43,522 B (`42.50 kB`) |
| Entry HTML (`dist/index.html`) | 1 | 3.76 kB (`1.31 kB` gzip) |
| WebP raster images (`dist/images/*.webp`) | 3 | 582,770 B (`569.11 kB`) |
| Brand SVGs (`dist/brand/*.svg`) | 3 | 2,536 B (`2.48 kB`) |

## 2. Production Dependencies (`package.json`)

Only 7 runtime dependencies are installed (minimal, purposeful footprint):
- `react` (`^18.3.1`) & `react-dom` (`^18.3.1`)
- `react-router-dom` (`^6.30.6`) *(security note: upgrade tracked under `SEC-01` / `BUG-08`)*
- `lucide-react` (`^0.469.0`) — tree-shaken into tiny icon chunks (`0.29–0.75 kB`)
- `framer-motion` (`^11.15.0`) — isolated vendor chunk (`motion`)
- `gsap` (`^3.15.1`) — scroll-triggered homepage reveals
- `three` (`^0.170.0`) — isolated lazy chunk (`three`), loaded only when `SolarScene3D` mounts

## 3. Complete Vite Build Chunk Breakdown (Post-Phase 13)

| Chunk | Raw | Gzip | Strategy |
| --- | ---: | ---: | --- |
| `dist/assets/index-CtXTLsER.css` | 43.52 kB | 8.41 kB | Render-critical CSS |
| `dist/assets/index-PGR8Vn3J.js` | 366.50 kB | 124.11 kB | Initial entry (eager `HomePage` + React + Router + GSAP) |
| `dist/assets/three-BmNOaG78.js` | 475.02 kB | 119.46 kB | Lazy (`SolarScene3D` only; skipped on mobile/reduced-motion) |
| `dist/assets/motion-Zhg62xtX.js` | 129.96 kB | 43.41 kB | Shared manual vendor chunk (`vite.config.ts`) |
| `dist/assets/CatalogExplorer-B82ZiQS5.js` | 52.60 kB | 14.14 kB | Lazy route chunk |
| `dist/assets/SolarCalculatorPage-pc_fywCJ.js` | 16.56 kB | 5.42 kB | Lazy route chunk |
| `dist/assets/DesignSystemPage-B1v8RbB9.js` | 14.53 kB | 4.03 kB | Lazy internal `noindex` chunk |
| `dist/assets/ProductRouteResolver-CXdA-_DX.js` | 14.30 kB | 4.25 kB | Lazy route chunk |
| `dist/assets/RequestQuotePage-CCuEQu2n.js` | 13.73 kB | 4.28 kB | Lazy route chunk |
| `dist/assets/CalculatorPage-CVaarxv8.js` | 12.41 kB | 3.79 kB | Lazy route chunk |
| `dist/assets/ContactPage-GmkCd_vB.js` | 11.94 kB | 3.81 kB | Lazy route chunk |
| `dist/assets/AdminLayout-CveeJSN-.js` | 11.87 kB | 3.72 kB | Lazy admin chunk |
| `dist/assets/SolarScene3D-CZxVR9FR.js` | 7.57 kB | 3.36 kB | Lazy 3D component |
| `dist/assets/ResourcesPage-DkDK80F9.js` | 6.51 kB | 2.35 kB | Lazy route chunk |
| `dist/assets/SolutionDetailPage-F4viv2F9.js` | 6.16 kB | 2.14 kB | Lazy route chunk |
| `dist/assets/articles-CsXACMGJ.js` | 5.41 kB | 2.38 kB | Shared lazy data chunk |
| `dist/assets/AboutPage-CAGfhX8r.js` | 5.38 kB | 1.85 kB | Lazy route chunk |
| `dist/assets/ArticleDetailPage-B7D-XIoG.js` | 4.80 kB | 1.93 kB | Lazy route chunk |
| `dist/assets/ProjectDetailPage-CWIgr5GX.js` | 4.67 kB | 1.71 kB | Lazy route chunk |
| `dist/assets/AdminLoginPage-Co3Jpbh5.js` | 4.06 kB | 1.84 kB | Lazy admin chunk |
| `dist/assets/SolutionsPage-BBMGNUiA.js` | 3.32 kB | 1.25 kB | Lazy route chunk |
| `dist/assets/PrivacyPolicyPage-D4jUfFDH.js` | 2.73 kB | 1.19 kB | Lazy route chunk |
| `dist/assets/ProjectsPage-C4uVJ_5L.js` | 2.65 kB | 1.29 kB | Lazy route chunk |
| `dist/assets/TermsPage-C3YugQc3.js` | 2.40 kB | 1.07 kB | Lazy route chunk |
| `dist/assets/solarCalc-BBVPAnOg.js` | 2.35 kB | 1.17 kB | Shared lazy utility |
| `dist/assets/PageHero-zYE3mKoU.js` | 1.97 kB | 0.99 kB | Shared lazy UI component |
| `dist/assets/AdminDashboardPage-pZT99asq.js` | 1.58 kB | 0.81 kB | Lazy admin chunk |
| `dist/assets/ProductsPage-CZzoPZb7.js` | 1.37 kB | 0.77 kB | Lazy route chunk |
| `dist/assets/AdminSectionPage-Cr3zvFLs.js` | 1.08 kB | 0.62 kB | Lazy admin chunk |
| `dist/assets/NotFoundPage-phiosOHw.js` | 1.05 kB | 0.59 kB | Lazy fallback chunk |
| 10 small Lucide / validation micro-chunks | 0.29–0.75 kB each | 0.25–0.37 kB each | Tree-shaken shared chunks |

## 4. Baseline vs. Post-Phase 13 Comparison

- **Entry JS (`index-*.js`):** `366.47 kB` (gzip `124.10 kB`) → `366.50 kB` (gzip `124.11 kB`) (+0.03 kB from `decoding="async"` / `fetchPriority` attributes).
- **`SolarScene3D` chunk:** `7.54 kB` (gzip `3.33 kB`) → `7.57 kB` (gzip `3.36 kB`) (+0.03 kB).
- **`three` chunk:** unchanged `475.02 kB` (gzip `119.46 kB`), completely deferred from initial load and never downloaded on mobile `<640px` or reduced-motion devices.
- **CSS chunk:** unchanged `43.52 kB` (gzip `8.41 kB`).
- **Build duration note:** `23.35s` in the combined lint/tsc/test/build run vs `7.01s` in the isolated Phase 12 build (CPU contention variance, not bundle growth; identical 2008 modules).

## 5. Further Bundle Optimization Opportunities

- Dynamically import `gsap`/`ScrollTrigger` on scroll or replace simple homepage fade-up reveals with Framer Motion (already bundled) or pure CSS IntersectionObserver to trim `index-*.js` further.
- Self-host subsetted WOFF2 files for `Space Grotesk`, `Inter`, and `JetBrains Mono` to remove the external `fonts.googleapis.com` network round-trip.
- Review `CatalogExplorer` (`52.60 kB`) once backed by live API pagination instead of bundled demonstration catalog arrays.
