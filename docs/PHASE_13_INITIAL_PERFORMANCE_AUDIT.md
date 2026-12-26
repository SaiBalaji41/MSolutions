# Phase 13 — Initial Performance Audit (Baseline)

**Date:** 2026-12-26  
**Project:** MSolutions Solar Energy Website (`c:\Users\LENOVO\Desktop\msolutions`)  
**Stack:** React 18.3.1, Vite 6.4.6, TypeScript 5.6.2 (`strict: true`), Tailwind CSS 3.4.17, React Router DOM 6.30.6, Three.js 0.170.0, Framer Motion 11.15.0, GSAP 3.15.1, Lucide React 0.469.0

> Honesty Note: `lighthouse`, `cwebp`, and `magick` are not installed on this Windows host, and no production deployment, database, or CrUX field telemetry exists. All baseline figures below come directly from file inspection, `vite build` output, and local preview checks.

## 1. Baseline Asset Inventory (Before Phase 13)

| Asset Path | Type | Size (Bytes) | Size (KB/MB) | Notes |
| --- | --- | ---: | ---: | --- |
| `public/images/commercial-industrial.jpg` | JPEG | 1,056,968 | 1,032.20 kB | Uncompressed large raster served directly to cards & heroes |
| `public/images/residential-villa.jpg` | JPEG | 976,761 | 953.87 kB | Uncompressed large raster served directly + OG image |
| `public/images/utility-solar-farm.jpg` | JPEG | 942,281 | 920.20 kB | Uncompressed large raster served directly + 3D fallback |
| **Total Raster Images** | **3 JPEGs** | **2,976,010** | **2.84 MB** | Largest single bandwidth bottleneck |
| `public/brand/msolutions-icon.svg` | SVG | 542 | 0.53 kB | Inline/lightweight vector |
| `public/brand/msolutions-logo.svg` | SVG | 910 | 0.89 kB | Inline/lightweight vector |
| `public/brand/msolutions-logo-light.svg` | SVG | 1,084 | 1.06 kB | Inline/lightweight vector |

## 2. Baseline Bundle Sizes (Pre-Phase 13, Phase 12 Build)

From the Phase 12 production build (`✓ built in 7.01s`, 39 JS chunks, 0 `>500 kB` warnings):

| Chunk | Raw Size | Gzip Size | Load Strategy |
| --- | ---: | ---: | --- |
| `dist/assets/index-CHgDuUM4.js` | 366.47 kB | 124.10 kB | Initial entry (eager `HomePage` + React + Router + GSAP) |
| `dist/assets/three-BmNOaG78.js` | 475.02 kB | 119.46 kB | Lazy (only loaded when `SolarScene3D` mounts) |
| `dist/assets/motion-Zhg62xtX.js` | 129.96 kB | 43.41 kB | Split vendor chunk (`framer-motion`) |
| `dist/assets/SolarScene3D-BsNSEan_.js` | 7.54 kB | 3.33 kB | Lazy component chunk |
| `dist/assets/index-CtXTLsER.css` | 43.52 kB | 8.41 kB | Single compiled Tailwind stylesheet |

## 3. Baseline Findings & Opportunities

| Area | Finding | Severity | Action Planned in Phase 13 |
| --- | --- | --- | --- |
| **Images** | 2.84 MB of `.jpg` raster imagery loaded directly in UI cards, hero fallback, and galleries without WebP/AVIF. | HIGH | Convert to optimized WebP (`max width 1280px`, `quality=82`, `method=6`); retain `.jpg` only for `og:image`/`twitter:image`. |
| **Image Decoding & Priority** | `SolarScene3D` fallback `<img>` lacked `width`, `height`, `fetchPriority="high"`, and `decoding="async"`. `ProductImage` lacked `decoding="async"`. | MEDIUM | Add explicit dimensions, `fetchPriority="high"` on hero fallback, and `decoding="async"`. |
| **Font Delivery** | External Google Fonts stylesheet had `preconnect` + `display=swap`, but no stylesheet `<link rel="preload" as="style">` hint. | LOW | Add preload hint in `index.html`. Document self-hosted WOFF2 as recommended future step. |
| **Caching / CDN** | `vercel.json` had `Cache-Control: no-store` on `/admin/*` and `/api/admin/*`, but no immutable/long-lived cache headers for `/assets/*`, `/images/*`, or `/brand/*`. | HIGH | Add explicit `Cache-Control` policies for hashed Vite assets, images, and brand SVGs. |
| **3D / Animation** | `three` and `SolarScene3D` already lazy-loaded behind `React.lazy`, bypassed on `<640px` mobile and `prefers-reduced-motion: reduce`, with `document.hidden` frame skip and full GPU disposal. | GOOD | Preserve; verify no regressions. |
| **Route Code Splitting** | All non-`HomePage` public and admin routes already split via `React.lazy` in `src/App.tsx`. | GOOD | Preserve; verify chunk output. |
| **Backend / API / DB** | `prisma/schema.prisma` defines composite indexes across key queries, but no live PostgreSQL instance exists on this host to benchmark latency. | BLOCKED | Audit static schema/code and mark live query timing as `IMPLEMENTED BUT UNVERIFIED` / `BLOCKED`. |
| **Lighthouse / CrUX** | `lighthouse` CLI is not installed; no deployed production URL exists for CrUX field telemetry. | BLOCKED | Record transparently; do not fabricate scores. |

## 4. Phase 13 Baseline Gate Status

- **Baseline Status:** `WORKING AND VERIFIED` (for static asset inventory, build output, and code audit)
- **Live Lighthouse / CrUX Baseline:** `BLOCKED` (CLI unavailable; no production URL)
