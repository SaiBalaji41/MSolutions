import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, ShieldCheck, Sun, Zap } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { Logo } from '../components/brand/Logo';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { Button } from '../components/ui/Button';
import {
  FeatureCard,
  ProductCard,
  ProjectCard,
  SurfaceCard,
  TestimonialCard,
} from '../components/ui/Cards';
import {
  Checkbox,
  FormError,
  FormLabel,
  FormSuccess,
  HelperText,
  Input,
  Radio,
  Select,
  Textarea,
} from '../components/ui/FormControls';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { fadeUp, scaleIn, staggerContainer, subtleHover } from '../lib/motion';

const COLOUR_SWATCHES = [
  { token: '--color-primary', name: 'Primary Forest Green', hex: '#103D2D', bg: 'bg-primary', ink: 'text-primary-foreground' },
  { token: '--color-secondary', name: 'Secondary Emerald', hex: '#1E754D', bg: 'bg-secondary', ink: 'text-secondary-foreground' },
  { token: '--color-accent', name: 'Solar Lime Accent', hex: '#C8F169', bg: 'bg-accent', ink: 'text-accent-foreground' },
  { token: '--color-background', name: 'Warm White Background', hex: '#F8FAF6', bg: 'bg-background border border-border', ink: 'text-foreground' },
  { token: '--color-foreground', name: 'Charcoal Foreground', hex: '#17221D', bg: 'bg-foreground', ink: 'text-background' },
  { token: '--color-muted-foreground', name: 'Muted Slate Grey', hex: '#55635A', bg: 'bg-muted-foreground', ink: 'text-background' },
  { token: '--color-border', name: 'Border Grey', hex: '#E4EAE4', bg: 'bg-border', ink: 'text-foreground' },
  { token: '--color-surface-muted', name: 'Surface Muted', hex: '#E9EEE9', bg: 'bg-surface-muted', ink: 'text-foreground' },
];

export function DesignSystemPage() {
  const [motionKey, setMotionKey] = useState(0);
  const [plan, setPlan] = useState('on-grid');

  return (
    <div className="bg-background text-foreground">
      <SeoHead
        title="MSolutions Design System Showcase (Internal)"
        description="Internal brand identity and UI component showcase for MSolutions design review."
        path="/design-system"
        noIndex={true}
      />

      {/* Internal Header Banner */}
      <Section tone="dark" spacing="md" className="pt-28 sm:pt-32">
        <Container>
          <span className="inline-flex rounded-full border border-accent/35 bg-secondary/40 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
            Internal Review Only • noindex • Excluded from Nav &amp; Sitemap
          </span>
          <h1 className="type-display-lg mt-5 text-warmwhite">
            MSolutions Brand Identity &amp; Design System
          </h1>
          <p className="type-body-lg mt-4 max-w-2xl text-forest-100/80">
            Visual specification of provisional SVG logos, semantic tokens, fluid typography,
            buttons, cards, forms, navigation, footer, spacing, responsive grids, and Framer Motion
            presets.
          </p>
        </Container>
      </Section>

      {/* 1. Logos */}
      <Section tone="background" spacing="sm">
        <Container>
          <p className="type-eyebrow text-secondary">01 / Provisional Logo System</p>
          <h2 className="type-h2 mt-2 text-primary">Logo Variations</h2>
          <p className="type-body-sm mt-2 text-muted-foreground">
            Provisional geometric solar-prism mark pending client sign-off. Static SVGs stored in{' '}
            <code>public/brand/</code>.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <SurfaceCard className="flex flex-col items-start gap-6">
              <span className="type-caption font-mono text-muted-foreground">Light Background</span>
              <Logo variant="horizontal" tone="light-bg" size="lg" />
              <div className="flex items-center gap-6 border-t border-border pt-5">
                <Logo variant="icon" tone="light-bg" size="lg" />
                <Logo variant="wordmark" tone="light-bg" size="md" />
              </div>
              <img src="/brand/msolutions-logo.svg" alt="Static horizontal logo for light backgrounds" className="h-10" />
            </SurfaceCard>

            <div className="flex flex-col items-start gap-6 rounded-xl border border-white/10 bg-forest-950 p-6 shadow-sm">
              <span className="type-caption font-mono text-forest-100/65">Dark Background</span>
              <Logo variant="horizontal" tone="dark-bg" size="lg" />
              <div className="flex items-center gap-6 border-t border-white/10 pt-5">
                <Logo variant="icon" tone="dark-bg" size="lg" />
                <Logo variant="wordmark" tone="dark-bg" size="md" />
              </div>
              <img src="/brand/msolutions-logo-light.svg" alt="Static horizontal logo for dark backgrounds" className="h-10" />
            </div>
          </div>
        </Container>
      </Section>

      {/* 2. Brand Colours */}
      <Section tone="surface" spacing="sm">
        <Container>
          <p className="type-eyebrow text-secondary">02 / Semantic Colour Tokens</p>
          <h2 className="type-h2 mt-2 text-primary">Palette &amp; Contrast</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COLOUR_SWATCHES.map((swatch) => (
              <div key={swatch.token} className="overflow-hidden rounded-xl border border-border">
                <div className={`flex h-24 items-end p-3.5 ${swatch.bg} ${swatch.ink}`}>
                  <span className="font-mono text-xs font-semibold">{swatch.hex}</span>
                </div>
                <div className="bg-surface p-3.5">
                  <p className="font-display text-sm font-semibold text-foreground">{swatch.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">{swatch.token}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-md bg-success px-4 py-3 text-xs font-semibold text-white">
              Success (#166534)
            </div>
            <div className="rounded-md bg-warning px-4 py-3 text-xs font-semibold text-white">
              Warning (#92400E)
            </div>
            <div className="rounded-md bg-destructive px-4 py-3 text-xs font-semibold text-white">
              Destructive (#B91C1C)
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. Typography */}
      <Section tone="background" spacing="sm">
        <Container>
          <p className="type-eyebrow text-secondary">03 / Typography Hierarchy</p>
          <h2 className="type-h2 mt-2 text-primary">Space Grotesk + Inter</h2>
          <SurfaceCard className="mt-6 space-y-5">
            <p className="type-display-xl text-primary">Display XL — Clean Solar</p>
            <p className="type-display-lg text-primary">Display Large — Smart Energy</p>
            <p className="type-h1 text-foreground">H1 — Powering Sustainable Living</p>
            <p className="type-h2 text-foreground">H2 — Commercial Rooftop Architecture</p>
            <p className="type-h3 text-foreground">H3 — Engineered Solar Arrays</p>
            <p className="type-h4 text-foreground">H4 — Transparent Module Specifications</p>
            <p className="type-body-lg text-muted-foreground">
              Body Large — Clear, accessible copy tuned for fast editorial scanning on desktop and mobile.
            </p>
            <p className="type-body text-foreground">
              Body Regular — Default paragraph style using Inter with balanced 1.6 line height.
            </p>
            <p className="type-body-sm text-muted-foreground">
              Body Small — Supporting descriptions, card copy, and form notes.
            </p>
            <div className="flex flex-wrap items-center gap-6 border-t border-border pt-4">
              <span className="type-caption text-muted-foreground">Caption text</span>
              <span className="type-eyebrow text-secondary">Eyebrow Label</span>
              <span className="type-nav text-primary">Navigation Link</span>
            </div>
          </SurfaceCard>
        </Container>
      </Section>

      {/* 4. Buttons */}
      <Section tone="surface" spacing="sm">
        <Container>
          <p className="type-eyebrow text-secondary">04 / Button System</p>
          <h2 className="type-h2 mt-2 text-primary">Variants, Sizes &amp; States</h2>
          <SurfaceCard className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="text" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>Text Link</Button>
              <Button variant="icon" aria-label="Solar icon button">
                <Sun className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button variant="secondary" loading>Loading</Button>
              <Button variant="outline" disabled>Disabled</Button>
            </div>
          </SurfaceCard>
        </Container>
      </Section>

      {/* 5. Cards */}
      <Section tone="background" spacing="sm">
        <Container>
          <p className="type-eyebrow text-secondary">05 / Card Components</p>
          <h2 className="type-h2 mt-2 text-primary">Feature, Product, Project &amp; Testimonial</h2>

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <FeatureCard
              icon={<Zap className="h-5 w-5" />}
              title="Feature Card"
              description="Reusable icon, heading, body text, and optional link."
              linkTo="/solutions"
            />
            <ProductCard
              image="/images/residential-villa.webp"
              imageAlt="Demo solar panel product"
              badge="Solar Panels"
              manufacturer="[Manufacturer Placeholder]"
              name="Product Card Sample"
              description="Editable specification template for catalogue items."
              specsPreview="Wattage & Efficiency Placeholder"
              to="/products"
              enquiryTo="/contact?type=product"
            />
            <ProjectCard
              image="/images/commercial-industrial.webp"
              imageAlt="Demo solar installation"
              name="Project Card Sample"
              location="[Location Placeholder]"
              capacity="[Capacity Placeholder]"
              to="/projects"
              isDemo
            />
            <TestimonialCard
              quote="Demo placeholder copy illustrating layout spacing before verified reviews are collected."
              author="Customer Name (Demo)"
              designation="Role Placeholder"
              isDemo
            />
          </div>
        </Container>
      </Section>

      {/* 6. Forms */}
      <Section tone="surface" spacing="sm">
        <Container>
          <p className="type-eyebrow text-secondary">06 / Form Elements</p>
          <h2 className="type-h2 mt-2 text-primary">Accessible Controls &amp; States</h2>
          <SurfaceCard className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <FormLabel htmlFor="ds-text" required>Full Name (Text)</FormLabel>
              <Input id="ds-text" type="text" placeholder="Enter your name" />
              <HelperText>Keyboard focus displays the semantic emerald focus ring.</HelperText>
            </div>
            <div>
              <FormLabel htmlFor="ds-email" required>Email (Validation Error State)</FormLabel>
              <Input id="ds-email" type="email" defaultValue="invalid-email" invalid />
              <FormError>Please enter a valid email address.</FormError>
            </div>
            <div>
              <FormLabel htmlFor="ds-tel">Telephone</FormLabel>
              <Input id="ds-tel" type="tel" placeholder="+91 00000 00000" />
            </div>
            <div>
              <FormLabel htmlFor="ds-num">Roof Area (Number — Valid State)</FormLabel>
              <Input id="ds-num" type="number" defaultValue={650} />
              <FormSuccess>Sufficient area for preliminary estimation.</FormSuccess>
            </div>
            <div>
              <FormLabel htmlFor="ds-select">System Type (Select)</FormLabel>
              <Select id="ds-select" value={plan} onChange={(e) => setPlan(e.target.value)}>
                <option value="on-grid">On-Grid</option>
                <option value="hybrid">Hybrid</option>
                <option value="off-grid">Off-Grid</option>
              </Select>
            </div>
            <div>
              <FormLabel htmlFor="ds-textarea">Notes (Textarea)</FormLabel>
              <Textarea id="ds-textarea" rows={2} placeholder="Share site considerations..." />
            </div>
            <div className="flex flex-wrap gap-6 md:col-span-2">
              <Checkbox label="Request technical datasheet" defaultChecked />
              <Radio name="ds-seg" label="Residential" defaultChecked />
              <Radio name="ds-seg" label="Commercial" />
            </div>
          </SurfaceCard>
        </Container>
      </Section>

      {/* 7 & 8. Spacing & Responsive Layout */}
      <Section tone="background" spacing="sm">
        <Container>
          <p className="type-eyebrow text-secondary">07 / Layout, Spacing &amp; Responsive Grid</p>
          <h2 className="type-h2 mt-2 text-primary">Containers &amp; Breakpoints</h2>
          <div className="mt-6 space-y-3">
            <div className="mx-auto max-w-content rounded-md border border-secondary/30 bg-forest-50 p-3 text-center font-mono text-xs text-primary">
              content container (`max-w-content` / 48rem)
            </div>
            <div className="mx-auto max-w-main rounded-md border border-secondary/30 bg-forest-50 p-3 text-center font-mono text-xs text-primary">
              main container (`max-w-main` / 80rem)
            </div>
            <div className="mx-auto max-w-wide rounded-md border border-secondary/30 bg-forest-50 p-3 text-center font-mono text-xs text-primary">
              wide container (`max-w-wide` / 90rem)
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {['360px', '430px', '768px', '1024px', '1280px', '1440px+'].map((bp) => (
              <div
                key={bp}
                className="rounded-md border border-border bg-surface p-3 text-center font-mono text-xs text-foreground"
              >
                {bp}
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 9. Animation Showcase */}
      <Section tone="surface" spacing="sm">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="type-eyebrow text-secondary">08 / Motion Foundation</p>
              <h2 className="type-h2 mt-2 text-primary">Framer Motion Variants</h2>
            </div>
            <Button variant="outline" size="sm" onClick={() => setMotionKey((k) => k + 1)}>
              Replay Transitions
            </Button>
          </div>

          <motion.div
            key={motionKey}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-6 grid gap-4 md:grid-cols-3"
          >
            <motion.div variants={fadeUp} whileHover={subtleHover}>
              <SurfaceCard>
                <Leaf className="h-5 w-5 text-secondary" />
                <p className="type-h4 mt-3 text-primary">fadeUp + stagger</p>
                <p className="type-caption mt-1 text-muted-foreground">
                  Smooth editorial entrance respecting reduced-motion settings.
                </p>
              </SurfaceCard>
            </motion.div>
            <motion.div variants={scaleIn} whileHover={subtleHover}>
              <SurfaceCard>
                <ShieldCheck className="h-5 w-5 text-secondary" />
                <p className="type-h4 mt-3 text-primary">scaleIn</p>
                <p className="type-caption mt-1 text-muted-foreground">
                  Subtle zoom reveal for cards and modal containers.
                </p>
              </SurfaceCard>
            </motion.div>
            <motion.div variants={fadeUp} whileHover={subtleHover}>
              <SurfaceCard>
                <Sun className="h-5 w-5 text-secondary" />
                <p className="type-h4 mt-3 text-primary">subtleHover</p>
                <p className="type-caption mt-1 text-muted-foreground">
                  Lightweight vertical lift on interactive cards.
                </p>
              </SurfaceCard>
            </motion.div>
          </motion.div>
        </Container>
      </Section>

      {/* 10. Navigation & Footer Preview Notice */}
      <Section tone="muted" spacing="sm">
        <Container>
          <p className="type-eyebrow text-secondary">09 / Live Navigation &amp; Footer</p>
          <h2 className="type-h2 mt-2 text-primary">Integrated Shared Shell</h2>
          <p className="type-body-sm mt-2 text-muted-foreground">
            The production <code>&lt;Navbar /&gt;</code> sits fixed at the top of this view (note
            that <code>/design-system</code> is intentionally omitted from its links), and the
            production <code>&lt;Footer /&gt;</code> renders below.
          </p>
        </Container>
      </Section>

      <Navbar />
      <Footer />
    </div>
  );
}
