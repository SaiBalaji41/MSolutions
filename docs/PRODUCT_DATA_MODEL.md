# MSolutions — Product Data Model

Defined strictly in `src/data/productCatalog.ts` and validated via `validateProductRecord()` in `src/lib/catalog.ts`.

## `CatalogCategory`
- `id`, `slug`, `name`, `description`, `image`, `imageAlt`, `guidance[]`, `faqs[]`, `seoTitle`, `seoDescription`.
- **8 Active Categories:** `solar-panels`, `solar-inverters`, `solar-batteries`, `solar-charge-controllers`, `solar-mounting-structures`, `solar-cables-and-connectors`, `solar-accessories`, `complete-solar-systems`.

## `CatalogProduct`
- Core: `id`, `slug`, `name`, `categoryId`, `description`, `shortDescription`, `images[]`.
- Optional (never fabricated): `manufacturer`, `modelNumber`, `compatibility[]`, `warranty`.
- Structured: `specifications[]` (`key`, `label`, optional `value`, optional `filterable`), `features[]`, `applications[]`, `documents[]` (`ProductDocument` with optional `url`).
- Lifecycle/Discovery: `availabilityStatus` (`demo-only | enquiry-only | available | out-of-stock`), `featured`, `relatedProducts[]`, `isDemo`.
- SEO & Audit: `seoTitle`, `seoDescription`, `createdAt`, `updatedAt`.

## Database / CMS Readiness
Every entity uses flat string IDs and typed arrays with no UI JSX inside data modules—ready to move cleanly into PostgreSQL/Supabase or a headless CMS during Phase 7.
