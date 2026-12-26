import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock, Share2 } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { ARTICLES, getArticleBySlug } from '../data/articles';
import { siteConfig } from '../config/site';

export function ArticleDetailPage() {
  const { slug = '' } = useParams();
  const article = getArticleBySlug(slug);
  const [copied, setCopied] = useState(false);

  if (!article) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-36 text-center">
        <p className="type-eyebrow text-secondary">Article Not Found</p>
        <h1 className="type-h1 mt-3 text-primary">Guide Not Found</h1>
        <Link
          to="/resources"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Resources
        </Link>
      </section>
    );
  }

  const related = ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 2);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <SeoHead
        title={`${article.title} | MSolutions Resources`}
        description={article.excerpt}
        path={`/resources/${article.slug}`}
        image={article.image}
        type="article"
        schema={[
          {
            '@type': 'Article',
            headline: article.title,
            description: article.excerpt,
            image: `${siteConfig.siteUrl}${article.image}`,
            publisher: {
              '@type': 'Organization',
              name: siteConfig.name,
              url: siteConfig.siteUrl,
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Resources', item: `${siteConfig.siteUrl}/resources` },
              {
                '@type': 'ListItem',
                position: 3,
                name: article.title,
                item: `${siteConfig.siteUrl}/resources/${article.slug}`,
              },
            ],
          },
        ]}
      />

      <PageHero
        eyebrow={article.category}
        title={article.title}
        description={article.excerpt}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Resources', to: '/resources' },
          { label: article.category },
        ]}
      />

      <Section tone="background" spacing="md">
        <Container size="content">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {article.readTime} • Author &amp; publish date finalized upon editorial approval
            </span>
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 font-medium text-primary hover:border-secondary"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Share2 className="h-3.5 w-3.5" />}
              {copied ? 'Link Copied' : 'Share Link'}
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
            <img
              src={article.image}
              alt={article.imageAlt}
              className="h-[260px] w-full object-cover sm:h-[340px]"
            />
          </div>

          {/* Table of Contents */}
          <nav
            aria-label="Table of contents"
            className="mt-8 rounded-xl border border-border bg-surface p-5"
          >
            <p className="type-eyebrow text-secondary">In This Guide</p>
            <ul className="mt-3 space-y-2 text-sm">
              {article.sections.map((section, i) => (
                <li key={section.heading}>
                  <a href={`#sec-${i + 1}`} className="font-medium text-primary hover:text-secondary">
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-10 space-y-8">
            {article.sections.map((section, i) => (
              <section key={section.heading} id={`sec-${i + 1}`}>
                <h2 className="type-h2 text-primary">{section.heading}</h2>
                <div className="mt-3 space-y-4 text-base leading-relaxed text-muted-foreground">
                  {section.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Related Articles */}
          {related.length > 0 && (
            <div className="mt-14 border-t border-border pt-10">
              <h2 className="type-h3 text-primary">Related Solar Guides</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={`/resources/${rel.slug}`}
                    className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-secondary"
                  >
                    <p className="type-caption font-mono text-secondary">{rel.category}</p>
                    <h3 className="type-h4 mt-1 text-primary group-hover:text-secondary">
                      {rel.title}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-secondary">
                      Read Guide
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
