# MSolutions — Animation & 3D Implementation

## 1. Procedural 3D Solar Experience (`src/components/SolarScene3D.tsx`)
- **Engine:** Three.js (`0.170.0`), dynamically imported via `React.lazy` + `Suspense` so the initial hero text, CTAs, and page layout never wait on WebGL initialization.
- **Bundle chunk:** `SolarScene3D-DiwlPgv5.js` (`6.98 kB`, gzip `3.15 kB`); shared `three-BmNOaG78.js` (`475.02 kB`, gzip `119.46 kB`).
- **Geometry & Materials:** 3-panel single-axis tracking array with procedural canvas-generated monocrystalline cell/busbar texture, physical clearcoat glass reflections, anodized frames, mounting rails, central torque tube, ground stanchions, glowing sun orb arc, and pointer-driven parallax.
- **Lighting:** Forest-atmosphere `HemisphereLight` + dynamic `DirectionalLight` sun color/intensity controlled by the 6 AM–6 PM sunlight slider.
- **Memory Management:** Disposes all geometries, materials, textures, `ResizeObserver`, `requestAnimationFrame`, and event listeners on unmount.

## 2. Mobile & Accessibility Fallback Rules
`SolarScene3D` renders a static optimized `<img src="/images/utility-solar-farm.jpg" />` labelled **"Static Optimized View"** when any of the following holds:
1. WebGL / `WebGLRenderingContext` is unavailable.
2. Viewport width is `< 640px` (`max-width: 639px`) to save battery and GPU cost on mobile devices.
3. User OS/browser sets `prefers-reduced-motion: reduce`.

During `Suspense` loading, the same crisp static architectural photo renders immediately to avoid layout shift (CLS).

## 3. UI & Scroll Animations
- **GSAP + ScrollTrigger (`HomePage.tsx`):** Scoped via `gsap.context()` for hero stagger (`.p3-hero-item`) and below-the-fold reveals (`.p3-reveal`, `once: true`, `clearProps: 'transform,opacity'`). Automatically skipped when `prefers-reduced-motion: reduce` matches.
- **Framer Motion (`src/lib/motion.ts`):** `staggerContainer` + `fadeUp` on product preview cards; `AnimatePresence` on FAQ accordion and Navbar dropdowns/drawer; wrapped globally in `<MotionConfig reducedMotion="user">`.
- **Layout Shift Safeguard:** Explicit `width` / `height` attributes and fixed aspect container heights (`h-[280px] sm:h-[360px] lg:h-[400px]`, `h-44`, `h-36`, `h-[300px] sm:h-[380px]`) on hero and card media.
