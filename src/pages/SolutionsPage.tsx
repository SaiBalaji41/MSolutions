import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { SOLUTIONS } from '../data/solutions';
import { SITE_CONFIG } from '../data/siteConfig';

export function SolutionsPage() {
  const segments = SOLUTIONS.filter((s) => s.group === 'Segment');
  const architectures = SOLUTIONS.filter((s) => s.group === 'Architecture');

  return (
    <>
      <SeoHead
        title="Solar Solutions | Residential, Commercial, Industrial, On-Grid, Off-Grid & Hybrid"
        description="Explore solar energy solutions by customer segment and system architecture: residential, commercial, industrial, rooftop, on-grid, off-grid, and hybrid solar systems."
        path="/solutions"
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
            { '@type': 'ListItem', position: 2, name: 'Solutions', item: `${SITE_CONFIG.domain}/solutions` },
          ],
        }}
      />

      <PageHero
        eyebrow="Solar Solutions"
        title="Engineered Solar Architectures for Every Energy Profile."
        description="Explore tailored systems across residential, commercial, and industrial segments—plus rooftop, on-grid, off-grid, and hybrid configurations."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Solutions' }]}
      />

      <section className="bg-warmwhite py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-forest-900 sm:text-3xl">
            By Customer Segment
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {segments.map((sol) => (
              <Link
                key={sol.slug}
                to={`/solutions/${sol.slug}`}
                className="group overflow-hidden rounded-3xl border border-softgrey bg-white shadow-soft-card transition-transform hover:-translate-y-1"
              >
                <div className="h-48 overflow-hidden bg-forest-900">
                  <img
                    src={sol.image}
                    alt={sol.imageAlt}
                    width={640}
                    height={420}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-display text-xl font-bold text-forest-900">{sol.title}</h3>
                  <p className="mt-2 text-sm text-mutedgreen">{sol.tagline}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700">
                    Learn More
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <h2 className="mt-16 font-display text-2xl font-bold text-forest-900 sm:text-3xl">
            By System Architecture
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {architectures.map((sol) => (
              <Link
                key={sol.slug}
                to={`/solutions/${sol.slug}`}
                className="group flex flex-col justify-between rounded-3xl border border-softgrey bg-white p-6 shadow-soft-card transition-all hover:border-forest-700/50"
              >
                <div>
                  <span className="rounded-full bg-forest-50 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-forest-700">
                    {sol.group}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-forest-900">
                    {sol.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-mutedgreen">{sol.tagline}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700">
                  Technical Overview
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
