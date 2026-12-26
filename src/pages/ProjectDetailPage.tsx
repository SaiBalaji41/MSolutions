import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Info, MapPin } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { ProjectCard, SurfaceCard } from '../components/ui/Cards';
import { PROJECTS, getProjectBySlug } from '../data/projects';
import { siteConfig } from '../config/site';

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const project = getProjectBySlug(slug);
  const [activeImage, setActiveImage] = useState(0);

  if (!project) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-36 text-center">
        <p className="type-eyebrow text-secondary">Project Not Found</p>
        <h1 className="type-h1 mt-3 text-primary">We Couldn&apos;t Find That Project</h1>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </Link>
      </section>
    );
  }

  const related = PROJECTS.filter((p) => p.slug !== project.slug);
  const currentImg = project.gallery[Math.min(activeImage, project.gallery.length - 1)];

  return (
    <>
      <SeoHead
        title={`${project.title} | MSolutions Projects`}
        description={project.description}
        path={`/projects/${project.slug}`}
        image={project.image}
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Projects', item: `${siteConfig.siteUrl}/projects` },
            {
              '@type': 'ListItem',
              position: 3,
              name: project.title,
              item: `${siteConfig.siteUrl}/projects/${project.slug}`,
            },
          ],
        }}
      />

      <PageHero
        eyebrow={`${project.projectType} • DEMO SAMPLE`}
        title={project.title}
        description={project.description}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Projects', to: '/projects' },
          { label: project.projectType },
        ]}
      />

      <Section tone="background" spacing="md">
        <Container>
          <div className="mb-8 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p>
              <strong>Demonstration entry:</strong> This project page is a structural template
              only and does not represent a completed MSolutions installation.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-md">
                <img
                  src={currentImg}
                  alt={project.imageAlt}
                  className="h-[320px] w-full object-cover sm:h-[380px]"
                />
              </div>
              {project.gallery.length > 1 && (
                <div className="mt-3 flex gap-3">
                  {project.gallery.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      aria-label={`View gallery photo ${idx + 1}`}
                      className={`h-16 w-24 overflow-hidden rounded-md border-2 ${
                        activeImage === idx ? 'border-secondary' : 'border-transparent opacity-75'
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <SurfaceCard className="mt-6 space-y-2 text-sm">
                <p className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
                  {project.location}
                </p>
                <p className="font-mono text-xs text-foreground">Capacity: {project.capacity}</p>
                <p className="font-mono text-xs text-secondary">Architecture: {project.systemArch}</p>
              </SurfaceCard>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <SurfaceCard>
                <h2 className="type-h4 text-primary">Challenge</h2>
                <p className="type-body-sm mt-2 text-muted-foreground">{project.challenge}</p>
              </SurfaceCard>
              <SurfaceCard>
                <h2 className="type-h4 text-primary">Solution</h2>
                <p className="type-body-sm mt-2 text-muted-foreground">{project.solution}</p>
              </SurfaceCard>
              <SurfaceCard>
                <h2 className="type-h4 text-primary">Implementation</h2>
                <p className="type-body-sm mt-2 text-muted-foreground">{project.implementation}</p>
              </SurfaceCard>
              <SurfaceCard className="border-dashed border-primary/25">
                <h2 className="type-h4 text-primary">Results</h2>
                <p className="type-body-sm mt-2 text-muted-foreground">{project.resultsNote}</p>
              </SurfaceCard>

              <Link
                to="/contact?type=quotation"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-accent hover:bg-forest-800"
              >
                Discuss a Similar Project
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-16 border-t border-border pt-12">
            <h2 className="type-h2 text-primary">Related Sample Layouts</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {related.map((rel) => (
                <ProjectCard
                  key={rel.id}
                  image={rel.image}
                  imageAlt={rel.imageAlt}
                  name={rel.title}
                  location={`${rel.projectType} • ${rel.location}`}
                  capacity={rel.capacity}
                  to={`/projects/${rel.slug}`}
                  isDemo
                />
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
