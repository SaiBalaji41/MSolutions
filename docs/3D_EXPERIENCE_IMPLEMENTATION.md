# MSolutions — 3D Experience Implementation (`SolarScene3D.tsx`)

- **Asset Source:** 100% procedural geometry + canvas-generated monocrystalline cell/busbar texture (zero external `.glb`/`.gltf` downloads, zero unlicensed 3D assets).
- **Chunk Size:** Lazy-split into `SolarScene3D-DJisxdxi.js` (`7.54 kB`, gzip `3.33 kB`) + shared `three-BmNOaG78.js` (`475.02 kB`, gzip `119.46 kB`).
- **Interactive Controls:** Sunlight angle slider (6 AM–6 PM shifting directional light warmth, orb arc & tracker tilt), pointer parallax, and **pointer drag-to-orbit** with vertical clamp.
- **Resilience & Efficiency:**
  - `React.lazy` + `Suspense` static image placeholder prevents hero LCP blocking.
  - Automatically falls back to `/images/utility-solar-farm.jpg` when WebGL is unavailable, `webglcontextlost` fires, viewport is `< 640px`, or `prefers-reduced-motion: reduce` is enabled.
  - Skips rendering frames when `document.hidden` is true.
  - Full GPU disposal of geometries, materials, textures, listeners, and `ResizeObserver` on unmount.
