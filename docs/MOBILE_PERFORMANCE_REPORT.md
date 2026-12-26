# Mobile Performance Report — Phase 13

**Date:** 2026-12-26  
**Status:** `IMPLEMENTED BUT UNVERIFIED` (mobile optimizations implemented & build/test verified; real mobile device & throttled Lighthouse mobile scores `BLOCKED` without physical device / Lighthouse CLI)

## 1. Mobile-First Safeguards Implemented

| Mechanism | File | Behavior on Mobile / Low-Power / Reduced Motion |
| --- | --- | --- |
| **3D Scene Bypass** | `src/components/SolarScene3D.tsx` (`shouldUseLightweight3D`) | Viewports `max-width: 639px` and `prefers-reduced-motion: reduce` skip WebGL entirely and render a static WebP image (`/images/utility-solar-farm.webp`, `170,190 B`, `width={1280} height={720}`, `fetchPriority="high"`, `decoding="async"`). |
| **No Wasted 3D GPU Work** | `src/components/SolarScene3D.tsx` | Even on desktop/tablet when WebGL runs, `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` caps DPR, `document.hidden` skips frames on background tabs, `webglcontextlost` degrades cleanly to static WebP, and unmount disposes all geometries, materials, textures, listeners, and renderer. |
| **WebP Bandwidth Savings** | `public/images/*.webp` | Total raster payload dropped from `2,976,010 B` (2.84 MB) to `582,770 B` (0.56 MB) — **80.4% less data** over mobile networks. |
| **Route-Level Code Splitting** | `src/App.tsx` | Every non-`HomePage` route is `React.lazy` loaded (39 chunks total); visitors opening `/` do not download `/products` (`CatalogExplorer` `52.60 kB`), `/solar-calculator` (`16.56 kB`), `/request-quote` (`13.73 kB`), or any `/admin/*` chunks. |
| **Reduced-Motion Support** | `src/App.tsx` + `src/components/SolarScene3D.tsx` | Wrapped root in `<MotionConfig reducedMotion="user">` and respected OS reduced-motion preference in 3D fallback. |
| **Async Image Decoding** | `src/components/products/ProductImage.tsx`, `src/components/SolarScene3D.tsx` | `decoding="async"` prevents off-thread image decode stalls from blocking scrolling or taps. |
| **Lazy Below-the-Fold Images** | `src/pages/HomePage.tsx`, `src/components/products/ProductImage.tsx` | Product cards and homepage intro photo use `loading="lazy"`. |
| **Compact Controls** | `src/pages/HomePage.tsx` | Desktop sunlight slider toolbar hidden on narrow screens (`hidden sm:block`) to keep hero compact and uncluttered on mobile. |

## 2. Prior Mobile Visual Verification (Phase 10 Context)

From Phase 10 headless Chromium screenshots (re-test recommended post-WebP on live device):
- `docs/screenshots/products-mobile-390x844.png`
- `docs/screenshots/quote-mobile-360x800.png`
- Note: Windows desktop Chromium enforces a ~500px minimum viewport width and crops PNGs below 500px.

## 3. Unverified / Pending Mobile Metrics

| Check | Status | Reason |
| --- | --- | --- |
| Lighthouse Mobile (Moto G Power, slow 4G throttle) | `BLOCKED` | `lighthouse` CLI not installed |
| Real-device Safari iOS / Android Chrome FPS & memory | `BLOCKED` | No physical device lab / Safari available on Windows host |
| 60 FPS scrolling / animation claim | `NOT CLAIMED` | Never measured on real mobile hardware |
| Fresh mobile WebP screenshot post-Phase 13 | `IMPLEMENTED BUT UNVERIFIED` | WebP HTTP 200 & `responsiveAudit.test.ts` verified; real device test pending |

## 4. Recommendations Before High-Traffic Mobile Launch

- Generate responsive `srcSet` widths (`480w`, `768w`, `1280w`) so small phones do not download `1280px`-wide WebP images.
- Test on a mid-tier Android device over throttled 4G once deployed to Vercel preview.
