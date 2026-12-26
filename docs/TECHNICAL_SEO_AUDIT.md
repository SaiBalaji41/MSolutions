# MSolutions — Technical SEO Audit

## Findings & Fixes Applied in Phase 8

| Severity | Finding | Resolution |
| :--- | :--- | :--- |
| **High** | Both `/calculator` and `/solar-calculator` were indexable in `sitemap.xml` with near-duplicate titles. | Fixed: removed `/calculator` from `sitemap.xml`, set `noIndex={true}` and canonical path `/solar-calculator` on `CalculatorPage.tsx`. |
| **High** | `NotFoundPage.tsx` lacked `noindex, nofollow`, risking soft-404 indexing. | Fixed: added `noIndex={true}` to `NotFoundPage.tsx`. |
| **Medium** | `public/robots.txt` did not explicitly disallow `/admin`, `/design-system`, or `/api/`. | Fixed: updated `robots.txt` (CSS/JS/images remain fully crawlable; real server auth still protects `/api/admin/*`). |
| **Medium** | `ArticleDetailPage.tsx` emitted `BreadcrumbList` only without factual `Article` JSON-LD. | Fixed: added factual `Article` schema (headline, description, image, publisher — no fabricated author/dates). |
| **Medium** | Main Vite JS bundle (`index-8Ch8xJn9.js`, `562.15 kB`) exceeds Vite's 500 kB advisory; photography uses JPG (~940 KB–1.05 MB each). | Documented for future route-level `React.lazy` splitting + WebP/AVIF compression pass. |
| **Low** | Demo product SKUs & placeholder text remain in `src/data/*`. | Excluded demo SKU detail URLs from `sitemap.xml`; awaiting verified manufacturer SKUs. |
| **External** | SPA client-side rendering updates per-route meta tags after JS executes. | Consider Next.js App Router / prerendering when scaling SEO catalogue pages. |
