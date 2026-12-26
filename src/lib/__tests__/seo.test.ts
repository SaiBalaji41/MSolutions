import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildPageMeta,
  formatPageTitle,
} from '../seo';

describe('SEO helper builders', () => {
  it('formats titles with template without double-appending brand name', () => {
    expect(formatPageTitle('About Us')).toBe('About Us | MSolutions Solar Energy');
    expect(formatPageTitle('MSolutions Home')).toBe('MSolutions Home');
  });

  it('builds valid canonical URLs and OG images', () => {
    const meta = buildPageMeta({
      title: 'Solar Panels',
      description: 'Explore solar panels.',
      path: '/products/solar-panels',
    });
    expect(meta.canonicalUrl).toMatch(/^https?:\/\/.+\/products\/solar-panels$/);
    expect(meta.ogImage).toMatch(/^https?:\/\/.+\/images\/residential-villa\.jpg$/);
  });

  it('generates factual Organization JSON-LD with no fabricated address or ratings', () => {
    const org = buildOrganizationSchema();
    expect(org['@type']).toBe('Organization');
    expect(org).not.toHaveProperty('address');
    expect(org).not.toHaveProperty('aggregateRating');
  });

  it('generates valid BreadcrumbList positions starting at 1', () => {
    const bc = buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Products', path: '/products' },
    ]);
    const items = bc.itemListElement as Array<{ position: number; name: string }>;
    expect(items[0].position).toBe(1);
    expect(items[1].position).toBe(2);
  });
});

describe('sitemap.xml and robots.txt integrity', () => {
  it('excludes admin, design-system, draft legal, and legacy duplicate routes with no duplicates', () => {
    const xml = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);
    expect(urls.length).toBeGreaterThanOrEqual(25);
    expect(new Set(urls).size).toBe(urls.length);

    for (const forbidden of ['/admin', '/design-system', '/privacy-policy', '/terms-and-conditions', '/calculator<']) {
      expect(xml).not.toContain(forbidden);
    }
    expect(xml).toContain('/solar-calculator</loc>');
    expect(xml).toContain('/request-quote</loc>');
  });

  it('blocks /admin, /design-system, and /api while declaring sitemap URL', () => {
    const robots = readFileSync(resolve(process.cwd(), 'public/robots.txt'), 'utf8');
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /design-system');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain('Sitemap: https://msolutions.energy/sitemap.xml');
  });
});
