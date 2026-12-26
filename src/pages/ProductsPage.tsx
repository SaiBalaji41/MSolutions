import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { CatalogExplorer } from '../components/products/CatalogExplorer';
import { siteConfig } from '../config/site';

export function ProductsPage() {
  return (
    <>
      <SeoHead
        title="Solar Products Catalogue | Panels, Inverters, Batteries & Systems — MSolutions"
        description="Discover MSolutions demonstration solar products across 8 categories with multi-filter search, category-aware side-by-side comparison, and enquiry workflows."
        path="/products"
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Products', item: `${siteConfig.siteUrl}/products` },
          ],
        }}
      />

      <PageHero
        eyebrow="Solar Product Discovery"
        title="Explore Solar Products & Equipment Categories."
        description="Search, filter, compare up to three products within a category, and request itemized quotations. No online checkout or fabricated specs."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Products' }]}
      />

      <Section tone="background" spacing="md">
        <Container>
          <CatalogExplorer />
        </Container>
      </Section>
    </>
  );
}
