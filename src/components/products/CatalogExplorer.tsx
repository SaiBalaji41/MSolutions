import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Scale, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  type CatalogCategory,
  type CatalogProduct,
} from '../../data/productCatalog';
import {
  filterAndSortProducts,
  getCategoryFacets,
  type SortOption,
} from '../../lib/catalog';
import { useProductComparison } from '../../hooks/useProductComparison';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';
import { ProductImage } from './ProductImage';
import { ComparisonDrawer } from './ComparisonDrawer';
import { ProductEnquiryModal } from './ProductEnquiryModal';
import { Input, Select } from '../ui/FormControls';

interface CatalogExplorerProps {
  lockedCategory?: CatalogCategory;
}

const PAGE_SIZE = 6;

export function CatalogExplorer({ lockedCategory }: CatalogExplorerProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialSort = (searchParams.get('sort') as SortOption | null) ?? 'featured';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    lockedCategory?.id ?? (searchParams.get('category') || 'all')
  );
  const [selectedManufacturer, setSelectedManufacturer] = useState('');
  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, string>>({});
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [enquiryProduct, setEnquiryProduct] = useState<CatalogProduct | null>(null);

  const comparison = useProductComparison();
  const recentlyViewed = useRecentlyViewed();

  const categoryNames = useMemo(
    () => Object.fromEntries(CATALOG_CATEGORIES.map((c) => [c.id, c.name])),
    []
  );

  const scopeCategoryId = lockedCategory?.id ?? selectedCategoryId;

  const productsInCategory = useMemo(
    () =>
      scopeCategoryId === 'all'
        ? CATALOG_PRODUCTS
        : CATALOG_PRODUCTS.filter((p) => p.categoryId === scopeCategoryId),
    [scopeCategoryId]
  );

  const facets = useMemo(() => getCategoryFacets(productsInCategory), [productsInCategory]);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(
        CATALOG_PRODUCTS,
        {
          categoryId: scopeCategoryId,
          query,
          manufacturer: selectedManufacturer || undefined,
          specs: selectedSpecs,
          sort: sortBy,
        },
        categoryNames
      ),
    [scopeCategoryId, query, selectedManufacturer, selectedSpecs, sortBy, categoryNames]
  );

  const visibleProducts = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const updateUrlParam = (key: string, val: string) => {
    if (lockedCategory) return;
    const next = new URLSearchParams(searchParams);
    if (val && val !== 'all' && val !== 'featured') next.set(key, val);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setQuery('');
    setSelectedManufacturer('');
    setSelectedSpecs({});
    setSortBy('featured');
    if (!lockedCategory) setSelectedCategoryId('all');
    if (!lockedCategory) setSearchParams({}, { replace: true });
  };

  const activeChips: Array<{ label: string; onRemove: () => void }> = [];
  if (query.trim()) {
    activeChips.push({
      label: `Search: "${query.trim()}"`,
      onRemove: () => {
        setQuery('');
        updateUrlParam('q', '');
      },
    });
  }
  if (!lockedCategory && selectedCategoryId !== 'all') {
    activeChips.push({
      label: categoryNames[selectedCategoryId] ?? 'Category',
      onRemove: () => {
        setSelectedCategoryId('all');
        setSelectedSpecs({});
        updateUrlParam('category', 'all');
      },
    });
  }
  if (selectedManufacturer) {
    activeChips.push({
      label: `Brand: ${selectedManufacturer}`,
      onRemove: () => setSelectedManufacturer(''),
    });
  }
  Object.entries(selectedSpecs).forEach(([k, v]) => {
    if (!v) return;
    const label = facets.specFacets.find((f) => f.key === k)?.label ?? k;
    activeChips.push({
      label: `${label}: ${v}`,
      onRemove: () =>
        setSelectedSpecs((prev) => {
          const next = { ...prev };
          delete next[k];
          return next;
        }),
    });
  });

  const recentProducts = useMemo(
    () =>
      recentlyViewed.slugs
        .map((s) => CATALOG_PRODUCTS.find((p) => p.slug === s))
        .filter((p): p is CatalogProduct => Boolean(p)),
    [recentlyViewed.slugs]
  );

  const filterSidebarContent = (
    <div className="space-y-6">
      {!lockedCategory && (
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-wider text-primary">
            Categories
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            <li>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryId('all');
                  setSelectedSpecs({});
                  updateUrlParam('category', 'all');
                }}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left transition-colors ${
                  selectedCategoryId === 'all'
                    ? 'bg-primary font-semibold text-accent'
                    : 'text-foreground hover:bg-muted'
                }`}
              >
                <span>All Categories</span>
                <span className="font-mono text-xs">{CATALOG_PRODUCTS.length}</span>
              </button>
            </li>
            {CATALOG_CATEGORIES.map((cat) => {
              const count = CATALOG_PRODUCTS.filter((p) => p.categoryId === cat.id).length;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      setSelectedSpecs({});
                      updateUrlParam('category', cat.id);
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left transition-colors ${
                      selectedCategoryId === cat.id
                        ? 'bg-primary font-semibold text-accent'
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <span className="truncate pr-2">{cat.name}</span>
                    <span className="font-mono text-xs">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {facets.manufacturers.length > 0 && (
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-wider text-primary">
            Manufacturer
          </p>
          <Select
            value={selectedManufacturer}
            onChange={(e) => setSelectedManufacturer(e.target.value)}
            className="mt-2"
            aria-label="Filter by manufacturer"
          >
            <option value="">All Manufacturers</option>
            {facets.manufacturers.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </div>
      )}

      {facets.specFacets.map((facet) => (
        <div key={facet.key}>
          <p className="font-display text-xs font-bold uppercase tracking-wider text-primary">
            {facet.label}
          </p>
          <div className="mt-2 space-y-1.5">
            {facet.options.map((option) => {
              const active = selectedSpecs[facet.key] === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() =>
                    setSelectedSpecs((prev) => ({
                      ...prev,
                      [facet.key]: active ? '' : option,
                    }))
                  }
                  className={`flex w-full items-center gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-secondary bg-forest-50 font-semibold text-primary'
                      : 'border-border bg-surface text-foreground hover:border-secondary/50'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border ${
                      active ? 'border-secondary bg-secondary text-white' : 'border-border'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                  </span>
                  <span className="truncate">{option}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {activeChips.length > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full rounded-md border border-border py-2 text-xs font-semibold text-primary hover:border-destructive hover:text-destructive"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="min-w-0 max-w-full">
      {/* Notice Banner */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
        <span className="min-w-0 break-words">
          <strong>Demonstration Catalogue:</strong> Enquiry-based platform only (no checkout or
          payments). Specs, brands, and PDFs await verified manufacturer uploads.
        </span>
        {comparison.notice && (
          <span role="status" className="font-semibold text-primary">
            {comparison.notice}
          </span>
        )}
      </div>

      {/* Category Pill Links (wrapped cleanly on mobile — zero horizontal overflow!) */}
      {!lockedCategory && (
        <div className="mb-6 flex flex-wrap gap-2" aria-label="Category landing pages">
          {CATALOG_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/products/${cat.slug}`}
              className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-secondary hover:bg-forest-50"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}

      {/* Search & Controls Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Search products by name, brand, or model"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              updateUrlParam('q', e.target.value);
            }}
            placeholder="Search solar panels, inverters, batteries, TOPCon..."
            className="pl-10 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                updateUrlParam('q', '');
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3.5 py-2.5 text-xs font-semibold text-primary lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-secondary" aria-hidden="true" />
            Filters
          </button>

          <Select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => {
              const val = e.target.value as SortOption;
              setSortBy(val);
              updateUrlParam('sort', val);
            }}
            className="min-w-0 flex-1 sm:w-44 sm:flex-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="name-asc">Sort: Name (A–Z)</option>
            <option value="name-desc">Sort: Name (Z–A)</option>
            <option value="category">Sort: Category</option>
          </Select>
        </div>
      </div>

      {/* Main Grid: Desktop Sidebar + Results */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-xl border border-border bg-surface p-5 shadow-sm">
            {filterSidebarContent}
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Showing <strong className="text-primary">{visibleProducts.length}</strong> of{' '}
              <strong className="text-primary">{filtered.length}</strong> demonstration records
            </p>
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-3 py-1 text-xs font-medium text-primary hover:bg-forest-100"
                  >
                    {chip.label}
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-secondary underline hover:text-primary"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-primary/25 bg-surface p-12 text-center">
              <p className="type-h4 text-primary">No matching products found</p>
              <p className="type-body-sm mt-2 text-muted-foreground">
                Try adjusting your search or removing one or more active filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 rounded-md bg-primary px-5 py-2.5 text-xs font-semibold text-accent"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {visibleProducts.map((product) => {
                  const inCompare = comparison.isSelected(product.id);
                  return (
                    <article
                      key={product.id}
                      className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <Link
                        to={`/products/${product.slug}`}
                        className="relative block aspect-[4/3] overflow-hidden bg-muted"
                      >
                        <ProductImage
                          src={product.images[0]?.src}
                          alt={product.images[0]?.alt || product.name}
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-forest-950/90 px-2.5 py-1 font-mono text-[10px] font-medium text-accent">
                          {product.featured ? 'FEATURED • DEMO' : 'DEMO'}
                        </span>
                      </Link>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="type-caption font-semibold text-secondary">
                            {categoryNames[product.categoryId]}
                          </p>
                          <h3 className="type-h4 mt-1 text-primary">
                            <Link to={`/products/${product.slug}`} className="hover:text-secondary">
                              {product.name}
                            </Link>
                          </h3>
                          <p className="type-caption mt-2 line-clamp-2 text-muted-foreground">
                            {product.shortDescription}
                          </p>

                          <div className="mt-3 space-y-1 rounded-md bg-muted p-2.5 font-mono text-[11px] text-foreground">
                            {product.specifications.slice(0, 2).map((spec) => (
                              <div key={spec.key} className="flex justify-between gap-2">
                                <span className="text-muted-foreground">{spec.label}:</span>
                                <span className="truncate text-right font-medium">
                                  {spec.value || 'TBD'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 space-y-2">
                          <div className="flex gap-2">
                            <Link
                              to={`/products/${product.slug}`}
                              className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-accent hover:bg-forest-800"
                            >
                              View Details
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setEnquiryProduct(product)}
                              className="rounded-md border border-border px-3 py-2 text-xs font-semibold text-primary hover:border-secondary"
                            >
                              Enquire Now
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => comparison.toggleProduct(product)}
                            className={`flex w-full items-center justify-center gap-1.5 rounded-md border py-1.5 text-[11px] font-semibold transition-colors ${
                              inCompare
                                ? 'border-secondary bg-forest-50 text-primary'
                                : 'border-border text-muted-foreground hover:border-secondary hover:text-primary'
                            }`}
                          >
                            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                            {inCompare ? 'Added to Compare' : 'Compare'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {hasMore && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="rounded-md border border-primary/25 bg-surface px-6 py-3 text-sm font-semibold text-primary hover:border-secondary hover:bg-forest-50"
                  >
                    Load More Products ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}

          {/* Recently Viewed */}
          {recentProducts.length > 0 && (
            <div className="mt-12 border-t border-border pt-8">
              <h2 className="type-h4 text-primary">Recently Viewed</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                {recentProducts.map((item) => (
                  <Link
                    key={item.id}
                    to={`/products/${item.slug}`}
                    className="flex items-center gap-3 rounded-lg border border-border bg-surface p-2.5 text-xs hover:border-secondary"
                  >
                    <div className="h-11 w-14 shrink-0 overflow-hidden rounded-sm bg-muted">
                      <ProductImage src={item.images[0]?.src} alt={item.name} />
                    </div>
                    <span className="line-clamp-2 font-semibold text-primary">{item.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 z-modal bg-forest-950/70 backdrop-blur-sm lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-80 max-w-[85vw] overflow-y-auto bg-surface p-5 shadow-lg"
            >
              <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
                <h2 className="type-h4 text-primary">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-md p-1.5 text-primary hover:bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterSidebarContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ComparisonDrawer
        items={comparison.selected}
        open={compareOpen}
        onOpen={() => setCompareOpen(true)}
        onClose={() => setCompareOpen(false)}
        onRemove={comparison.removeProduct}
        onClear={comparison.clearComparison}
        onEnquire={(p) => setEnquiryProduct(p)}
      />

      <ProductEnquiryModal product={enquiryProduct} onClose={() => setEnquiryProduct(null)} />
    </div>
  );
}
