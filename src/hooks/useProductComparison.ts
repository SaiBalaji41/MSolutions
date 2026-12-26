import { useState } from 'react';
import type { CatalogProduct } from '../data/productCatalog';

export const MAX_COMPARE_ITEMS = 3;

export function useProductComparison() {
  const [selected, setSelected] = useState<CatalogProduct[]>([]);
  const [notice, setNotice] = useState<string>('');

  const toggleProduct = (product: CatalogProduct) => {
    setNotice('');
    setSelected((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        setNotice(`You can compare up to ${MAX_COMPARE_ITEMS} products at a time.`);
        return prev;
      }
      if (prev.length > 0 && prev[0].categoryId !== product.categoryId) {
        setNotice('Compare products from the same category for meaningful specifications.');
        return prev;
      }
      return [...prev, product];
    });
  };

  const removeProduct = (id: string) => {
    setNotice('');
    setSelected((prev) => prev.filter((p) => p.id !== id));
  };

  const clearComparison = () => {
    setNotice('');
    setSelected([]);
  };

  const isSelected = (id: string) => selected.some((p) => p.id === id);

  return {
    selected,
    notice,
    setNotice,
    toggleProduct,
    removeProduct,
    clearComparison,
    isSelected,
  };
}
