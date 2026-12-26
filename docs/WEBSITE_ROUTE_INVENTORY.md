# MSolutions — Website Route Inventory

| Route | Page Component | Indexing | Status |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` | Indexed | Complete |
| `/about` | `AboutPage` | Indexed | Complete (placeholders for history/team) |
| `/products` | `ProductsPage` | Indexed | Complete (search, filter, sort, empty state) |
| `/products/:slug` | `ProductDetailPage` | Indexed | Complete (gallery, related, invalid-slug fallback) |
| `/solutions` | `SolutionsPage` | Indexed | Complete (all 7 solution types) |
| `/solutions/:slug` | `SolutionDetailPage` | Indexed | Complete (supports both short & `-solar` slugs + FAQs) |
| `/projects` | `ProjectsPage` | Indexed | Complete (demo portfolio + category filter) |
| `/projects/:slug` | `ProjectDetailPage` | Indexed | Complete (gallery, challenge/solution/implementation, demo notice) |
| `/calculator` | `CalculatorPage` | Indexed | Complete (transparent editable assumptions + query prefill) |
| `/resources` | `ResourcesPage` | Indexed | Complete (search, filter, brochures placeholder, FAQs) |
| `/resources/:slug` | `ArticleDetailPage` | Indexed | Complete (ToC, share copy, related guides) |
| `/contact` | `ContactPage` | Indexed | Complete (frontend prototype form + placeholder info) |
| `/privacy-policy` | `PrivacyPolicyPage` | `noindex` (Draft) | Draft pending legal review |
| `/terms-and-conditions` | `TermsPage` | `noindex` (Draft) | Draft pending legal review |
| `/design-system` | `DesignSystemPage` | `noindex` | Internal review only (excluded from nav & sitemap) |
| `*` | `NotFoundPage` | — | Custom 404 page |
