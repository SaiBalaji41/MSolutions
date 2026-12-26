# MSolutions — Accessibility Audit (WCAG 2.2 AA Target)

## Verified Checks (`src/lib/__tests__/responsiveAudit.test.ts` + Code Audit)
- Every `<img>` tag across `src/**/*.tsx` includes an `alt` attribute (verified by automated Vitest scan).
- Every local image & brand SVG referenced across data files exists on disk.
- Skip-to-main-content link active inside `Layout.tsx`.
- Semantic HTML landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`, `ol/li` steps, `dl/dt/dd` specs).
- Visible `:focus-visible` emerald outline ring across interactive controls.
- Accessible form controls (`htmlFor`/`id`, `aria-invalid`, `role="alert"`, `role="status"`).
- `Escape` key closes Compare drawer, Product Enquiry modal, and Image Zoom lightbox.
- `prefers-reduced-motion` honored in CSS, Framer Motion (`MotionConfig`), GSAP, `ScrollProgressBar`, and `SolarScene3D`.
- `--color-muted-foreground` tuned to `#55635A` for >5.5:1 contrast on `#FFFFFF` / `#F8FAF6`.

## Manual Verification Pending
- Live screen-reader testing (NVDA / VoiceOver).
- Automated axe-core / Lighthouse accessibility score run via interactive DevTools.
