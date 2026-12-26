# MSolutions — Homepage Section Inventory (`/`)

| # | Section | Component / Source | Content Status | Primary Destination |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Navigation | `Navbar.tsx` | Complete (sticky, dropdowns, mobile drawer, `<Logo />`) | Existing routes |
| 2 | Cinematic Hero + 3D Array | `HomePage.tsx` + `SolarScene3D.tsx` | Complete (procedural 3D + mobile/reduced-motion static fallback) | `/solutions`, `/contact?type=quotation` |
| 3 | Company Introduction | `HomePage.tsx` | Provisional copy clearly labelled | `/about` |
| 4 | Solar Products Preview (5 Categories) | `HomePage.tsx` (`PRODUCT_PREVIEW_CATEGORIES`) | Clearly labelled DEMO (Panels, Inverters, Batteries, Accessories, Complete Systems) | `/products`, `/solutions` |
| 5 | Solar Solutions (7 Cards) | `HomePage.tsx` (`SOLUTIONS`) | Proposed content (Residential, Commercial, Industrial, Rooftop, On-Grid, Off-Grid, Hybrid) | `/solutions/:slug` |
| 6 | Why Solar / Benefits (5 Cards) | `HomePage.tsx` (`SOLAR_BENEFITS`, `FeatureCard`) | Factual general benefits (no guaranteed savings) | Informational |
| 7 | Sample Projects Preview | `HomePage.tsx` (`ProjectCard`, `PROJECTS`) | Clearly labelled `DEMO SAMPLE` — location & capacity marked pending | `/projects` |
| 8 | Solar Savings Calculator Preview | `HomePage.tsx` form | Honest handoff prefilling `/calculator?location=&bill=` | `/calculator` |
| 9 | Testimonials | `HomePage.tsx` (`TestimonialCard`) | Tasteful placeholder (no fake names/reviews/ratings) | Awaiting client approval |
| 10 | FAQ Accordion | `FaqAccordion.tsx` (`FAQ_ITEMS`) | 5 factual general solar Q&As | Accessible accordion |
| 11 | Final Conversion CTA | `HomePage.tsx` | Complete (*"Ready to Explore Solar Energy?"*) | `/contact?type=quotation`, `/contact` |
| 12 | Footer | `Footer.tsx` | Complete (non-fabricated placeholders, dynamic copyright year) | Existing routes |
