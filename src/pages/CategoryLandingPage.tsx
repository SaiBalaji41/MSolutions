import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { CatalogExplorer } from '../components/products/CatalogExplorer';
import { CATALOG_CATEGORIES, type CatalogCategory } from '../data/productCatalog';
import { siteConfig } from '../config/site';

interface CategoryLandingPageProps {
  category: CatalogCategory;
}

export function CategoryLandingPage({ category }: CategoryLandingPageProps) {
  const relatedCategories = CATALOG_CATEGORIES.filter((c) => c.id !== category.id).slice(0, 4);

  return (
    <>
      <SeoHead
        title={category.seoTitle}
        description={category.seoDescription}
        path={`/products/${category.slug}`}
        image={category.image}
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Products', item: `${siteConfig.siteUrl}/products` },
            {
              '@type': 'ListItem',
              position: 3,
              name: category.name,
              item: `${siteConfig.siteUrl}/products/${category.slug}`,
            },
          ],
        }}
      />

      <PageHero
        eyebrow="Product Category"
        title={category.name}
        description={category.description}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Products', to: '/products' },
          { label: category.name },
        ]}
      />

      <Section tone="background" spacing="md">
        <Container>
          <CatalogExplorer key={category.id} lockedCategory={category} />

          {/* Technical Guidance */}
          <div className="mt-16 grid gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-border bg-surface p-7 lg:col-span-6">
              <h2 className="type-h3 text-primary">Technical Selection Guidance</h2>
              <ul className="mt-4 space-y-3 text-sm text-foreground">
                {category.guidance.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-surface-muted/60 p-7 lg:col-span-6">
              <h2 className="type-h3 text-primary">Category FAQs</h2>
              <div className="mt-4 space-y-4">
                {category.faqs.map((faq) => (
                  <div key={faq.question} className="rounded-xl border border-border bg-surface p-4">
                    <h3 className="font-display text-sm font-bold text-primary">{faq.question}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Related Categories */}
          <div className="mt-14 border-t border-border pt-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="type-h3 text-primary">Related Categories</h2>
              <Link
                to="/contact?type=quotation"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary"
              >
                Need help choosing? Request consultation
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedCategories.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/products/${rel.slug}`}
                  className="rounded-xl border border-border bg-surface p-4 transition-colors hover:border-secondary"
                >
                  <p className="font-display text-sm font-bold text-primary">{rel.name}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {rel.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
