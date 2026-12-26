# MSolutions — Product Comparison Guide

Implemented via `src/hooks/useProductComparison.ts`, `src/lib/catalog.ts` (`buildComparisonRows`), and `src/components/products/ComparisonDrawer.tsx`.

- **Selection Limit:** Up to **3 products** (`MAX_COMPARE_ITEMS = 3`). Attempting to add a 4th displays a clear status notice.
- **Category Awareness:** Blocks mixing different categories (e.g., Solar Panel vs. Solar Inverter) so comparisons remain technically meaningful.
- **Missing Value Integrity:** `buildComparisonRows()` strictly treats missing values (`undefined`) separately—never equating missing fields to one another or to defined values. Rows containing any missing value alongside another value (or differing values) receive a visible **Diff** highlight.
- **Responsive Layout:** Desktop renders a structured horizontal comparison table; mobile renders stacked product specification cards with individual remove and **Enquire** buttons.
- **Controls:** Persistent bottom compare bar (hidden when empty), remove individual item, **Clear All**, `Escape` key dismissal.
