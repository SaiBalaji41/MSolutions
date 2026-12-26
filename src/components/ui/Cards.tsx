import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { cn } from '../../lib/utils';

export function SurfaceCard({
  children,
  className,
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface p-6 shadow-sm',
        interactive && 'transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/40 hover:shadow-md',
        className
      )}
    >
      {children}
    </div>
  );
}

export function FeatureCard({
  icon,
  title,
  description,
  linkTo,
  linkLabel = 'Learn more',
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  linkTo?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <SurfaceCard interactive className={cn('flex h-full flex-col justify-between', className)}>
      <div>
        <div className="flex h-11 w-11 items-center justify-center rounded-md bg-forest-50 text-secondary">
          {icon}
        </div>
        <h3 className="type-h4 mt-5 text-primary">{title}</h3>
        <p className="type-body-sm mt-2 text-muted-foreground">{description}</p>
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary"
        >
          {linkLabel}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </SurfaceCard>
  );
}

export function ProductCard({
  image,
  imageAlt,
  name,
  manufacturer,
  description,
  specsPreview,
  to,
  enquiryTo,
  badge,
}: {
  image: string;
  imageAlt: string;
  name: string;
  manufacturer: string;
  description: string;
  specsPreview: string;
  to: string;
  enquiryTo?: string;
  badge?: string;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className="relative h-44 overflow-hidden bg-primary">
        <img
          src={image}
          alt={imageAlt}
          width={600}
          height={400}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        {badge && (
          <span className="absolute left-3 top-3 rounded-full bg-forest-950/90 px-2.5 py-1 font-mono text-[10px] font-medium text-accent">
            {badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="type-caption font-medium text-secondary">{manufacturer}</p>
          <h3 className="type-h4 mt-1 text-primary">{name}</h3>
          <p className="type-body-sm mt-2 text-muted-foreground">{description}</p>
          <p className="mt-3 rounded-sm bg-muted px-3 py-1.5 font-mono text-[11px] text-foreground">
            {specsPreview}
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to={to}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-primary px-3.5 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-forest-800"
          >
            Details
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          {enquiryTo && (
            <Link
              to={enquiryTo}
              className="inline-flex items-center justify-center rounded-md border border-border px-3.5 py-2.5 text-xs font-semibold text-primary hover:border-secondary"
            >
              Enquire
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectCard({
  image,
  imageAlt,
  name,
  location,
  capacity,
  to,
  isDemo = false,
}: {
  image: string;
  imageAlt: string;
  name: string;
  location: string;
  capacity?: string;
  to: string;
  isDemo?: boolean;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className="relative h-48 overflow-hidden bg-primary">
        <img
          src={image}
          alt={imageAlt}
          width={640}
          height={420}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        {isDemo && (
          <span className="absolute left-3 top-3 rounded-full bg-forest-950/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-accent">
            DEMO SAMPLE
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="type-h4 text-primary">{name}</h3>
          <p className="type-caption mt-2 flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            {location}
          </p>
          {capacity && (
            <p className="mt-2 font-mono text-xs font-medium text-foreground">{capacity}</p>
          )}
        </div>
        <Link
          to={to}
          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary"
        >
          View project
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function TestimonialCard({
  quote,
  author,
  designation,
  isDemo = false,
}: {
  quote: string;
  author: string;
  designation?: string;
  isDemo?: boolean;
}) {
  return (
    <blockquote
      className={cn(
        'flex h-full flex-col justify-between rounded-xl border bg-surface p-6 shadow-sm',
        isDemo ? 'border-dashed border-primary/25' : 'border-border'
      )}
    >
      <div>
        {isDemo && (
          <span className="inline-flex rounded-full bg-surface-muted px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">
            Demo Placeholder
          </span>
        )}
        <p className="type-body-sm mt-3 leading-relaxed text-foreground">“{quote}”</p>
      </div>
      <footer className="mt-5 border-t border-border pt-3.5">
        <p className="font-display text-sm font-bold text-primary">{author}</p>
        {designation && <p className="type-caption text-muted-foreground">{designation}</p>}
      </footer>
    </blockquote>
  );
}
