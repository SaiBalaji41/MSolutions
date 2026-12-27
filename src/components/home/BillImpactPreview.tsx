import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calculator, Info, Zap } from 'lucide-react';
import { Container, Section } from '../ui/LayoutPrimitives';
import { Button } from '../ui/Button';
import { calculateSolarEstimate, formatINR } from '../../lib/solarCalc';
import { ROUTES } from '../../config/navigation';

export function BillImpactPreview() {
  const prefersReduced = useReducedMotion();
  const [monthlyBill, setMonthlyBill] = useState(6000);
  const [segment, setSegment] = useState<'residential' | 'commercial'>('residential');

  const tariff = segment === 'residential' ? 8 : 11;
  const availableAreaSqFt = segment === 'residential' ? 600 : 2000;

  const estimate = useMemo(
    () =>
      calculateSolarEstimate({
        monthlyBill,
        tariff,
        availableAreaSqFt,
        zoneId: 'south-coastal',
        systemType: 'on-grid',
      }),
    [monthlyBill, tariff, availableAreaSqFt]
  );

  const remainingBill = Math.max(0, monthlyBill - estimate.estimatedMonthlySavings);
  const offsetPct = Math.min(95, Math.max(0, Math.round((estimate.estimatedMonthlySavings / monthlyBill) * 100)));
  const remainingPct = Math.max(5, 100 - offsetPct);

  return (
    <Section tone="background" spacing="md" id="calculator-preview">
      <Container>
        <div className="overflow-hidden rounded-3xl border border-primary/15 bg-primary p-7 text-warmwhite shadow-xl sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left controls */}
            <div className="lg:col-span-5">
              <p className="type-eyebrow text-accent">Interactive Bill Simulator</p>
              <h2 className="type-h1 mt-2 text-warmwhite">
                See How Solar Can Reshape Your Monthly Bill.
              </h2>
              <p className="type-body-sm mt-3 text-forest-100/80">
                Move the slider below to preview an illustrative estimate powered by our transparent
                sizing model. Open the full calculator to edit irradiance, area, and tariff
                assumptions.
              </p>

              {/* Segment switch */}
              <div className="mt-6 inline-flex rounded-full border border-white/15 bg-forest-950/60 p-1">
                {(['residential', 'commercial'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSegment(mode)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
                      segment === mode
                        ? 'bg-accent text-accent-foreground'
                        : 'text-forest-100/80 hover:text-warmwhite'
                    }`}
                  >
                    {mode} (~₹{mode === 'residential' ? 8 : 11}/unit)
                  </button>
                ))}
              </div>

              {/* Slider */}
              <div className="mt-6">
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="bill-impact-slider"
                    className="text-xs font-medium uppercase tracking-wider text-forest-100/80"
                  >
                    Typical Monthly Bill
                  </label>
                  <span className="font-mono text-2xl font-bold text-accent">
                    {formatINR(monthlyBill)}
                  </span>
                </div>
                <input
                  id="bill-impact-slider"
                  type="range"
                  min={2000}
                  max={30000}
                  step={500}
                  value={monthlyBill}
                  onChange={(e) => setMonthlyBill(Number(e.target.value))}
                  className="eco-range eco-range-dark mt-3 w-full"
                  style={{
                    background: `linear-gradient(to right, #c8f169 0%, #c8f169 ${
                      ((monthlyBill - 2000) / 28000) * 100
                    }%, rgba(255,255,255,0.18) ${((monthlyBill - 2000) / 28000) * 100}%)`,
                  }}
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-forest-100/60">
                  <span>₹2,000</span>
                  <span>₹15,000</span>
                  <span>₹30,000</span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button
                  to={`${ROUTES.calculator}?bill=${monthlyBill}`}
                  variant="primary"
                  size="lg"
                  leftIcon={<Calculator className="h-4 w-4" aria-hidden="true" />}
                >
                  Open Full Calculator
                </Button>
                <Button
                  to={ROUTES.quote}
                  variant="outline"
                  size="lg"
                  className="border-white/25 bg-white/5 text-warmwhite hover:border-accent/60 hover:bg-white/10"
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Request a Quote
                </Button>
              </div>
            </div>

            {/* Right visual comparison */}
            <div className="rounded-2xl border border-white/10 bg-forest-950/75 p-6 backdrop-blur-md sm:p-7 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-forest-100/75">
                  Before vs. After (Illustrative Monthly)
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-accent">
                  <Zap className="h-3 w-3" aria-hidden="true" />
                  Est. {offsetPct}% offset
                </span>
              </div>

              {/* Animated horizontal bars */}
              <div className="mt-6 space-y-5">
                <div>
                  <div className="mb-1.5 flex items-baseline justify-between text-sm">
                    <span className="text-forest-100/80">Grid-Only Monthly Bill</span>
                    <span className="font-mono font-semibold text-warmwhite">
                      {formatINR(monthlyBill)}
                    </span>
                  </div>
                  <div className="h-9 w-full overflow-hidden rounded-lg bg-white/10">
                    <div className="flex h-full w-full items-center justify-end bg-gradient-to-r from-slate-500/70 to-slate-400/80 pr-3 font-mono text-xs font-semibold text-forest-950">
                      100% Grid
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-baseline justify-between text-sm">
                    <span className="text-accent">Est. Remaining Bill With Solar</span>
                    <span className="font-mono font-semibold text-accent">
                      {formatINR(remainingBill)}
                    </span>
                  </div>
                  <div className="flex h-9 w-full overflow-hidden rounded-lg bg-white/10">
                    <motion.div
                      animate={{ width: `${remainingPct}%` }}
                      transition={
                        prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 24 }
                      }
                      className="flex h-full items-center justify-center bg-white/25 font-mono text-[11px] font-semibold text-warmwhite"
                    >
                      {remainingPct >= 18 ? `${remainingPct}%` : ''}
                    </motion.div>
                    <motion.div
                      animate={{ width: `${100 - remainingPct}%` }}
                      transition={
                        prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 24 }
                      }
                      className="flex h-full items-center justify-center bg-accent font-mono text-[11px] font-bold text-accent-foreground"
                    >
                      Solar Offset
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* 3 compact KPI outputs */}
              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-primary/50 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-forest-100/65">
                    Est. System Size
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-warmwhite">
                    {estimate.recommendedKw.toFixed(1)} kW
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-primary/50 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-forest-100/65">
                    Est. Monthly Yield
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-accent">
                    {Math.round(estimate.estimatedMonthlyGenerationKwh)} kWh
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-primary/50 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-forest-100/65">
                    Est. Annual Savings
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-warmwhite">
                    {formatINR(estimate.estimatedMonthlySavings * 12)}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-[11px] leading-relaxed text-forest-100/75">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  Preliminary planning estimate only (assumes {segment === 'residential' ? '₹8' : '₹11'}/kWh tariff, on-grid net-metering, 0.78 performance ratio, indicative yield). Actual generation and savings depend on site survey, shading, local utility rules, and final tariff.
                </span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
