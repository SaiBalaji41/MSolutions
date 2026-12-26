import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { ProjectCard } from '../components/ui/Cards';
import { PROJECTS, type ProjectType } from '../data/projects';
import { siteConfig } from '../config/site';

const FILTERS: Array<'All' | ProjectType> = ['All', 'Residential', 'Commercial', 'Industrial'];

export function ProjectsPage() {
  const [filter, setFilter] = useState<'All' | ProjectType>('All');
  const filtered = filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.projectType === filter);

  return (
    <>
      <SeoHead
        title="Projects Portfolio | Sample Solar Installations — MSolutions"
        description="Illustrative sample solar installation portfolio across residential, commercial, and industrial categories. Pending verified MSolutions project photography and capacities."
        path="/projects"
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Projects', item: `${siteConfig.siteUrl}/projects` },
          ],
        }}
      />

      <PageHero
        eyebrow="Installation Portfolio"
        title="Sample Project Layouts (Demo Portfolio)."
        description="Clearly marked demonstration samples illustrating the portfolio experience. Verified MSolutions installations, capacities, and site photos will be published upon client approval."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Projects' }]}
      />

      <Section tone="background" spacing="md">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
              {FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                    filter === cat
                      ? 'bg-primary text-accent'
                      : 'border border-border bg-surface text-foreground hover:border-secondary'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
              Demo samples — not completed MSolutions installations
            </span>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                image={project.image}
                imageAlt={project.imageAlt}
                name={project.title}
                location={`${project.projectType} • ${project.location}`}
                capacity={project.capacity}
                to={`/projects/${project.slug}`}
                isDemo
              />
            ))}
          </div>

          <div className="mt-14 rounded-2xl bg-primary p-8 text-center text-warmwhite">
            <h2 className="type-h2 text-warmwhite">
              Planning a Residential, Commercial, or Industrial Project?
            </h2>
            <Link
              to="/contact?type=quotation"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:bg-limeaccent-300"
            >
              Request a Proposal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
