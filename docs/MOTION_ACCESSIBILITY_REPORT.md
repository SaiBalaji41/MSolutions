# MSolutions — Motion Accessibility Report

- **Global Respect:** Root `<MotionConfig reducedMotion="user">` wraps the entire router tree.
- **CSS Fallback:** `@media (prefers-reduced-motion: reduce)` collapses transition/animation durations globally and disables smooth scrolling.
- **GSAP Guard:** `HomePage.tsx` skips GSAP hero stagger and `ScrollTrigger` reveals entirely when `prefers-reduced-motion: reduce` matches.
- **Scroll Progress Bar:** `ScrollProgressBar` returns `null` under reduced motion.
- **3D Scene:** `shouldUseLightweight3D()` switches `SolarScene3D` directly to the crisp static architectural image with descriptive `alt` text on reduced motion or small mobile screens (`<640px`).
- **Keyboard & Focus:** Gallery Zoom lightbox, Compare drawer, Filter drawer, and Enquiry modal support `Escape` dismissal, semantic `role="dialog"`, `aria-modal="true"`, and visible focus rings.
