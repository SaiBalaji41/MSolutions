import { describe, expect, it } from 'vitest';
import { calculateSolarEstimate, formatShortINR } from '../solarCalc';
import { buildComparisonRows, filterAndSortProducts } from '../catalog';
import { CATALOG_PRODUCTS } from '../../data/productCatalog';

describe('QA boundary & edge-case tests', () => {
  it('handles extreme low and non-finite calculator inputs gracefully', () => {
    const low = calculateSolarEstimate({
      monthlyBill: 100,
      tariff: 0,
      availableAreaSqFt: 50,
      zoneId: 'unknown-zone',
      systemType: 'on-grid',
    });
    expect(Number.isFinite(low.recommendedKw)).toBe(true);
    expect(low.recommendedKw).toBeGreaterThanOrEqual(1);
    expect(low.estimatedMonthlyGenerationKwh).toBeGreaterThan(0);

    const nanInput = calculateSolarEstimate({
      monthlyBill: Number.NaN,
      tariff: Number.NaN,
      availableAreaSqFt: Number.NaN,
      zoneId: 'south-coastal',
      systemType: 'off-grid',
    });
    expect(Number.isFinite(nanInput.indicativeTotalCost)).toBe(true);
  });

  it('formats short INR across k, L, and Cr thresholds', () => {
    expect(formatShortINR(45000)).toBe('₹45k');
    expect(formatShortINR(250000)).toBe('₹2.5 L');
    expect(formatShortINR(12500000)).toBe('₹1.25 Cr');
  });

  it('returns empty array for unmatched product search with special characters', () => {
    const hits = filterAndSortProducts(CATALOG_PRODUCTS, { query: '$$$***no-match***' });
    expect(hits).toHaveLength(0);
  });

  it('flags differences cleanly when comparing 3 products with uneven spec keys', () => {
    const three = CATALOG_PRODUCTS.slice(0, 3);
    const rows = buildComparisonRows(three);
    expect(rows.length).toBeGreaterThan(2);
    expect(rows.some((r) => r.hasDifference)).toBe(true);
  });
});
