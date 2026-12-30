import { ArrowRight, CheckCircle2, ClipboardCheck, ShieldCheck, Wrench } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { Button } from '../components/ui/Button';
import { ROUTES } from '../config/navigation';

interface ServicesPageProps {
  mode: 'installation' | 'maintenance';
}

const INSTALLATION_ITEMS = [
  {
    title: 'Site Survey & Shade Assessment',
    description:
      'Review roof geometry, structural load capacity, azimuth orientation, obstruction shading, and historical electricity bills prior to engineering.',
  },
  {
    title: 'System Engineering & Equipment Matching',
    description:
      'Select coordinated modules, inverter architecture (on-grid, hybrid, or off-grid), mounting structure, DC/AC cabling, and surge protection.',
  },
  {
    title: 'Mounting & Electrical Execution',
    description:
      'Install non-penetrating or anchored racking, weatherproof conduit runs, earthing pits, lightning arrestors, and inverter terminations.',
  },
  {
    title: 'Testing, Commissioning & Documentation',
    description:
      'Perform open-circuit voltage, insulation, and protection checks followed by utility coordination notes and user handover documentation.',
  },
] as const;

const MAINTENANCE_ITEMS = [
  {
    title: 'Periodic Panel Cleaning Schedule',
    description:
      'Remove accumulated dust, bird droppings, and pollen using safe low-pressure soft-water routines to reduce soiling losses.',
  },
  {
    title: 'Electrical & Visual Inspection',
    description:
      'Inspect MC4 connectors, combiner boxes, conduit seals, mounting fasteners, earthing continuity, and inverter fault logs.',
  },
  {
    title: 'Performance Monitoring Review',
    description:
      'Compare actual inverter generation trends against seasonal expectations to spot shading changes, string dropouts, or grid trips early.',
  },
  {
    title: 'Preventive Care & Troubleshooting',
    description:
      'Structured support workflow for inverter alerts, breaker trips, and post-weather structural verification (service SLAs confirmed per contract).',
  },
] as const;

export function ServicesPage({ mode }: ServicesPageProps) {
  const isInstall = mode === 'installation';
  const items = isInstall ? INSTALLATION_ITEMS : MAINTENANCE_ITEMS;
  const Icon = isInstall ? ClipboardCheck : Wrench;

  return (
    <div>
      <SeoHead
        title={
          isInstall
            ? 'Solar Installation Services | MSolutions'
            : 'Solar Maintenance & Support Services | MSolutions'
        }
        description={
          isInstall
            ? 'Structured rooftop and ground-mount solar installation workflow covering site survey, engineering, safe execution, and commissioning.'
            : 'Preventive solar maintenance, cleaning guidance, electrical inspections, and inverter support to sustain long-term generation.'
        }
        path={isInstall ? '/services/installation' : '/services/maintenance'}
      />

      <PageHero
        eyebrow={isInstall ? 'Installation Services' : 'O&M & Support'}
        title={
          isInstall
            ? 'Solar Installation Services Built for Long-Term Safety.'
            : 'Maintenance & Support to Protect Your Generation.'
        }
        description={
          isInstall
            ? 'A clear, documented workflow from initial site evaluation through safe mounting, electrical protection, and system handover. Exact service availability confirmed during quotation.'
            : 'Practical preventive care, electrical inspection checklists, and troubleshooting workflows designed to keep solar systems operating safely and reliably.'
        }
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Solutions', to: '/solutions' },
          { label: isInstall ? 'Installation Services' : 'Maintenance & Support' },
        ]}
      />

      <Section tone="background" spacing="md">
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            {items.map((item, idx) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-secondary">
                    0{idx + 1}
                  </span>
                </div>
                <h2 className="type-h3 mt-4 text-primary">{item.title}</h2>
                <p className="type-body-sm mt-2 text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-dashed border-primary/25 bg-muted/60 p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
              <div className="text-sm text-foreground">
                <p className="font-semibold text-primary">Scope &amp; Availability Notice</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Installation timelines, O&amp;M visit intervals, response SLAs, and warranty
                  terms are finalized in each written project agreement based on location and system
                  architecture.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              to={ROUTES.requestQuote}
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              {isInstall ? 'Request Installation Quote' : 'Request Maintenance Support'}
            </Button>
            <Button
              to={isInstall ? '/services/maintenance' : '/services/installation'}
              variant="outline"
              size="lg"
              leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            >
              {isInstall ? 'View Maintenance Services' : 'View Installation Services'}
            </Button>
          </div>
        </Container>
      </Section>
    </div>
  );
}
export default ServicesPage;
