# MSolutions — Accessibility Test Results

- **Automated Static Checks (`responsiveAudit.test.ts` — 4/4 passed):**
  - 100% of `<img>` tags in `src/**/*.tsx` have `alt` attributes.
  - All referenced local `/images/*` and `/brand/*` files exist.
  - `viewport` meta tag configured in `index.html`.
  - `prefers-reduced-motion: reduce`, `overflow-x: clip`, and `-webkit-text-size-adjust: 100%` active.
- **Implemented Patterns Verified by Code Review:** Skip-to-content link, semantic landmarks, `:focus-visible` outlines, `Escape` dismissal on dialogs/lightboxes, `role="alert"` / `role="status"` form states, >5.5:1 muted text contrast (`#55635A`).
- **Pending Manual Checks:** Live NVDA/VoiceOver screen-reader pass and automated axe-core / Lighthouse interactive audit.
