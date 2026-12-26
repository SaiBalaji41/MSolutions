# MSolutions — Product Filter Specification

Implemented in `src/lib/catalog.ts` (`filterAndSortProducts`, `getCategoryFacets`):

- **Search (`query`):** Case-insensitive match across `name`, `manufacturer`, `modelNumber`, `shortDescription`, category name, and all specification values.
- **Category Filter (`categoryId`):** Matches selected category or `'all'`. Changing category resets dynamic spec filters to avoid stale invalid selections.
- **Dynamic Facets (`getCategoryFacets`):** Only displays `manufacturer` dropdown or `specFacets` that actually contain non-empty values inside the currently scoped products (zero dead/empty filters).
- **Multi-Filter Conjunction:** All active filters (`categoryId` AND `manufacturer` AND every selected `spec` facet AND `query`) must match simultaneously.
- **Sorting (`sort`):** `featured` (default), `name-asc`, `name-desc`, `category`.
- **URL Persistence:** Main `/products` view syncs `?q=`, `?category=`, and `?sort=` via `useSearchParams`.
- **Active Chips & Reset:** Individual removable chips plus **Clear all** reset.
- **Mobile Filter Drawer:** Accessible slide-over drawer (`role="dialog"`, `aria-modal="true"`) on viewports `< lg`.
