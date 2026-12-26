# MSolutions — Animation System Guide

- **Libraries Used (zero new packages installed):** `framer-motion` (`^11.15.0`), `gsap` (`^3.15.1`), `three` (`^0.170.0`).
- **Central Presets (`src/lib/motion.ts`):** Shared easing `[0.22, 1, 0.36, 1]`, transition duration `0.45s` (`0.38s` fades, `0.55s` image reveal), `staggerContainer` (`0.07s` stagger).
- **Reusable Primitives (`src/components/animations/MotionPrimitives.tsx`):**
  - `ScrollProgressBar` — top `3px` GPU-composited reading bar.
  - `RevealSection` — scroll-triggered entrance (`viewport={{ once: true, amount: 0.12 }}`).
  - `StaggerGrid` / `StaggerItem` — sequential card entrance.
  - `ImageReveal` — gentle opacity + scale reveal.
- **Page-by-Page Behavior:**
  - `/`: GSAP hero stagger + scroll reveals, lazy 3D array with sunlight slider, Framer Motion product preview stagger, FAQ accordion transitions.
  - `/products`, `/products/:slug`: Filter drawer slide-over, compare bar & modal transitions, gallery crossfade + zoom lightbox.
  - `/request-quote`, `/solar-calculator`: Crisp instant control updates without sluggish transitions.
  - Global: Subtle reading progress bar, active nav dropdowns & mobile drawer.
