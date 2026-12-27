import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ClipboardCheck,
  FileCheck2,
  Gauge,
  Ruler,
  Wrench,
  ArrowRight,
} from 'lucide-react';
import { Container, Section } from '../ui/LayoutPrimitives';
import { Button } from '../ui/Button';
import { ROUTES } from '../../config/navigation';

const PROCESS_STEPS = [
  {
    id: 'survey',
    num: '01',
    title: 'Site & Bill Review',
    subtitle: 'Understand usage & roof layout',
    description:
      'Share recent electricity bills, roof area, and energy priorities so the proposed capacity matches real daytime and evening demand.',
    deliverable: 'Initial requirement checklist',
    icon: Ruler,
  },
  {
    id: 'design',
    num: '02',
    title: 'Sizing & Proposal Blueprint',
    subtitle: 'Transparent equipment & output plan',
    description:
      'Evaluate on-grid, hybrid, or off-grid architectures alongside verified manufacturer options, mounting orientation, and transparent sizing assumptions.',
    deliverable: 'Structured system proposal',
    icon: ClipboardCheck,
  },
  {
    id: 'approvals',
    num: '03',
    title: 'Approvals & Utility Coordination',
    subtitle: 'Documentation & net-metering steps',
    description:
      'Coordinate required local utility documentation, net-metering applications, and applicable policy paperwork based on your jurisdiction.',
    deliverable: 'Application tracking checklist',
    icon: FileCheck2,
  },
  {
    id: 'install',
    num: '04',
    title: 'Mounting & Electrical Installation',
    subtitle: 'Safe, standards-aligned execution',
    description:
      'Structured roof mounting, weatherproof cabling, earthing, surge protection, and inverter integration performed with safety checks throughout.',
    deliverable: 'Installed & inspected array',
    icon: Wrench,
  },
  {
    id: 'care',
    num: '05',
    title: 'Commissioning & Ongoing Care',
    subtitle: 'Handover, monitoring & maintenance',
    description:
      'System testing, safety walkthrough, generation monitoring guidance, and periodic cleaning/inspection schedule to protect long-term output.',
    deliverable: 'Handover docs & care guide',
    icon: Gauge,
  },
] as const;

export function InstallationProcess() {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const current = PROCESS_STEPS[activeIndex];
  const CurrentIcon = current.icon;

  return (
    <Section tone="surface" spacing="md" id="process">
      <Container>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="type-eyebrow text-secondary">How It Works</p>
            <h2 className="type-h1 mt-2 text-primary">
              Five Steps From First Enquiry to Clean Generation.
            </h2>
            <p className="type-body-sm mt-2 text-muted-foreground">
              Typical solar adoption workflow. Exact scope, timelines, and utility steps vary by
              project size, site conditions, and local regulations.
            </p>
          </div>
          <Button
            to={ROUTES.quote}
            variant="secondary"
            size="md"
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Start Step 01
          </Button>
        </div>

        {/* Desktop interactive horizontal stepper */}
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STEPS.map((step, idx) => {
            const StepIcon = step.icon;
            const active = idx === activeIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative flex flex-col items-start rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-primary bg-primary text-warmwhite shadow-md'
                    : 'border-border bg-background text-foreground hover:border-secondary/50 hover:bg-surface-muted'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`font-mono text-xs font-semibold ${
                      active ? 'text-accent' : 'text-secondary'
                    }`}
                  >
                    {step.num}
                  </span>
                  <StepIcon
                    className={`h-4 w-4 ${active ? 'text-accent' : 'text-muted-foreground'}`}
                    aria-hidden="true"
                  />
                </div>
                <p
                  className={`mt-3 font-display text-sm font-semibold leading-snug ${
                    active ? 'text-warmwhite' : 'text-primary'
                  }`}
                >
                  {step.title}
                </p>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    active ? 'text-forest-100/80' : 'text-muted-foreground'
                  }`}
                >
                  {step.subtitle}
                </p>

                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'activeProcessBar'}
                    className="absolute inset-x-3 bottom-0 h-1 rounded-t-full bg-accent"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Expanded detail spotlight */}
        <motion.div
          key={current.id}
          initial={prefersReduced ? false : { opacity: 0.25, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
          className="mt-6 flex flex-col gap-6 rounded-2xl border border-border bg-muted/60 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex max-w-3xl items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-accent">
              <CurrentIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-secondary">
                Step {current.num} of 05
              </p>
              <h3 className="type-h3 mt-0.5 text-primary">{current.title}</h3>
              <p className="type-body mt-2 text-muted-foreground">{current.description}</p>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-border bg-surface px-4 py-3 text-left lg:text-right">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Typical Output
            </p>
            <p className="mt-0.5 text-sm font-semibold text-primary">{current.deliverable}</p>
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}
