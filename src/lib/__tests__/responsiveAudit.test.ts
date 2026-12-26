import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATALOG_PRODUCTS } from '../../data/productCatalog';
import { SOLUTIONS } from '../../data/solutions';
import { PROJECTS } from '../../data/projects';
import { ARTICLES } from '../../data/articles';

function walkTsx(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walkTsx(full));
    else if (full.endsWith('.tsx')) out.push(full);
  }
  return out;
}

describe('responsive, asset, and accessibility static audits', () => {
  it('ensures every local /images/* and /brand/* asset referenced in data exists on disk', () => {
    const pub = resolve(process.cwd(), 'public');
    const paths = new Set<string>();
    for (const p of CATALOG_PRODUCTS) {
      for (const img of p.images) paths.add(img.src);
    }
    for (const s of SOLUTIONS) paths.add(s.image);
    for (const pr of PROJECTS) {
      paths.add(pr.image);
      for (const g of pr.gallery) paths.add(g);
    }
    for (const a of ARTICLES) paths.add(a.image);
    paths.add('/brand/msolutions-icon.svg');
    paths.add('/brand/msolutions-logo.svg');
    paths.add('/brand/msolutions-logo-light.svg');

    for (const assetPath of paths) {
      expect(existsSync(join(pub, assetPath.replace(/^\//, '')))).toBe(true);
    }
  });

  it('ensures every <img> tag across src/**/*.tsx includes an alt attribute', () => {
    const files = walkTsx(resolve(process.cwd(), 'src'));
    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      const imgTags = content.match(/<img[\s\S]*?>/g) ?? [];
      for (const tag of imgTags) {
        expect(tag, `Missing alt in ${file}: ${tag.slice(0, 80)}`).toMatch(/\balt=/);
      }
    }
  });

  it('ensures index.css sets reduced-motion, overflow-x clip, and iOS text-size-adjust', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toContain('overflow-x: clip');
    expect(css).toContain('-webkit-text-size-adjust: 100%');
    expect(css).toContain('prefers-reduced-motion: reduce');
  });

  it('ensures index.html includes viewport meta tag for responsive scaling', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain('name="viewport"');
    expect(html).toContain('width=device-width, initial-scale=1.0');
  });
});
