# MSolutions — Design System Specification

## 1. Semantic Colour Tokens
Defined once as CSS custom properties in `src/index.css` and mapped inside `tailwind.config.js`:

- `primary` (`#103D2D`) / `primary-foreground` (`#F8FAF6`)
- `secondary` (`#1E754D`) / `secondary-foreground` (`#F8FAF6`)
- `accent` (`#C8F169`) / `accent-foreground` (`#103D2D`)
- `background` (`#F8FAF6`) / `foreground` (`#17221D`)
- `surface` (`#FFFFFF`) / `surface-muted` (`#E9EEE9`)
- `muted` (`#EEF2ED`) / `muted-foreground` (`#55635A`)
- `border` (`#E4EAE4`)
- `success` (`#166534`) / `warning` (`#92400E`) / `destructive` (`#B91C1C`)
- `focus-ring` (`#1E754D`)

> **Contrast Note:** `--color-muted-foreground` was tuned from `#68756C` to `#55635A` to ensure comfortable WCAG 2.2 AA (>5.5:1) contrast on both `#FFFFFF` and `#F8FAF6`.

## 2. Fluid Typography System
Loaded via Google Fonts (`Space Grotesk` headings, `Inter` body, `JetBrains Mono` technical metrics) with responsive CSS utility classes in `src/index.css`:

| Class | Font | Size | Line Height | Weight |
| :--- | :--- | :--- | :--- | :--- |
| `.type-display-xl` | Space Grotesk | `clamp(2.5rem, 5vw, 4.25rem)` | `1.04` | 700 |
| `.type-display-lg` | Space Grotesk | `clamp(2rem, 3.8vw, 3.25rem)` | `1.08` | 700 |
| `.type-h1` | Space Grotesk | `clamp(1.875rem, 3.2vw, 2.75rem)` | `1.12` | 700 |
| `.type-h2` | Space Grotesk | `clamp(1.5rem, 2.4vw, 2.15rem)` | `1.18` | 700 |
| `.type-h3` | Space Grotesk | `clamp(1.25rem, 1.8vw, 1.5rem)` | `1.25` | 600 |
| `.type-h4` | Space Grotesk | `1.125rem` | `1.3` | 600 |
| `.type-body-lg` | Inter | `clamp(1rem, 1.2vw, 1.125rem)` | `1.65` | 400 |
| `.type-body` | Inter | `0.9375rem` | `1.6` | 400 |
| `.type-body-sm` | Inter | `0.875rem` | `1.55` | 400 |
| `.type-caption` | Inter | `0.75rem` | `1.45` | 400 |
| `.type-eyebrow` | JetBrains Mono | `0.75rem` uppercase | `1.2` | 600 |
| `.type-nav` | Inter | `0.875rem` | `1.2` | 500 |

## 3. Layout, Spacing, Radius, Shadow & Z-Index
- **Containers:** `max-w-content` (`48rem`), `max-w-main` (`80rem`), `max-w-wide` (`90rem`) via `<Container />`.
- **Section Rhythm:** `<Section spacing="sm|md|lg" tone="background|surface|muted|dark" />`.
- **Border Radius:** `xs` (6px), `sm` (8px), `md` (12px), `lg` (16px), `xl` (24px), `2xl` (32px).
- **Shadows:** `xs`, `sm`, `md`, `lg`, `editorial`, `soft-card`, `lime-glow`.
- **Z-Index Scale:** `dropdown` (40), `sticky` (50), `overlay` (60), `modal` (70), `toast` (80).
- **Breakpoints (mobile-first):** `360px / 390px / 430px` base → `sm` (640px) → `md` (768px) → `lg` (1024px) → `xl` (1280px) → `2xl` (1536px).

## 4. Animation Conventions (`src/lib/motion.ts`)
- Framer Motion presets: `fadeIn`, `fadeUp`, `fadeDown`, `slideInLeft`, `scaleIn`, `staggerContainer`, `subtleHover`, `buttonTap`.
- Shared cubic-bezier easing: `[0.22, 1, 0.36, 1]`.
- Reduced motion respected globally via `<MotionConfig reducedMotion="user">` and `@media (prefers-reduced-motion: reduce)`.

## 5. Accessibility (WCAG 2.2 AA Target)
- Native semantic elements (`button`, `a`, `label`, `nav`, `main`, `section`, `footer`, `blockquote`).
- Visible `:focus-visible` emerald outline ring across all interactive elements.
- Skip-to-main-content link in `Layout.tsx`.
- Accessible form associations (`htmlFor`, `aria-invalid`, `role="alert"`, `role="status"`).
- Internal showcase `/design-system` carries `<meta name="robots" content="noindex, nofollow">` and is excluded from public navigation and `sitemap.xml`.
