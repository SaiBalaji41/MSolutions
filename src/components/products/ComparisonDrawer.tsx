import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Scale, Trash2, X } from 'lucide-react';
import type { CatalogProduct } from '../../data/productCatalog';
import { buildComparisonRows } from '../../lib/catalog';
import { ProductImage } from './ProductImage';

interface ComparisonDrawerProps {
  items: CatalogProduct[];
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onEnquire: (product: CatalogProduct) => void;
}

export function ComparisonDrawer({
  items,
  open,
  onOpen,
  onClose,
  onRemove,
  onClear,
  onEnquire,
}: ComparisonDrawerProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const rows = buildComparisonRows(items);

  return (
    <>
      {/* Persistent Bottom Compare Bar */}
      <AnimatePresence>
        {items.length > 0 && !open && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-4 bottom-4 z-overlay mx-auto max-w-4xl rounded-2xl border border-accent/35 bg-forest-950/95 px-4 py-3 text-warmwhite shadow-lg backdrop-blur-xl sm:px-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Scale className="h-4 w-4 text-accent" aria-hidden="true" />
                <span className="text-xs font-semibold sm:text-sm">
                  Compare ({items.length}/3):
                </span>
                {items.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs"
                  >
                    <span className="max-w-[120px] truncate">{item.name}</span>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name} from comparison`}
                      className="text-forest-100/70 hover:text-accent"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClear}
                  className="rounded-md px-2.5 py-1.5 text-xs text-forest-100/80 hover:text-warmwhite"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={onOpen}
                  className="rounded-md bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground hover:bg-limeaccent-300"
                >
                  Compare Now
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comparison Modal */}
      <AnimatePresence>
        {open && items.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="compare-modal-title"
            className="fixed inset-0 z-modal flex items-center justify-center bg-forest-950/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.96, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 12, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90svh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-border bg-surface p-4 text-foreground shadow-lg sm:p-8"
            >
              <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
                <div>
                  <h2 id="compare-modal-title" className="type-h2 text-primary">
                    Side-by-Side Comparison
                  </h2>
                  <p className="type-caption mt-1 text-muted-foreground">
                    Missing specifications are marked clearly and never treated as equal values.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClear();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-xs font-semibold text-foreground hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close comparison dialog"
                    className="rounded-md border border-border p-2 text-primary hover:bg-muted"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Desktop Table */}
              <div className="mt-6 hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr>
                      <th className="w-48 border-b border-border pb-4 pr-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Specification
                      </th>
                      {items.map((item) => (
                        <th key={item.id} className="border-b border-border px-4 pb-4 align-top">
                          <div className="h-28 overflow-hidden rounded-md bg-muted">
                            <ProductImage src={item.images[0]?.src} alt={item.images[0]?.alt || item.name} />
                          </div>
                          <p className="mt-3 font-display text-base font-bold text-primary">
                            {item.name}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onEnquire(item);
                              }}
                              className="rounded-sm bg-primary px-3 py-1.5 text-xs font-semibold text-accent hover:bg-forest-800"
                            >
                              Enquire
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemove(item.id)}
                              className="text-xs text-muted-foreground underline hover:text-destructive"
                            >
                              Remove
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr
                        key={row.key}
                        className={row.hasDifference ? 'bg-forest-50/70' : ''}
                      >
                        <th className="border-b border-border py-3 pr-4 text-xs font-semibold text-primary">
                          {row.label}
                          {row.hasDifference && (
                            <span className="ml-2 rounded bg-accent/60 px-1.5 py-0.5 font-mono text-[9px] uppercase text-accent-foreground">
                              Diff
                            </span>
                          )}
                        </th>
                        {row.values.map((val, idx) => (
                          <td
                            key={`${row.key}-${items[idx]?.id}`}
                            className="border-b border-border px-4 py-3 font-mono text-xs text-foreground"
                          >
                            {val ?? <span className="italic text-muted-foreground">Not provided</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="mt-6 space-y-4 md:hidden">
                {items.map((item, idx) => (
                  <div key={item.id} className="rounded-xl border border-border bg-background p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-primary">{item.name}</h3>
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <dl className="mt-3 space-y-2 text-xs">
                      {rows.map((row) => (
                        <div key={row.key} className="flex justify-between gap-3 border-b border-border pb-1.5">
                          <dt className="font-medium text-muted-foreground">{row.label}</dt>
                          <dd className="text-right font-mono text-foreground">
                            {row.values[idx] ?? 'Not provided'}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEnquire(item);
                      }}
                      className="mt-4 w-full rounded-md bg-primary py-2.5 text-xs font-semibold text-accent"
                    >
                      Enquire About This Product
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
