import { describe, expect, it } from 'vitest';
import { calculateSolarEstimate, formatINR } from '../solarCalc';
import { validateEnquiryForm } from '../validation';
import { getProductBySlug } from '../../data/products';
import { getSolutionBySlug } from '../../data/solutions';
import { getProjectBySlug } from '../../data/projects';

describe('calculateSolarEstimate', () => {
  it('computes sensible residential on-grid sizing and positive savings', () => {
    const out = calculateSolarEstimate({
      monthlyBill: 6000,
      tariff: 8,
      availableAreaSqFt: 800,
      zoneId: 'south-coastal',
      systemType: 'on-grid',
    });

    expect(out.recommendedKw).toBeGreaterThanOrEqual(4);
    expect(out.isAreaLimited).toBe(false);
    expect(out.estimatedMonthlySavings).toBeGreaterThan(0);
    expect(out.projections).toHaveLength(6);
    expect(out.estimatedPaybackYears).toBeGreaterThan(1);
    expect(out.estimatedPaybackYears).toBeLessThan(15);
  });

  it('caps recommended kW when roof area is constrained', () => {
    const out = calculateSolarEstimate({
      monthlyBill: 25000,
      tariff: 8,
      availableAreaSqFt: 190,
      zoneId: 'west-central',
      systemType: 'hybrid',
    });

    expect(out.isAreaLimited).toBe(true);
    expect(out.maxKwByArea).toBeCloseTo(2, 1);
    expect(out.recommendedKw).toBeLessThanOrEqual(2);
  });

  it('formats INR currency values cleanly', () => {
    expect(formatINR(58000)).toContain('58,000');
  });
});

describe('validateEnquiryForm', () => {
  it('rejects empty required fields and invalid email', () => {
    const errors = validateEnquiryForm({
      name: 'A',
      phone: '123',
      email: 'not-an-email',
      city: '',
      enquiryType: 'quotation',
      segment: 'residential',
      message: '',
    });

    expect(errors.name).toBeDefined();
    expect(errors.phone).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.city).toBeDefined();
  });

  it('rejects unchecked consent and accepts valid enquiry submissions', () => {
    const missingConsent = validateEnquiryForm({
      name: 'Priya Nair',
      phone: '+91 98765 43210',
      email: 'priya@example.com',
      city: 'Visakhapatnam',
      enquiryType: 'quotation',
      segment: 'residential',
      consent: false,
      message: 'Looking for rooftop solar options.',
    });
    expect(missingConsent.consent).toBeDefined();

    const valid = validateEnquiryForm({
      name: 'Priya Nair',
      phone: '+91 98765 43210',
      email: 'priya@example.com',
      city: 'Visakhapatnam',
      enquiryType: 'quotation',
      segment: 'residential',
      consent: true,
      message: 'Looking for rooftop solar options.',
    });
    expect(Object.keys(valid)).toHaveLength(0);
  });
});

describe('slug resolution and invalid slug handling', () => {
  it('resolves canonical and alias solution slugs safely', () => {
    expect(getSolutionBySlug('residential-solar')?.slug).toBe('residential');
    expect(getSolutionBySlug('hybrid')?.slug).toBe('hybrid');
    expect(getSolutionBySlug('does-not-exist')).toBeUndefined();
  });

  it('resolves product and project slugs safely', () => {
    expect(getProductBySlug('solar-panel-module-demo')?.category).toBe('Solar Panels');
    expect(getProductBySlug('apex-topcon-bifacial')?.slug).toBe('solar-panel-module-demo');
    expect(getProductBySlug('invalid-slug')).toBeUndefined();
    expect(getProjectBySlug('residential-rooftop-sample')?.isDemo).toBe(true);
    expect(getProjectBySlug('missing-project')).toBeUndefined();
  });
});
