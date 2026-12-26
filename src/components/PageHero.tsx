import { Breadcrumbs, type Crumb } from './Breadcrumbs';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbs: Crumb[];
}

export function PageHero({ eyebrow, title, description, breadcrumbs }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-forest-950 pb-16 pt-28 text-warmwhite sm:pb-20 sm:pt-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-forest-700/35 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-eco-grid bg-[size:52px_52px] opacity-40"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={breadcrumbs} tone="dark" />
        <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-limeaccent-400">
          {eyebrow}
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-forest-100/80 sm:text-base">
          {description}
        </p>
      </div>
    </section>
  );
}
