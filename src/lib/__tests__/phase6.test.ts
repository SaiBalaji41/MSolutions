import { describe, expect, it } from 'vitest';
import { recommendSolarSystem } from '../solarRecommendations';
import { buildProductWhatsAppMessage, buildWhatsAppUrl, getVerifiedWhatsAppNumber } from '../whatsapp';
import { isAnalyticsConfigured } from '../analytics';

describe('recommendSolarSystem', () => {
  it('respects explicit off-grid preference', () => {
    const rec = recommendSolarSystem({ preference: 'off-grid', propertyType: 'residential' });
    expect(rec.recommendedType).toBe('off-grid');
  });

  it('upgrades preference to hybrid when frequent power outages are flagged', () => {
    const rec = recommendSolarSystem({
      preference: 'on-grid',
      propertyType: 'residential',
      hasFrequentOutages: true,
    });
    expect(rec.recommendedType).toBe('hybrid');
  });

  it('proposes on-grid starting evaluation for commercial unsure users', () => {
    const rec = recommendSolarSystem({ preference: 'not-sure', propertyType: 'commercial' });
    expect(rec.recommendedType).toBe('on-grid');
  });
});

describe('whatsapp placeholder protection', () => {
  it('does not generate a wa.me link for placeholder zero numbers', () => {
    expect(getVerifiedWhatsAppNumber()).toBeNull();
    expect(buildWhatsAppUrl('Hello')).toBeNull();
  });

  it('formats product WhatsApp message cleanly', () => {
    expect(buildProductWhatsAppMessage('Solar Module', 'MS-550')).toContain('MS-550');
  });
});

describe('analytics safety', () => {
  it('stays disabled when VITE_GA_MEASUREMENT_ID is unset', () => {
    expect(isAnalyticsConfigured()).toBe(false);
  });
});
