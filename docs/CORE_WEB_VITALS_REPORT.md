# Core Web Vitals Report — Phase 13

**Date:** 2026-12-26  
**Status:** `IMPLEMENTED BUT UNVERIFIED` (structural optimizations applied & build-verified; Lighthouse / CrUX field metrics require deployment & Lighthouse tooling)

> Important Distinction: **Lab data** (synthetic runs like Lighthouse) and **field data** (CrUX / real-user monitoring over 28 days) are NOT available on this local Windows environment. No scores are fabricated.

## 1. Metric Targets & Optimization Mapping

| Metric | Google "Good" Target | Lab Status | Field (CrUX) Status | Concrete Optimizations Implemented |
| --- | --- | --- | --- | --- |
| **LCP** (Largest Contentful Paint) | ≤ 2.5 s | `BLOCKED` (`lighthouse` not installed) | `BLOCKED` (no live production URL / CrUX) | Eager `HomePage` import; lazy `SolarScene3D` + `three` (`475.02 kB` raw off initial route); hero fallback switched from `942,281 B` JPEG to `170,190 B` WebP (-81.9%) with `fetchPriority="high"`, `width={1280}`, `height={720}`, `decoding="async"`; `preconnect` + `preload as="style"` for Google Fonts; immutable caching on `/assets/*`. |
| **INP** (Interaction to Next Paint) | ≤ 200 ms | `BLOCKED` (not directly measurable in static preview) | `BLOCKED` (requires real-user field telemetry) | Route-level `React.lazy` code splitting (39 JS chunks); `three` isolated off initial load; `ProductImage` uses `decoding="async"`; `SolarScene3D` pauses `requestAnimationFrame` when `document.hidden`; `<640px` mobile and reduced-motion skip WebGL entirely. |
| **CLS** (Cumulative Layout Shift) | ≤ 0.1 | `BLOCKED` (`lighthouse` not installed) | `BLOCKED` (no live production URL / CrUX) | Explicit container heights (`h-[280px] sm:h-[360px] lg:h-[400px]` for 3D scene; `h-[300px] sm:h-[380px]` for intro image); `width`/`height` attributes on `ProductImage` (`640×480`) and `SolarScene3D` fallback (`1280×720`); `display=swap` on web fonts; `RouteLoader` reserves `min-h-[60vh]`. |
| **FCP** (First Contentful Paint) | ≤ 1.8 s | `BLOCKED` | `BLOCKED` | Compact single CSS file (`43.52 kB` raw / `8.41 kB` gzip); eager `HomePage`; GSAP hero animates `y: 16 -> 0` from full opacity (no invisible `opacity: 0` paint gate). |
| **TBT** (Total Blocking Time, Lab proxy) | ≤ 200 ms | `BLOCKED` | N/A (lab-only metric) | Initial JS entry kept at `366.50 kB` raw (`124.11 kB` gzip); 3D rendering deferred via `React.lazy` and skipped on mobile/reduced-motion. |

## 2. Minor Follow-Up Observation (CLS / Intrinsic Ratio Hygiene)

During the Phase 13 source inspection, `src/pages/HomePage.tsx` still lists `width={1200} height={800}` on two `.webp` `<img>` tags whose natural dimensions are `1280×720`:
- Suspense fallback inside the 3D hero card (`src="/images/utility-solar-farm.webp"`)
- Company introduction image (`src="/images/residential-villa.webp"`)

Both sit inside fixed-height `object-cover` containers so visual layout height is already reserved, though updating those intrinsic attributes to `width={1280} height={720}` is recommended in a future polish pass for strict aspect-ratio parity.

## 3. Recommended Post-Deployment Verification

Once deployed to Vercel / HTTPS staging:
1. Run Lighthouse Mobile & Desktop (throttled Moto G Power / 4G simulation, 3 runs each, report median) on `/`, `/products`, `/solar-calculator`, and `/request-quote`.
2. Verify Core Web Vitals via PageSpeed Insights and Google Search Console after sufficient traffic accumulates.
3. Optional: add `@vercel/speed-insights` or GA4 `web-vitals` event reporting (with consent) to collect real-user LCP/INP/CLS field data.
