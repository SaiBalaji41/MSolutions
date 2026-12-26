# MSolutions — Animation Performance Report

## Measured Bundle Comparison (Vite Production Build)

| Asset | Before Phase 9 | After Phase 9 | Delta |
| :--- | :--- | :--- | :--- |
| Main App Bundle (`index-*.js`) | `562.15 kB` (gzip `168.56 kB`) | **`366.37 kB`** (gzip **`124.07 kB`**) | **-195.78 kB (-34.8%)** |
| Vite `>500 kB` Advisory | Present | **Eliminated** | — |
| `SolarScene3D` Lazy Chunk | `6.98 kB` (gzip `3.15 kB`) | `7.54 kB` (gzip `3.33 kB`) | +0.56 kB (drag + context-loss + visibility pause) |
| `three` Shared Chunk | `475.02 kB` (gzip `119.46 kB`) | `475.02 kB` (gzip `119.46 kB`) | Lazy (only loaded when 3D scene mounts) |
| `motion` Shared Chunk | `122.85 kB` (gzip `40.75 kB`) | `129.96 kB` (gzip `43.41 kB`) | +7.11 kB (`useScroll`/`useSpring`) |
| CSS Bundle | `41.93 kB` (gzip `8.14 kB`) | `43.10 kB` (gzip `8.30 kB`) | +1.17 kB |

## Runtime Considerations
- GPU-only `transform` & `opacity` animations prevent layout thrashing and CLS.
- Background-tab pause (`document.hidden`) prevents wasted GPU draw calls in `SolarScene3D`.
- Actual FPS (e.g., 60 FPS) was **not measured** in Chrome because DevTools remote debugging (`DevToolsActivePort`) is unavailable on this host.
- Remaining recommended optimization: compress JPG imagery (`~940 KB–1.05 MB` each) to WebP/AVIF.
