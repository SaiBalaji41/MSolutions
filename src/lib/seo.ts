import { siteConfig } from '../config/site';
import { toAbsoluteUrl } from './utils';

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export interface PageMetaConfig {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImage: string;
}

/**
 * Formats page title using the centralized MSolutions title template.
 */
export function formatPageTitle(pageTitle?: string): string {
  if (!pageTitle) return siteConfig.defaultTitle;
  if (pageTitle.includes(siteConfig.name)) return pageTitle;
  return siteConfig.titleTemplate.replace('%s', pageTitle);
}

/**
 * Builds canonical & Open Graph metadata from configurable site URL.
 */
export function buildPageMeta(input: {
  title?: string;
  description?: string;
  path: string;
  image?: string;
}): PageMetaConfig {
  return {
    title: formatPageTitle(input.title),
    description: input.description || siteConfig.description,
    canonicalUrl: toAbsoluteUrl(input.path),
    ogImage: input.image?.startsWith('http')
      ? input.image
      : toAbsoluteUrl(input.image || '/images/residential-villa.jpg'),
  };
}

/**
 * Minimal factual Organization JSON-LD without fabricated addresses, ratings, or founding claims.
 */
export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': `${toAbsoluteUrl('/')}#organization`,
    name: siteConfig.name,
    url: toAbsoluteUrl('/'),
    logo: toAbsoluteUrl(siteConfig.logo.svgPath),
    description: siteConfig.tagline,
  };
}

/**
 * Builds BreadcrumbList structured data from relative routes.
 */
export function buildBreadcrumbSchema(items: BreadcrumbEntry[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}
