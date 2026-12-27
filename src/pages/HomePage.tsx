import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Building2,
  CalendarClock,
  Cpu,
  Factory,
  Home,
  Layers,
  Leaf,
  PlugZap,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { Button } from '../components/ui/Button';
import { FeatureCard, ProjectCard, TestimonialCard } from '../components/ui/Cards';
import { FaqAccordion } from '../components/FaqAccordion';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { SolarLayerInspector } from '../components/home/SolarLayerInspector';
import { InstallationProcess } from '../components/home/InstallationProcess';
import { BillImpactPreview } from '../components/home/BillImpactPreview';
import { siteConfig } from '../config/site';
import { ROUTES } from '../config/navigation';
import { SOLUTIONS } from '../data/solutions';
import { PROJECTS } from '../data/projects';
import { fadeUp, staggerContainer } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const LazySolarScene3D = lazy(() => import('../components/SolarScene3D'));

const PRODUCT_PREVIEW_CATEGORIES = [
  {
    title: 'Solar Panels',
    category: 'PV Modules',
    description:
      'Demonstration category for rooftop and ground-mount photovoltaic modules. Verified manufacturer specifications added post-approval.',
    image: '/images/utility-solar-farm.webp',
    alt: 'Rows of photovoltaic solar panels in natural daylight',
    href: ROUTES.products,
  },
  {
    title: 'Solar Inverters',
    category: 'Power Conversion',
    description:
      'Demonstration category covering grid-tied and hybrid inverters converting DC solar output to usable AC power.',
    image: '/images/commercial-industrial.webp',
    alt: 'Commercial building equipped with solar array and conversion architecture',
    href: ROUTES.products,
  },
  {
    title: 'Solar Batteries',
    category: 'Energy Storage',
    description:
      'Demonstration category for backup and evening storage solutions paired with hybrid or off-grid systems.',
    image: '/images/residential-villa.webp',
    alt: 'Modern residence illustrating integrated solar energy storage',
    href: ROUTES.products,
  },
  {
    title: 'Solar Accessories',
    category: 'Balance of System',
    description:
      'Mounting structures, cabling, surge protection, earthing, and monitoring components (demo placeholder).',
    image: '/images/utility-solar-farm.webp',
    alt: 'Structural mounting frames supporting ground-mounted solar panels',
    href: ROUTES.products,
  },
  {
    title: 'Complete Solar Systems',
    category: 'Turnkey Kits',
    description:
      'Coordinated panel, inverter, mounting, and protection packages structured for residential and business requirements.',
    image: '/images/residential-villa.webp',
    alt: 'Complete residential rooftop solar panel system layout',
    href: ROUTES.solutions,
  },
] as const;

const SOLAR_BENEFITS = [
  {
    icon: Sun,
    title: 'Renewable Energy Generation',
    description:
      'Harnesses abundant daylight to generate electricity cleanly at your property without on-site fuel combustion.',
  },
  {
    icon: TrendingDown,
    title: 'Potential Bill Savings',
    description:
      'Offsetting grid consumption during daytime hours can help lower electricity bills over time depending on tariff and usage.',
  },
  {
    icon: PlugZap,
    title: 'Reduced Grid Dependence',
    description:
      'Self-generation reduces exposure to conventional utility supply fluctuations, especially when paired with storage.',
  },
  {
    icon: CalendarClock,
    title: 'Long-Term Energy Planning',
    description:
      'Solar installations support predictable multi-year planning for households, offices, and industrial energy budgets.',
  },
  {
    icon: Leaf,
    title: 'Environmental Benefits',
    description:
      'Displacing conventional fossil-fuel grid electricity helps lower associated carbon emissions over system lifetime.',
  },
] as const;

const SOLUTION_ICONS = {
  residential: Home,
  commercial: Building2,
  industrial: Factory,
  rooftop: ShieldCheck,
  'on-grid': Zap,
  'off-grid': BatteryCharging,
  hybrid: Cpu,
} as const;

const HERO_CAPABILITIES = [
  { label: 'Interactive 3D Array', detail: 'Lazy WebGL + mobile WebP fallback' },
  { label: '5-Layer Cutaway', detail: 'Explore PV module anatomy' },
  { label: 'Transparent Sizing', detail: 'Editable bill & tariff assumptions' },
  { label: 'Multi-Brand Catalogue', detail: 'Specs & comparison ready' },
] as const;

const PRODUCT_FILTER_TABS = [
  'All',
  'PV Modules',
  'Power Conversion',
  'Energy Storage',
  'Balance of System',
  'Turnkey Kits',
] as const;

export function HomePage() {
  const [sunHour, setSunHour] = useState(11.5);
  const [productFilter, setProductFilter] = useState<(typeof PRODUCT_FILTER_TABS)[number]>('All');
  const pageRef = useRef<HTMLDivElement>(null);

  const visibleProducts = useMemo(
    () =>
      productFilter === 'All'
        ? PRODUCT_PREVIEW_CATEGORIES
        : PRODUCT_PREVIEW_CATEGORIES.filter((item) => item.category === productFilter),
    [productFilter]
  );

  const sunMetrics = useMemo(() => {
    const norm = Math.max(0, Math.min(1, (sunHour - 6) / 12));
    const intensity = Math.sin(norm * Math.PI);
    const tiltDeg = Math.round((norm - 0.5) * -36);
    const hourWhole = Math.floor(sunHour);
    const mins = Math.round((sunHour - hourWhole) * 60);
    const suffix = hourWhole >= 12 ? 'PM' : 'AM';
    const hour12 = hourWhole % 12 === 0 ? 12 : hourWhole % 12;
    return {
      tiltDeg,
      time: `${hour12}:${mins.toString().padStart(2, '0')} ${suffix}`,
      intensity,
    };
  }, [sunHour]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.p3-hero-item', {
        y: 16,
        duration: 0.48,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform',
      });

      gsap.utils.toArray<HTMLElement>('.p3-reveal').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef}>
      <SeoHead
        title="MSolutions | Powering a Smarter, Cleaner Tomorrow"
        description="Discover smarter solar energy solutions designed to help homes and businesses move towards a more sustainable future with MSolutions."
        path="/"
        schema={[
          {
            '@type': 'Organization',
            name: siteConfig.name,
            url: siteConfig.siteUrl,
            logo: `${siteConfig.siteUrl}${siteConfig.logo.svgPath}`,
            description: siteConfig.tagline,
          },
          {
            '@type': 'WebSite',
            name: siteConfig.legalName,
            url: siteConfig.siteUrl,
          },
        ]}
      />

      {/* 1. CINEMATIC HERO + 3D SOLAR EXPERIENCE */}
      <section className="relative overflow-hidden bg-forest-950 pb-16 pt-28 text-warmwhite sm:pt-32 lg:pb-24 lg:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-36 h-[560px] w-[560px] rounded-full blur-[140px] transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(200,241,105,0.2) 0%, rgba(30,117,77,0.24) 50%, transparent 72%)',
            opacity: 0.65 + sunMetrics.intensity * 0.35,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-eco-grid bg-[size:54px_54px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_88%)]"
        />

        <Container className="relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <p className="p3-hero-item inline-flex items-center gap-2 rounded-full border border-accent/30 bg-primary/80 px-3.5 py-1.5 font-mono text-[11px] font-medium text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                {siteConfig.name} • Solar Energy Solutions
              </p>

              <h1 className="p3-hero-item type-display-xl mt-6 text-warmwhite">
                Powering a Smarter, <span className="text-accent">Cleaner</span> Tomorrow.
              </h1>

              <p className="p3-hero-item type-body-lg mt-6 max-w-xl text-forest-100/85">
                Discover smarter solar energy solutions designed to help homes and businesses move
                towards a more sustainable future.
              </p>

              <div className="p3-hero-item mt-8 flex flex-wrap items-center gap-4">
                <Button
                  to={ROUTES.solutions}
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Explore Solar Solutions
                </Button>
                <Button
                  to={ROUTES.quote}
                  variant="outline"
                  size="lg"
                  className="border-white/25 bg-white/5 text-warmwhite hover:border-accent/60 hover:bg-white/10"
                >
                  Request a Consultation
                </Button>
              </div>

              <a
                href="#panel-anatomy"
                className="p3-hero-item mt-6 inline-flex items-center gap-2 text-xs font-medium text-forest-100/80 transition hover:text-accent"
              >
                <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Inspect Panel Layers
                <ArrowDown className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              </a>
            </div>

            {/* Interactive Lazy-Loaded 3D Solar Array */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-primary/70 shadow-lg backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-forest-100/85">
                    Procedural 3D Solar Array
                  </span>
                  <span className="rounded-sm bg-accent/15 px-2 py-0.5 font-mono text-[11px] font-medium text-accent">
                    {sunMetrics.time}
                  </span>
                </div>

                <div className="relative h-[280px] w-full sm:h-[360px] lg:h-[400px]">
                  <Suspense
                    fallback={
                      <img
                        src="/images/utility-solar-farm.webp"
                        alt="Ground-mounted solar panels positioned toward natural sunlight"
                        width={1280}
                        height={720}
                        className="h-full w-full object-cover"
                      />
                    }
                  >
                    <LazySolarScene3D sunHour={sunHour} />
                  </Suspense>

                  <div className="pointer-events-none absolute right-4 top-4 hidden rounded-md border border-accent/25 bg-forest-950/75 px-3 py-1.5 text-right backdrop-blur-md sm:block">
                    <p className="font-mono text-[10px] uppercase text-forest-100/65">Tilt</p>
                    <p className="font-mono text-sm font-semibold text-accent">
                      {sunMetrics.tiltDeg > 0 ? '+' : ''}
                      {sunMetrics.tiltDeg}°
                    </p>
                  </div>
                </div>

                <div className="hidden border-t border-white/10 bg-forest-950/60 px-5 py-4 sm:block">
                  <div className="mb-2 flex items-center justify-between text-xs text-forest-100/80">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Sun className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      Preview Sunlight Angle
                    </span>
                    <span className="font-mono text-[11px] text-accent">Drag to orbit · Double-click reset</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Sunrise className="h-4 w-4 text-accent" aria-hidden="true" />
                    <input
                      type="range"
                      min={6}
                      max={18}
                      step={0.25}
                      value={sunHour}
                      onChange={(e) => setSunHour(parseFloat(e.target.value))}
                      aria-label="Preview sunlight angle on 3D solar array"
                      className="eco-range eco-range-dark w-full"
                      style={{
                        background: `linear-gradient(to right, #1e754d 0%, #c8f169 ${
                          ((sunHour - 6) / 12) * 100
                        }%, rgba(255,255,255,0.16) ${((sunHour - 6) / 12) * 100}%)`,
                      }}
                    />
                    <Sunset className="h-4 w-4 text-accent" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Honest capability pillars strip (zero fabricated metrics) */}
          <div className="mt-12 grid grid-cols-2 gap-3 border-t border-white/10 pt-8 lg:grid-cols-4 lg:gap-4">
            {HERO_CAPABILITIES.map((cap) => (
              <div
                key={cap.label}
                className="rounded-xl border border-white/10 bg-primary/50 px-4 py-3.5 backdrop-blur-sm"
              >
                <p className="font-display text-sm font-semibold text-warmwhite">{cap.label}</p>
                <p className="mt-0.5 text-xs text-forest-100/70">{cap.detail}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 2. COMPANY INTRODUCTION */}
      <Section tone="background" spacing="md">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="p3-reveal lg:col-span-6">
              <p className="type-eyebrow text-secondary">About MSolutions</p>
              <h2 className="type-h1 mt-3 text-primary">Building a Better Energy Future.</h2>
              <p className="type-body-lg mt-5 text-muted-foreground">
                MSolutions focuses on practical, transparent solar energy adoption—helping homes,
                businesses, and industrial operators evaluate clean generation tailored to real site
                conditions and long-term sustainability goals.
              </p>
              <p className="mt-4 inline-flex rounded-sm border border-dashed border-primary/25 bg-surface px-3 py-1.5 text-xs text-muted-foreground">
                Provisional company profile — update with verified company background prior to
                launch.
              </p>
              <div className="mt-7">
                <Button
                  to={ROUTES.about}
                  variant="secondary"
                  rightIcon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Learn About MSolutions
                </Button>
              </div>
            </div>

            <div className="p3-reveal overflow-hidden rounded-2xl border border-border bg-surface shadow-md lg:col-span-6">
              <img
                src="/images/residential-villa.webp"
                alt="Modern white villa with flush-mounted rooftop solar panels in natural sunlight"
                width={1280}
                height={720}
                loading="lazy"
                className="h-[300px] w-full object-cover sm:h-[380px]"
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* 2B. INTERACTIVE EXPLODED SOLAR PANEL LAYER INSPECTOR */}
      <SolarLayerInspector />

      {/* 3. SOLAR PRODUCTS PREVIEW (5 Categories, Demo Labelled + Quick Filter) */}
      <Section tone="muted" spacing="md">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="type-eyebrow text-secondary">Product Categories (Demo Showcase)</p>
              <h2 className="type-h1 mt-2 text-primary">Solar Hardware &amp; Systems Preview.</h2>
              <p className="type-body-sm mt-2 text-muted-foreground">
                Demonstration categories illustrating the product catalogue structure. Verified
                brands, specifications, and warranties will be added after manufacturer confirmation.
              </p>
            </div>
            <Link
              to={ROUTES.products}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-primary"
            >
              View Products
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div
            role="tablist"
            aria-label="Filter product preview categories"
            className="mt-7 flex flex-wrap gap-2"
          >
            {PRODUCT_FILTER_TABS.map((tab) => {
              const active = tab === productFilter;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setProductFilter(tab)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-primary bg-primary text-warmwhite shadow-sm'
                      : 'border-border bg-surface text-foreground hover:border-secondary/50 hover:text-primary'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <motion.div
            key={productFilter}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleProducts.map((item) => (
              <motion.div key={item.title} variants={fadeUp} className="h-full">
                <Tilt3DCard maxTilt={6} glareOpacity={0.14} className="rounded-xl">
                  <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-shadow duration-200 hover:shadow-lg">
                    <div className="relative h-44 overflow-hidden bg-primary">
                      <img
                        src={item.image}
                        alt={item.alt}
                        width={640}
                        height={420}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-forest-950/90 px-2.5 py-1 font-mono text-[10px] font-medium text-accent">
                        DEMO • {item.category}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h3 className="type-h4 text-primary">{item.title}</h3>
                        <p className="type-body-sm mt-2 text-muted-foreground">{item.description}</p>
                      </div>
                      <Link
                        to={item.href}
                        className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary"
                      >
                        View Products
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </Tilt3DCard>
              </motion.div>
            ))}
          </motion.div>
        </Container>
      </Section>

      {/* 4. ALL 7 SOLAR SOLUTIONS */}
      <Section tone="background" spacing="md">
        <Container>
          <div className="max-w-2xl">
            <p className="type-eyebrow text-secondary">Proposed Solar Solutions</p>
            <h2 className="type-h1 mt-2 text-primary">
              Applications Across Segments &amp; System Types.
            </h2>
            <p className="type-body-sm mt-2 text-muted-foreground">
              Overview of residential, commercial, industrial, rooftop, on-grid, off-grid, and
              hybrid configurations. Service availability is finalized during client confirmation.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SOLUTIONS.map((sol) => {
              const Icon = SOLUTION_ICONS[sol.slug as keyof typeof SOLUTION_ICONS] ?? Sun;
              return (
                <div key={sol.slug} className="p3-reveal h-full">
                  <Tilt3DCard maxTilt={5} glareOpacity={0.12} className="rounded-xl">
                    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-all duration-200 hover:border-secondary/40 hover:shadow-lg">
                      <div className="relative h-36 overflow-hidden bg-primary">
                        <img
                          src={sol.image}
                          alt={sol.imageAlt}
                          width={600}
                          height={360}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute left-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-sm bg-forest-950/85 text-accent">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <span className="type-caption font-mono uppercase text-secondary">
                            {sol.group}
                          </span>
                          <h3 className="type-h4 mt-1 text-primary">{sol.title}</h3>
                          <p className="type-body-sm mt-2 text-muted-foreground">{sol.tagline}</p>
                        </div>
                        <Link
                          to={ROUTES.solutionDetail(sol.slug)}
                          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary"
                        >
                          Learn more
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  </Tilt3DCard>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 4B. FIVE-STEP SOLAR ADOPTION PROCESS */}
      <InstallationProcess />

      {/* 5. WHY CHOOSE SOLAR / BENEFITS */}
      <Section tone="surface" spacing="md">
        <Container>
          <div className="max-w-2xl">
            <p className="type-eyebrow text-secondary">Why Solar Energy</p>
            <h2 className="type-h1 mt-2 text-primary">Practical Benefits of Going Solar.</h2>
            <p className="type-body-sm mt-2 text-muted-foreground">
              General advantages of solar power generation. Actual savings and output vary by site
              conditions, weather, tariff structure, and equipment design.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SOLAR_BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <FeatureCard
                  key={benefit.title}
                  icon={<Icon className="h-5 w-5" aria-hidden="true" />}
                  title={benefit.title}
                  description={benefit.description}
                />
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 6. SAMPLE PROJECTS PREVIEW */}
      <Section tone="muted" spacing="md">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="type-eyebrow text-secondary">Sample Project Showcase</p>
              <h2 className="type-h1 mt-2 text-primary">Illustrative Installation Layouts.</h2>
              <p className="type-body-sm mt-2 text-muted-foreground">
                Clearly marked demonstration samples illustrating future project cards — not
                completed MSolutions client installations.
              </p>
            </div>
            <Link
              to={ROUTES.projects}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-primary"
            >
              View Portfolio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PROJECTS.map((project) => (
              <ProjectCard
                key={project.id}
                image={project.image}
                imageAlt={project.imageAlt}
                name={project.title}
                location={`${project.projectType} • Location pending verification`}
                capacity="Capacity pending verification"
                to={ROUTES.projects}
                isDemo
              />
            ))}
          </div>
        </Container>
      </Section>

      {/* 7. INTERACTIVE MONTHLY BILL SIMULATOR (Real Solar Sizing Engine) */}
      <BillImpactPreview />

      {/* 8. TESTIMONIALS (NO FAKE REVIEWS) */}
      <Section tone="surface" spacing="md">
        <Container size="content" className="text-center">
          <p className="type-eyebrow text-secondary">Customer Stories</p>
          <h2 className="type-h1 mt-2 text-primary">Verified Testimonials Coming Soon.</h2>
          <p className="type-body mt-3 text-muted-foreground">
            We do not publish fabricated customer names, reviews, or ratings.
          </p>
          <div className="mt-8 text-left">
            <TestimonialCard
              quote="Verified customer stories and installation feedback will be added here after client approval."
              author="Awaiting Verified Client Submissions"
              designation="MSolutions Editorial Standard"
              isDemo
            />
          </div>
        </Container>
      </Section>

      {/* 9. FAQ SECTION */}
      <Section tone="muted" spacing="md" id="faq">
        <Container size="content">
          <div className="text-center">
            <p className="type-eyebrow text-secondary">Solar Essentials</p>
            <h2 className="type-h1 mt-2 text-primary">Frequently Asked Questions</h2>
          </div>
          <div className="mt-10">
            <FaqAccordion />
          </div>
        </Container>
      </Section>

      {/* 10. FINAL CONVERSION SECTION */}
      <Section tone="background" spacing="md">
        <Container>
          <div className="rounded-2xl bg-forest-950 px-8 py-14 text-center text-warmwhite shadow-lg sm:px-12 sm:py-16">
            <p className="type-eyebrow text-accent">Next Step</p>
            <h2 className="type-display-lg mx-auto mt-3 max-w-2xl text-warmwhite">
              Ready to Explore Solar Energy?
            </h2>
            <p className="type-body-lg mx-auto mt-4 max-w-xl text-forest-100/80">
              Let&apos;s discuss an energy solution that fits your requirements.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Button
                to={ROUTES.quote}
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Request a Quote
              </Button>
              <Button
                to={ROUTES.contact}
                variant="outline"
                size="lg"
                className="border-white/25 bg-transparent text-warmwhite hover:border-accent/60 hover:bg-white/10"
              >
                Contact MSolutions
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
