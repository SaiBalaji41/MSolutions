import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { getCatalogProductBySlug, getCategoryBySlug } from '../data/productCatalog';
import { CategoryLandingPage } from './CategoryLandingPage';
import { ProductDetailPage } from './ProductDetailPage';

export function ProductRouteResolver() {
  const { slug = '' } = useParams();

  const category = getCategoryBySlug(slug);
  if (category) {
    return <CategoryLandingPage category={category} />;
  }

  const product = getCatalogProductBySlug(slug);
  if (product) {
    return <ProductDetailPage key={product.id} product={product} />;
  }

  return (
    <>
      <SeoHead
        title="Product Not Found | MSolutions"
        description="The requested product or category could not be located."
        path={`/products/${slug}`}
        noIndex={true}
      />
      <section className="mx-auto max-w-3xl px-4 py-36 text-center">
        <p className="type-eyebrow text-secondary">Not Found</p>
        <h1 className="type-h1 mt-3 text-primary">Product or Category Not Found</h1>
        <p className="type-body-sm mt-3 text-muted-foreground">
          The link you followed may have moved or is not currently listed in our catalogue.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-accent hover:bg-forest-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Browse All Products
        </Link>
      </section>
    </>
  );
}
