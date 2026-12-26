import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, FileText, Info, Maximize2, X } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { ProductImage } from '../components/products/ProductImage';
import { ProductEnquiryModal } from '../components/products/ProductEnquiryModal';
import {
  CATALOG_PRODUCTS,
  getCategoryById,
  type CatalogProduct,
} from '../data/productCatalog';
import { isDocumentAvailable } from '../lib/catalog';
import { siteConfig } from '../config/site';

const RECENT_STORAGE_KEY = 'msolutions_recently_viewed_products';

interface ProductDetailPageProps {
  product: CatalogProduct;
}

export function ProductDetailPage({ product }: ProductDetailPageProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    if (zoomOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomOpen]);

  const category = getCategoryById(product.categoryId);
  const gallery = product.images.length > 0 ? product.images : [];
  const currentImage = gallery[Math.min(activeImage, Math.max(0, gallery.length - 1))];

  // Persist recently viewed slug directly to localStorage (external system sync, no cascading React state)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      const list = Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === 'string')
        : [];
      const next = [product.slug, ...list.filter((s) => s !== product.slug)].slice(0, 4);
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore privacy/storage errors
    }
  }, [product.slug]);

  const specRows: Array<{ label: string; value: string }> = [];
  if (product.manufacturer) specRows.push({ label: 'Manufacturer', value: product.manufacturer });
  if (product.modelNumber) specRows.push({ label: 'Model Number', value: product.modelNumber });
  for (const s of product.specifications) {
    if (s.value?.trim()) specRows.push({ label: s.label, value: s.value });
  }
  if (product.warranty) specRows.push({ label: 'Warranty', value: product.warranty });

  const relatedProducts = CATALOG_PRODUCTS.filter(
    (p) =>
      p.id !== product.id &&
      (p.categoryId === product.categoryId || product.relatedProducts.includes(p.id))
  ).slice(0, 3);

  return (
    <>
      <SeoHead
        title={product.seoTitle}
        description={product.seoDescription}
        path={`/products/${product.slug}`}
        image={product.images[0]?.src}
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Products', item: `${siteConfig.siteUrl}/products` },
            ...(category
              ? [
                  {
                    '@type': 'ListItem',
                    position: 3,
                    name: category.name,
                    item: `${siteConfig.siteUrl}/products/${category.slug}`,
                  },
                ]
              : []),
            {
              '@type': 'ListItem',
              position: category ? 4 : 3,
              name: product.name,
              item: `${siteConfig.siteUrl}/products/${product.slug}`,
            },
          ],
        }}
      />

      <PageHero
        eyebrow={`${category?.name ?? 'Product'} • ${product.isDemo ? 'Demo Record' : 'Catalogue'}`}
        title={product.name}
        description={product.shortDescription}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Products', to: '/products' },
          ...(category ? [{ label: category.name, to: `/products/${category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <Section tone="background" spacing="md">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Image Gallery */}
            <div className="lg:col-span-5">
              <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface shadow-md">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentImage?.src || 'empty'}
                    initial={{ opacity: 0.3, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.3 }}
                    transition={{ duration: 0.24 }}
                    className="h-full w-full"
                  >
                    <ProductImage
                      src={currentImage?.src}
                      alt={currentImage?.alt || product.name}
                      lazy={false}
                    />
                  </motion.div>
                </AnimatePresence>
                {currentImage?.src && (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Enlarge product image"
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-forest-950/80 px-2.5 py-1.5 text-[11px] font-semibold text-warmwhite backdrop-blur-sm transition-colors hover:bg-primary"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Zoom
                  </button>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="mt-3 flex gap-3">
                  {gallery.map((img, idx) => (
                    <button
                      key={`${img.src}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`h-16 w-24 overflow-hidden rounded-md border-2 ${
                        activeImage === idx
                          ? 'border-secondary'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <ProductImage src={img.src} alt="" />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <p>
                  <strong>Demo record:</strong> Only verified specifications and genuine PDF
                  documents should be published before commercial quotation. No fabricated pricing,
                  ratings, or brand warranties are shown.
                </p>
              </div>
            </div>

            {/* Product Details */}
            <div className="lg:col-span-7">
              <h2 className="type-h2 text-primary">Overview</h2>
              <p className="type-body mt-3 text-muted-foreground">{product.description}</p>

              {/* Non-empty Specification Table Only */}
              {specRows.length > 0 && (
                <div className="mt-8 overflow-hidden rounded-xl border border-border bg-surface">
                  <div className="bg-primary px-6 py-3.5">
                    <h3 className="font-display text-sm font-semibold text-accent">
                      Technical Specifications
                    </h3>
                  </div>
                  <dl className="divide-y divide-border text-sm">
                    {specRows.map((row) => (
                      <div key={row.label} className="grid gap-1 px-6 py-3.5 sm:grid-cols-3">
                        <dt className="font-medium text-muted-foreground">{row.label}</dt>
                        <dd className="font-mono text-xs text-foreground sm:col-span-2">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {product.features.length > 0 && (
                  <div className="rounded-xl border border-border bg-surface p-5">
                    <h3 className="type-h4 text-primary">Key Notes &amp; Features</h3>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                      {product.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {product.applications.length > 0 && (
                  <div className="rounded-xl border border-border bg-surface p-5">
                    <h3 className="type-h4 text-primary">Applications</h3>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                      {product.applications.map((a) => (
                        <li key={a} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Technical Documentation */}
              <div className="mt-8 rounded-xl border border-border bg-surface p-6">
                <h3 className="type-h4 text-primary">Technical Documentation</h3>
                {product.documents.length === 0 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    No verified PDF documents are currently attached for this record.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {product.documents.map((doc) => {
                      const available = isDocumentAvailable(doc);
                      return (
                        <li
                          key={doc.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/60 px-4 py-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <FileText className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                            <div>
                              <p className="font-semibold text-foreground">{doc.title}</p>
                              <p className="text-[11px] text-muted-foreground">
                                {doc.type} • {doc.format}
                              </p>
                            </div>
                          </div>
                          {available && doc.url ? (
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-sm bg-primary px-3 py-1.5 font-semibold text-accent"
                            >
                              Download PDF
                            </a>
                          ) : (
                            <span className="rounded-sm bg-surface px-2.5 py-1 font-mono text-[10px] text-muted-foreground">
                              Unavailable (Pending)
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Conversion Actions */}
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-accent hover:bg-forest-800"
                >
                  Ask About This Product
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <Link
                  to={`/request-quote?${new URLSearchParams({
                    source: 'product-detail',
                    productId: product.id,
                    product: product.name,
                    ...(product.modelNumber ? { model: product.modelNumber } : {}),
                  }).toString()}`}
                  className="inline-flex items-center rounded-md border border-primary/20 bg-surface px-5 py-3.5 text-sm font-semibold text-primary hover:border-secondary"
                >
                  Request a Quote
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center rounded-md px-4 py-3.5 text-sm font-semibold text-secondary hover:text-primary"
                >
                  Contact MSolutions
                </Link>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mt-16 border-t border-border pt-12">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="type-h2 text-primary">Related Products</h2>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-primary"
                >
                  View All Products
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-3">
                {relatedProducts.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/products/${rel.slug}`}
                    className="group overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-muted">
                      <ProductImage
                        src={rel.images[0]?.src}
                        alt={rel.images[0]?.alt || rel.name}
                      />
                    </div>
                    <div className="p-5">
                      <p className="type-caption font-semibold text-secondary">
                        {getCategoryById(rel.categoryId)?.name}
                      </p>
                      <h3 className="type-h4 mt-1 text-primary group-hover:text-secondary">
                        {rel.name}
                      </h3>
                      <p className="type-caption mt-2 line-clamp-2 text-muted-foreground">
                        {rel.shortDescription}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>

      <ProductEnquiryModal product={enquiryOpen ? product : null} onClose={() => setEnquiryOpen(false)} />

      {/* Accessible Image Zoom Lightbox */}
      <AnimatePresence>
        {zoomOpen && currentImage?.src && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Enlarged product image preview"
            className="fixed inset-0 z-modal flex items-center justify-center bg-forest-950/90 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close enlarged image"
              className="fixed right-5 top-5 rounded-full border border-white/25 bg-forest-900 p-2 text-warmwhite hover:bg-secondary"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              src={currentImage.src}
              alt={currentImage.alt || product.name}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
