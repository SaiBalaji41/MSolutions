import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Wrench } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { FaqAccordion } from '../components/FaqAccordion';
import { SOLUTIONS, getSolutionBySlug } from '../data/solutions';
import { siteConfig } from '../config/site';

export function SolutionDetailPage() {
  const { slug = '' } = useParams();
  const solution = getSolutionBySlug(slug);

  if (!solution) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-36 text-center">
        <p className="type-eyebrow text-secondary">Solution Not Found</p>
        <h1 className="type-h1 mt-3 text-primary">Solution Page Unavailable</h1>
        <Link
          to="/solutions"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Solutions
        </Link>
      </section>
    );
  }

  const related = SOLUTIONS.filter((s) => solution.recommendedSystemTypes.includes(s.slug));

  return (
    <>
      <SeoHead
        title={`${solution.title} | MSolutions Solar Energy`}
        description={solution.summary}
        path={`/solutions/${solution.slug}-solar`}
        image={solution.image}
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Solutions', item: `${siteConfig.siteUrl}/solutions` },
            {
              '@type': 'ListItem',
              position: 3,
              name: solution.title,
              item: `${siteConfig.siteUrl}/solutions/${solution.slug}-solar`,
            },
          ],
        }}
      />

      <PageHero
        eyebrow={`Proposed Solution • ${solution.group}`}
        title={solution.title}
        description={solution.tagline}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Solutions', to: '/solutions' },
          { label: solution.shortTitle },
        ]}
      />

      <Section tone="background" spacing="md">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-md">
                <img
                  src={solution.image}
                  alt={solution.imageAlt}
                  className="h-[320px] w-full object-cover sm:h-[380px]"
                />
              </div>

              <div className="mt-6 rounded-xl bg-primary p-6 text-warmwhite">
                <h2 className="font-display text-lg font-bold text-accent">Suitable Applications</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-forest-100/90">
                  {solution.idealFor.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h2 className="type-h2 text-primary">Overview</h2>
              <p className="type-body mt-4 text-muted-foreground">{solution.summary}</p>

              {/* How It Works */}
              <div className="mt-8 rounded-xl border border-border bg-surface p-6">
                <h3 className="type-h3 text-primary">How It Works</h3>
                <ol className="mt-4 grid gap-4 sm:grid-cols-3">
                  {[
                    ['01', 'Capture', 'Solar panels convert daylight hitting the array into direct current (DC) power.'],
                    ['02', 'Convert', 'An appropriate inverter transforms DC power into safe alternating current (AC).'],
                    ['03', 'Distribute', 'Electricity supplies connected loads first, with optional storage or permitted grid exchange.'],
                  ].map(([step, title, desc]) => (
                    <li key={step} className="rounded-md bg-muted p-4">
                      <span className="font-mono text-xs font-semibold text-secondary">{step}</span>
                      <p className="mt-1 font-display text-base font-bold text-primary">{title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{desc}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6 rounded-xl border border-border bg-surface p-6">
                <h3 className="type-h3 text-primary">Key Benefits</h3>
                <ul className="mt-4 space-y-3 text-sm text-foreground">
                  {solution.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 rounded-xl border border-border bg-surface-muted/60 p-6">
                <h3 className="flex items-center gap-2 font-display text-xl font-bold text-primary">
                  <Wrench className="h-5 w-5 text-secondary" aria-hidden="true" />
                  Technical Considerations
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-foreground">
                  {solution.technicalConsiderations.map((note) => (
                    <li key={note} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" aria-hidden="true" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to={`/contact?type=quotation&segment=${
                    solution.slug === 'industrial' || solution.slug === 'commercial'
                      ? solution.slug
                      : 'residential'
                  }`}
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-accent hover:bg-forest-800"
                >
                  Request {solution.shortTitle} Enquiry
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/calculator"
                  className="inline-flex items-center rounded-md border border-primary/20 bg-surface px-5 py-3.5 text-sm font-semibold text-primary hover:border-secondary"
                >
                  Savings Calculator
                </Link>
              </div>

              {related.length > 0 && (
                <div className="mt-10 border-t border-border pt-8">
                  <p className="type-caption font-mono uppercase text-muted-foreground">
                    Related Solutions
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {related.map((rel) => (
                      <Link
                        key={rel.slug}
                        to={`/solutions/${rel.slug}-solar`}
                        className="rounded-md border border-border bg-surface px-4 py-2 text-xs font-semibold text-primary hover:border-secondary"
                      >
                        {rel.title}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mx-auto mt-16 max-w-4xl border-t border-border pt-12">
            <h2 className="type-h2 text-center text-primary">Solar FAQs</h2>
            <div className="mt-8">
              <FaqAccordion />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
