import { describe, expect, it } from 'vitest';
import {
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  getCatalogProductBySlug,
  getCategoryBySlug,
} from '../../data/productCatalog';
import {
  buildComparisonRows,
  filterAndSortProducts,
  getCategoryFacets,
  isDocumentAvailable,
  validateProductRecord,
} from '../catalog';

const categoryNames = Object.fromEntries(CATALOG_CATEGORIES.map((c) => [c.id, c.name]));

describe('catalog filtering, search, sorting, and facets', () => {
  it('filters by category accurately', () => {
    const panels = filterAndSortProducts(CATALOG_PRODUCTS, { categoryId: 'cat-panels' }, categoryNames);
    expect(panels.length).toBeGreaterThanOrEqual(2);
    expect(panels.every((p) => p.categoryId === 'cat-panels')).toBe(true);
  });

  it('searches across names and specification values', () => {
    const hits = filterAndSortProducts(CATALOG_PRODUCTS, { query: 'TOPCon' }, categoryNames);
    expect(hits.some((p) => p.slug === 'bifacial-solar-panel-demo')).toBe(true);
  });

  it('combines multiple filters together', () => {
    const hits = filterAndSortProducts(
      CATALOG_PRODUCTS,
      {
        categoryId: 'cat-inverters',
        specs: { inverterType: 'Hybrid Bi-Directional (Demo)' },
      },
      categoryNames
    );
    expect(hits).toHaveLength(1);
    expect(hits[0].slug).toBe('hybrid-solar-inverter-demo');
  });

  it('sorts products deterministically', () => {
    const asc = filterAndSortProducts(CATALOG_PRODUCTS, { sort: 'name-asc' }, categoryNames);
    const desc = filterAndSortProducts(CATALOG_PRODUCTS, { sort: 'name-desc' }, categoryNames);
    expect(asc[0].name.localeCompare(desc[0].name)).toBeLessThan(0);
  });

  it('only emits non-empty filter facets present in the scoped products', () => {
    const panels = CATALOG_PRODUCTS.filter((p) => p.categoryId === 'cat-panels');
    const facets = getCategoryFacets(panels);
    expect(facets.specFacets.some((f) => f.key === 'technology')).toBe(true);
    expect(facets.specFacets.some((f) => f.key === 'inverterType')).toBe(false);
  });
});

describe('comparison matrix, documents, and slug resolution', () => {
  it('never treats missing values as equal in comparison rows', () => {
    const panels = CATALOG_PRODUCTS.filter((p) => p.categoryId === 'cat-panels');
    const rows = buildComparisonRows(panels);
    const opTemp = rows.find((r) => r.key === 'operatingTemp');
    expect(opTemp).toBeDefined();
    expect(opTemp?.hasDifference).toBe(true);
  });

  it('marks documents unavailable when no verified URL exists', () => {
    expect(
      isDocumentAvailable({ id: 'd1', type: 'Datasheet', title: 'Pending', format: 'PDF' })
    ).toBe(false);
    expect(
      isDocumentAvailable({
        id: 'd2',
        type: 'Datasheet',
        title: 'Verified',
        format: 'PDF',
        url: '/docs/sample.pdf',
      })
    ).toBe(true);
  });

  it('validates required product fields', () => {
    expect(validateProductRecord({}).length).toBeGreaterThan(0);
    expect(validateProductRecord(CATALOG_PRODUCTS[0])).toHaveLength(0);
  });

  it('resolves category slugs, product slugs, aliases, and invalid slugs safely', () => {
    expect(getCategoryBySlug('solar-panels')?.id).toBe('cat-panels');
    expect(getCategoryBySlug('solar-inverters')?.id).toBe('cat-inverters');
    expect(getCatalogProductBySlug('apex-topcon-bifacial')?.slug).toBe('bifacial-solar-panel-demo');
    expect(getCatalogProductBySlug('missing-slug')).toBeUndefined();
  });
});
