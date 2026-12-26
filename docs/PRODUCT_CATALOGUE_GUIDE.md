# MSolutions — Product Catalogue Guide

- **Main Listing (`/products`):** Search bar, horizontal category pills, desktop sticky sidebar + mobile filter drawer, active removable filter chips, Clear All, sorting dropdown, Load More pagination (`PAGE_SIZE = 6`), Recently Viewed strip (`localStorage`), floating Compare bar, and Enquiry modal.
- **Reusable Category Landing Pages (`/products/:categorySlug`):** Dispatched via `ProductRouteResolver.tsx` into `CategoryLandingPage.tsx` with locked category filtering, selection guidance, category FAQs, and related categories.
- **Product Detail Pages (`/products/:productSlug`):** Image gallery with graceful missing-image fallback (`ProductImage`), non-empty specification rows only, verified PDF document availability check (`isDocumentAvailable`), related products, and pre-filled `ProductEnquiryModal`.
- **Legacy Compatibility:** Aliases inside `PRODUCT_SLUG_ALIASES` map previous slugs cleanly to active demonstration records.
- **How to Add a Verified Product:** Append a validated `CatalogProduct` entry in `src/data/productCatalog.ts` (omit `isDemo` / update `availabilityStatus`), supply real image rights and verified PDF URLs under `public/docs/`, and add its URL to `public/sitemap.xml`.
