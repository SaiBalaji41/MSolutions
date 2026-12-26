# MSolutions — Performance Test Results

- **Measured Bundle Output (`vite build`, 7.01s):**
  - `index-CHgDuUM4.js`: **`366.47 kB`** (gzip `124.10 kB`) — reduced **-34.8%** from `562.15 kB` in Phase 8 via route-level `React.lazy` splitting.
  - `SolarScene3D-BsNSEan_.js`: **`7.54 kB`** (gzip `3.33 kB`), lazy-loaded + skipped on `<640px` mobile & reduced motion + paused on `document.hidden`.
  - `three-BmNOaG78.js`: `475.02 kB` (gzip `119.46 kB`) — lazy only.
  - `motion-Zhg62xtX.js`: `129.96 kB` (gzip `43.41 kB`).
  - `index-CtXTLsER.css`: `43.52 kB` (gzip `8.41 kB`).
  - Zero `>500 kB` chunk warnings.
- **Known Optimization Opportunity:** Convert JPG photography in `public/images/` (`~940 KB–1.05 MB` each) to compressed WebP/AVIF prior to final launch.
- **Core Web Vitals (LCP / INP / CLS):** Not measured via Lighthouse/CrUX yet (requires live deployment or interactive Chrome DevTools).
