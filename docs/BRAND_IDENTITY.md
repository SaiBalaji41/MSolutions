# MSolutions — Brand Identity (Provisional)

> **Approval Status:** Provisional brand identity & logo system created for Phase 2 review. Replace or approve all provisional marks, tagline, and placeholders prior to public launch.

## 1. Brand Positioning
- **Company:** MSolutions
- **Industry:** Solar energy, solar panels, and renewable energy solutions
- **Personality:** Innovative, professional, trustworthy, sustainable, technology-driven, customer-focused, premium
- **Provisional Tagline:** *"Smarter Energy. Sustainable Living."* (alternative options for client review: *"Powering a Brighter Tomorrow"*, *"Energy for a Better Future"*)
- **Originality Note:** Developed independently with no visual or verbal copying from Solectron Energy or any competitor.

## 2. Provisional Logo System
Located in `public/brand/` and wrapped in the reusable React `<Logo />` component (`src/components/brand/Logo.tsx`):

| Asset / Variant | File | Intended Surface |
| :--- | :--- | :--- |
| Icon-only mark | `public/brand/msolutions-icon.svg` | Favicon, app icon, compact mobile header |
| Horizontal (light bg) | `public/brand/msolutions-logo.svg` | White / warm-white headers, PDFs, light decks |
| Horizontal (dark bg) | `public/brand/msolutions-logo-light.svg` | Deep forest green / charcoal headers & footers |
| React `<Logo />` | `src/components/brand/Logo.tsx` | `variant`: `horizontal \| icon \| wordmark`; `tone`: `light-bg \| dark-bg`; `size`: `sm \| md \| lg` |

### Construction Concept
Simple geometric **solar-prism "M"** representing angled rooftop arrays, grounded by an emerald base rail (structural stability) and crowned by a warm-white zenith sun node. Clean stroke weight guarantees readability at 30px and crisp vector scaling at billboard resolution.

## 3. Colour Palette
| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Primary | `--color-primary` | `#103D2D` | Deep forest green — headers, hero canvas, footer, primary dark surfaces |
| Secondary | `--color-secondary` | `#1E754D` | Emerald — supporting accents, active links, hover borders |
| Accent | `--color-accent` | `#C8F169` | Solar lime — primary CTAs, strategic emphasis (never full-page background) |
| Background | `--color-background` | `#F8FAF6` | Warm white — clean editorial canvas |
| Foreground | `--color-foreground` | `#17221D` | Charcoal — primary readable text |
| Muted Foreground | `--color-muted-foreground` | `#55635A` | Accessible supporting copy (>5.5:1 contrast on white/warm-white; darkened slightly from `#68756C` for stricter WCAG AA legibility) |
| Border | `--color-border` | `#E4EAE4` | Soft structural dividers and card outlines |
| Surface Muted | `--color-surface-muted` | `#E9EEE9` | Secondary card bands and subtle section alternation |

## 4. Pending Client Approvals
1. Official MSolutions logo (approve provisional geometric mark or provide final client vector files).
2. Final tagline selection.
3. Official contact details, social links, legal registration (CIN/GST), and brand description copy in `src/config/site.ts` / `src/data/siteConfig.ts`.
