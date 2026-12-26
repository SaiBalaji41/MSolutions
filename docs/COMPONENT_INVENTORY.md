# MSolutions — Component Inventory

| Component | Path | Variants / Props | Phase |
| :--- | :--- | :--- | :--- |
| `<Logo />` | `src/components/brand/Logo.tsx` | `variant`: `horizontal \| icon \| wordmark`, `tone`: `light-bg \| dark-bg`, `size`: `sm \| md \| lg` | Phase 2 |
| `<Container />` | `src/components/ui/LayoutPrimitives.tsx` | `size`: `content \| main \| wide` | Phase 2 |
| `<Section />` | `src/components/ui/LayoutPrimitives.tsx` | `tone`: `background \| surface \| muted \| dark`, `spacing`: `sm \| md \| lg` | Phase 2 |
| `<Button />` | `src/components/ui/Button.tsx` | `variant`: `primary \| secondary \| outline \| ghost \| text \| icon`, `size`: `sm \| md \| lg`, `loading`, `disabled`, `to` | Phase 2 |
| `<SurfaceCard />` | `src/components/ui/Cards.tsx` | `interactive`, `className` | Phase 2 |
| `<FeatureCard />` | `src/components/ui/Cards.tsx` | `icon`, `title`, `description`, `linkTo`, `linkLabel` | Phase 2 |
| `<ProductCard />` | `src/components/ui/Cards.tsx` | `image`, `name`, `manufacturer`, `description`, `specsPreview`, `to`, `enquiryTo`, `badge` | Phase 2 |
| `<ProjectCard />` | `src/components/ui/Cards.tsx` | `image`, `name`, `location`, `capacity`, `to`, `isDemo` | Phase 2 |
| `<TestimonialCard />` | `src/components/ui/Cards.tsx` | `quote`, `author`, `designation`, `isDemo` | Phase 2 |
| Form Controls | `src/components/ui/FormControls.tsx` | `FormLabel`, `HelperText`, `FormError`, `FormSuccess`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio` | Phase 2 |
| Motion Presets | `src/lib/motion.ts` | `fadeIn`, `fadeUp`, `fadeDown`, `slideInLeft`, `scaleIn`, `staggerContainer`, `subtleHover`, `buttonTap` | Phase 2 |
| `<Navbar />` | `src/components/Navbar.tsx` | Sticky header, Products/Solutions dropdowns, mobile drawer, `<Logo />`, Get a Quote CTA | Phase 1 / 2 |
| `<Footer />` | `src/components/Footer.tsx` | Centralized config links, `<Logo />`, contact placeholders, WhatsApp CTA, legal/social placeholders | Phase 1 / 2 |
| `<SeoHead />` | `src/components/SeoHead.tsx` | Dynamic title, meta, canonical, OG, JSON-LD, `noIndex` support | Phase 1 / 2 |
| `<DesignSystemPage />` | `src/pages/DesignSystemPage.tsx` | Internal review route `/design-system` (`noindex`, excluded from nav & sitemap) | Phase 2 |
| `<CalculatorWidget />` | `src/components/CalculatorWidget.tsx` | Interactive solar savings & sizing estimator | Phase 1 |
| `<EnquiryForm />` | `src/components/EnquiryForm.tsx` | Validated enquiry form wired to `/api/enquiry` | Phase 1 |
| `<SolarScene3D />` | `src/components/SolarScene3D.tsx` | Lazy-loaded Three.js solar array with static fallback | Phase 1 |
