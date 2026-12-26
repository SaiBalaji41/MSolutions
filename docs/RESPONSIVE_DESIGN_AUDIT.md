# MSolutions — Responsive Design Audit

## Issues Discovered & Resolved
1. **3D array edge-on angle on Desktop & Tablet** → Fixed tilt & camera position in `SolarScene3D.tsx`.
2. **Hero CTAs appearing faded mid-GSAP stagger** → Removed initial `opacity: 0` on above-the-fold hero items in `HomePage.tsx`.
3. **`/products` horizontal category pill scroll bar on mobile** → Converted to `flex-wrap` with `min-w-0 max-w-full`.
4. **Long grid child / flex text overflow risk on 360px** → Added `min-w-0` on `CatalogExplorer` results column, `main`, `RequestQuotePage` step columns, and `break-words` in `Footer`.
5. **iOS Safari font scaling & dynamic viewport height** → Added `-webkit-text-size-adjust: 100%` in `src/index.css` and `max-h-[90svh]` in `ComparisonDrawer.tsx`.
6. **Section-level bleed protection** → Added `overflow-x-clip` to `<Section />` primitive.
