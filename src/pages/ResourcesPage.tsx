import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { Input } from '../components/ui/FormControls';
import { FaqAccordion } from '../components/FaqAccordion';
import { DownloadableResources } from '../components/DownloadableResources';
import { ARTICLES, ARTICLE_CATEGORIES } from '../data/articles';
import { siteConfig } from '../config/site';

export function ResourcesPage() {
  const [category, setCategory] = useState<(typeof ARTICLE_CATEGORIES)[number]>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter((a) => {
      const catMatch = category === 'All' || a.category === category;
      const qMatch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [category, query]);

  return (
    <>
      <SeoHead
        title="Solar Resources, Guides & FAQs | MSolutions"
        description="Explore solar energy guides, buying checklists, maintenance articles, FAQs, and brochure download placeholders from MSolutions."
        path="/resources"
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Resources', item: `${siteConfig.siteUrl}/resources` },
          ],
        }}
      />

      <PageHero
        eyebrow="Resource Centre"
        title="Solar Guides, Articles, Brochures & FAQs."
        description="Educational content designed to help property owners understand solar technology, planning, and maintenance clearly."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Resources' }]}
      />

      <Section tone="background" spacing="md">
        <Container>
          {/* Search + Category Filters */}
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Search solar articles"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search solar guides..."
                className="pl-10 pr-9"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear article search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {ARTICLE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                    category === cat
                      ? 'bg-primary text-accent'
                      : 'border border-border bg-background text-foreground hover:border-secondary'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-10 rounded-xl border border-dashed border-primary/25 bg-surface p-12 text-center">
              <p className="type-h4 text-primary">No matching guides found</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="mt-4 rounded-md bg-primary px-5 py-2.5 text-xs font-semibold text-accent"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {filtered.map((article) => (
                <article
                  key={article.slug}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="relative h-52 overflow-hidden bg-primary">
                    <img
                      src={article.image}
                      alt={article.imageAlt}
                      width={800}
                      height={480}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-forest-950/90 px-3 py-1 font-mono text-[10px] font-semibold text-accent">
                      {article.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {article.readTime}
                        </span>
                      </div>
                      <h2 className="type-h3 mt-2.5 text-primary">
                        <Link to={`/resources/${article.slug}`} className="hover:text-secondary">
                          {article.title}
                        </Link>
                      </h2>
                      <p className="type-body-sm mt-2.5 text-muted-foreground">{article.excerpt}</p>
                    </div>
                    <Link
                      to={`/resources/${article.slug}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary"
                    >
                      Read Guide
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Downloadable Brochures Placeholder */}
          <div className="mt-16 rounded-2xl border border-dashed border-primary/25 bg-surface p-8">
            <h2 className="type-h3 text-primary">Downloadable Brochures &amp; Datasheets</h2>
            <p className="type-body-sm mt-2 text-muted-foreground">
              No fabricated PDF links are published. Attach verified MSolutions brochures and
              manufacturer datasheets here when approved.
            </p>
            <div className="mt-5">
              <DownloadableResources />
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mx-auto mt-16 max-w-4xl">
            <h2 className="type-h2 text-center text-primary">Frequently Asked Questions</h2>
            <div className="mt-8">
              <FaqAccordion />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
