import type { CatalogProduct, ProductDocument } from '../data/productCatalog';

export type SortOption = 'featured' | 'name-asc' | 'name-desc' | 'category';

export interface ProductFilterState {
  categoryId?: string;
  query?: string;
  manufacturer?: string;
  specs?: Record<string, string>;
  sort?: SortOption;
}

export interface SpecFacet {
  key: string;
  label: string;
  options: string[];
}

export interface ComparisonRow {
  key: string;
  label: string;
  values: Array<string | undefined>;
  hasDifference: boolean;
}

/** Validates required fields for incoming CMS/DB product records. */
export function validateProductRecord(record: Partial<CatalogProduct>): string[] {
  const issues: string[] = [];
  if (!record.id?.trim()) issues.push('Missing product id.');
  if (!record.slug?.trim()) issues.push('Missing product slug.');
  if (!record.name?.trim()) issues.push('Missing product name.');
  if (!record.categoryId?.trim()) issues.push('Missing categoryId.');
  if (!record.description?.trim()) issues.push('Missing description.');
  return issues;
}

/** Only returns true when a genuine verified document URL exists. */
export function isDocumentAvailable(doc: ProductDocument): boolean {
  return Boolean(doc.url && /^(https?:\/\/|\/)/.test(doc.url.trim()));
}

/** Computes only meaningful filter facets that actually have values in the given products. */
export function getCategoryFacets(products: CatalogProduct[]): {
  manufacturers: string[];
  specFacets: SpecFacet[];
} {
  const mfgSet = new Set<string>();
  const specMap = new Map<string, { label: string; values: Set<string> }>();

  for (const product of products) {
    if (product.manufacturer?.trim()) mfgSet.add(product.manufacturer.trim());
    for (const spec of product.specifications) {
      if (!spec.filterable || !spec.value?.trim()) continue;
      if (!specMap.has(spec.key)) {
        specMap.set(spec.key, { label: spec.label, values: new Set() });
      }
      specMap.get(spec.key)!.values.add(spec.value.trim());
    }
  }

  return {
    manufacturers: Array.from(mfgSet).sort((a, b) => a.localeCompare(b)),
    specFacets: Array.from(specMap.entries())
      .map(([key, info]) => ({
        key,
        label: info.label,
        options: Array.from(info.values).sort((a, b) => a.localeCompare(b)),
      }))
      .filter((f) => f.options.length > 0),
  };
}

/** Filters products across search query, category, manufacturer, and dynamic spec facets. */
export function filterAndSortProducts(
  products: CatalogProduct[],
  filters: ProductFilterState,
  categoryNames: Record<string, string> = {}
): CatalogProduct[] {
  const q = (filters.query ?? '').trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.categoryId && filters.categoryId !== 'all' && product.categoryId !== filters.categoryId) {
      return false;
    }

    if (filters.manufacturer && product.manufacturer !== filters.manufacturer) {
      return false;
    }

    if (filters.specs) {
      for (const [specKey, specValue] of Object.entries(filters.specs)) {
        if (!specValue) continue;
        const match = product.specifications.some(
          (s) => s.key === specKey && s.value === specValue
        );
        if (!match) return false;
      }
    }

    if (q) {
      const catName = categoryNames[product.categoryId] ?? '';
      const haystack = [
        product.name,
        product.manufacturer ?? '',
        product.modelNumber ?? '',
        product.shortDescription,
        catName,
        ...product.specifications.map((s) => s.value ?? ''),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const sort = filters.sort ?? 'featured';
  if (sort === 'name-asc') return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'name-desc') return [...filtered].sort((a, b) => b.name.localeCompare(a.name));
  if (sort === 'category') {
    return [...filtered].sort((a, b) =>
      (categoryNames[a.categoryId] ?? a.categoryId).localeCompare(
        categoryNames[b.categoryId] ?? b.categoryId
      )
    );
  }
  return [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
}

/**
 * Category-aware side-by-side comparison rows.
 * Never treats missing values as equal — if any value is missing alongside a defined value (or all differ), marks appropriately.
 */
export function buildComparisonRows(products: CatalogProduct[]): ComparisonRow[] {
  if (products.length === 0) return [];

  const keysOrder: Array<{ key: string; label: string }> = [
    { key: '__manufacturer', label: 'Manufacturer' },
    { key: '__model', label: 'Model Number' },
  ];

  const seenSpecKeys = new Set<string>();
  for (const product of products) {
    for (const spec of product.specifications) {
      if (!seenSpecKeys.has(spec.key)) {
        seenSpecKeys.add(spec.key);
        keysOrder.push({ key: spec.key, label: spec.label });
      }
    }
  }
  keysOrder.push({ key: '__warranty', label: 'Warranty' });

  return keysOrder
    .map(({ key, label }) => {
      const values = products.map((p) => {
        if (key === '__manufacturer') return p.manufacturer?.trim() || undefined;
        if (key === '__model') return p.modelNumber?.trim() || undefined;
        if (key === '__warranty') return p.warranty?.trim() || undefined;
        return p.specifications.find((s) => s.key === key)?.value?.trim() || undefined;
      });

      const hasAnyValue = values.some(Boolean);
      if (!hasAnyValue) return null;

      // Never treat missing values as equal to each other or to real values
      const presentValues = values.filter((v): v is string => Boolean(v));
      const hasMissing = presentValues.length !== values.length;
      const distinctPresent = new Set(presentValues.map((v) => v.toLowerCase())).size;
      const hasDifference = hasMissing || distinctPresent > 1;

      return { key, label, values, hasDifference };
    })
    .filter((row): row is ComparisonRow => row !== null);
}
