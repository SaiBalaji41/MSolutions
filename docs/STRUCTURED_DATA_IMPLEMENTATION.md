# MSolutions — Structured Data Implementation

- **Baseline (`index.html`):** Factual `@type: "Organization"` (no fake address, ratings, or founding claims).
- **Homepage (`HomePage.tsx`):** `Organization` + `WebSite`.
- **Category, Product, Solution, Project, Calculator, Quote & Contact Pages:** `BreadcrumbList` generated dynamically with canonical site URL.
- **Articles (`ArticleDetailPage.tsx`):** `Article` (`headline`, `description`, `image`, `publisher`) + `BreadcrumbList`.
- **Intentionally Omitted (Until Verified Data Exists):**
  - `LocalBusiness` (omit until verified official address, phone, and hours are supplied).
  - `Product` `offers` / `aggregateRating` (omit until genuine prices, availability, and verified reviews exist).
