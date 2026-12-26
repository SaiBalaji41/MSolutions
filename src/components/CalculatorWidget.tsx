import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, SlidersHorizontal } from 'lucide-react';
import {
  DEFAULT_ASSUMPTIONS,
  SOLAR_ZONES,
  calculateSolarEstimate,
  formatINR,
  formatShortINR,
  type CalculatorSystemType,
} from '../lib/solarCalc';

interface CalculatorWidgetProps {
  compact?: boolean;
  initialMonthlyBill?: number;
}

export function CalculatorWidget({ compact = false, initialMonthlyBill }: CalculatorWidgetProps) {
  const [monthlyBill, setMonthlyBill] = useState(() =>
    initialMonthlyBill && Number.isFinite(initialMonthlyBill)
      ? Math.min(150000, Math.max(1500, initialMonthlyBill))
      : 6000
  );
  const [tariff, setTariff] = useState(8);
  const [availableArea, setAvailableArea] = useState(600);
  const [zoneId, setZoneId] = useState(SOLAR_ZONES[0].id);
  const [systemType, setSystemType] = useState<CalculatorSystemType>('on-grid');
  const [showAssumptions, setShowAssumptions] = useState(false);

  const [costPerKw, setCostPerKw] = useState(DEFAULT_ASSUMPTIONS.costPerKwOnGrid);
  const [performanceRatio, setPerformanceRatio] = useState(DEFAULT_ASSUMPTIONS.performanceRatio);

  const handleSystemTypeChange = (next: CalculatorSystemType) => {
    setSystemType(next);
    setCostPerKw(
      next === 'hybrid'
        ? DEFAULT_ASSUMPTIONS.costPerKwHybrid
        : next === 'off-grid'
        ? DEFAULT_ASSUMPTIONS.costPerKwOffGrid
        : DEFAULT_ASSUMPTIONS.costPerKwOnGrid
    );
  };

  const result = useMemo(
    () =>
      calculateSolarEstimate({
        monthlyBill,
        tariff,
        availableAreaSqFt: availableArea,
        zoneId,
        systemType,
        assumptions: {
          performanceRatio,
          costPerKwOnGrid: systemType === 'on-grid' ? costPerKw : DEFAULT_ASSUMPTIONS.costPerKwOnGrid,
          costPerKwHybrid: systemType === 'hybrid' ? costPerKw : DEFAULT_ASSUMPTIONS.costPerKwHybrid,
          costPerKwOffGrid: systemType === 'off-grid' ? costPerKw : DEFAULT_ASSUMPTIONS.costPerKwOffGrid,
        },
      }),
    [monthlyBill, tariff, availableArea, zoneId, systemType, costPerKw, performanceRatio]
  );

  const maxChart = Math.max(
    1,
    ...result.projections.map((p) => Math.max(p.cumulativeSavings, p.cumulativeGridSpend))
  );

  const quoteQuery = new URLSearchParams({
    type: 'quotation',
    segment: result.recommendedKw >= 15 ? 'commercial' : 'residential',
    bill: String(monthlyBill),
    note: `Calculator estimate: ${result.recommendedKw} kW ${systemType} (${availableArea} sq ft, ${result.zoneUsed.label})`,
  }).toString();

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Controls */}
      <div className="rounded-3xl border border-softgrey bg-white p-6 shadow-soft-card sm:p-8 lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-forest-900">Your Site Inputs</h3>
          <button
            type="button"
            onClick={() => setShowAssumptions((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-softgrey px-2.5 py-1.5 text-xs font-medium text-forest-900 transition-colors hover:bg-forest-50"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-forest-700" />
            Assumptions
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* System Type */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-mutedgreen">
              System Type
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-softgrey p-1">
              {(['on-grid', 'hybrid', 'off-grid'] as CalculatorSystemType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleSystemTypeChange(type)}
                  className={`rounded-lg py-2 text-xs font-semibold capitalize transition-all ${
                    systemType === type
                      ? 'bg-forest-900 text-limeaccent-400 shadow-sm'
                      : 'text-charcoal hover:bg-white/60'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Monthly Bill */}
          <div>
            <div className="flex items-end justify-between">
              <label htmlFor="calc-bill" className="text-sm font-medium text-charcoal">
                Monthly Electricity Bill
              </label>
              <span className="font-display text-xl font-bold text-forest-900">
                {formatINR(monthlyBill)}
              </span>
            </div>
            <input
              id="calc-bill"
              type="range"
              min={1500}
              max={150000}
              step={500}
              value={monthlyBill}
              onChange={(e) => setMonthlyBill(Number(e.target.value))}
              className="eco-range mt-3 w-full"
              style={{
                background: `linear-gradient(to right, #1e754d ${
                  ((monthlyBill - 1500) / (150000 - 1500)) * 100
                }%, #e9eee9 ${((monthlyBill - 1500) / (150000 - 1500)) * 100}%)`,
              }}
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-mutedgreen">
              <span>₹1.5k</span>
              <span>₹1.5L</span>
            </div>
          </div>

          {/* Tariff & Area */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="calc-tariff" className="block text-xs font-semibold text-charcoal">
                Tariff (₹ / kWh)
              </label>
              <input
                id="calc-tariff"
                type="number"
                min={2}
                max={20}
                step={0.5}
                value={tariff}
                onChange={(e) => setTariff(Math.max(2, Number(e.target.value) || 8))}
                className="mt-1.5 w-full rounded-xl border border-softgrey bg-warmwhite px-3.5 py-2.5 font-mono text-sm text-charcoal focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="calc-area" className="block text-xs font-semibold text-charcoal">
                Available Area (sq ft)
              </label>
              <input
                id="calc-area"
                type="number"
                min={100}
                max={50000}
                step={50}
                value={availableArea}
                onChange={(e) => setAvailableArea(Math.max(100, Number(e.target.value) || 400))}
                className="mt-1.5 w-full rounded-xl border border-softgrey bg-warmwhite px-3.5 py-2.5 font-mono text-sm text-charcoal focus:border-forest-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Location / Sun Zone */}
          <div>
            <label htmlFor="calc-zone" className="block text-xs font-semibold text-charcoal">
              Location / Sun Zone
            </label>
            <select
              id="calc-zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-softgrey bg-warmwhite px-3.5 py-2.5 text-sm text-charcoal focus:border-forest-700 focus:outline-none"
            >
              {SOLAR_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label} (~{z.peakSunHours} peak sun hrs)
                </option>
              ))}
            </select>
          </div>

          {/* Editable Assumptions Drawer */}
          {showAssumptions && (
            <div className="space-y-3 rounded-2xl border border-forest-100 bg-forest-50 p-4">
              <p className="text-xs font-semibold text-forest-900">
                Editable Estimation Parameters
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="calc-cost-kw" className="block text-[11px] font-medium text-mutedgreen">
                    Indicative Cost (₹/kW)
                  </label>
                  <input
                    id="calc-cost-kw"
                    type="number"
                    min={30000}
                    max={150000}
                    step={1000}
                    value={costPerKw}
                    onChange={(e) => setCostPerKw(Math.max(30000, Number(e.target.value) || 58000))}
                    className="mt-1 w-full rounded-lg border border-forest-100 bg-white px-3 py-1.5 font-mono text-xs text-charcoal"
                  />
                </div>
                <div>
                  <label htmlFor="calc-pr" className="block text-[11px] font-medium text-mutedgreen">
                    Performance Ratio (0.6–0.9)
                  </label>
                  <input
                    id="calc-pr"
                    type="number"
                    min={0.6}
                    max={0.9}
                    step={0.02}
                    value={performanceRatio}
                    onChange={(e) =>
                      setPerformanceRatio(Math.min(0.9, Math.max(0.6, Number(e.target.value) || 0.78)))
                    }
                    className="mt-1 w-full rounded-lg border border-forest-100 bg-white px-3 py-1.5 font-mono text-xs text-charcoal"
                  />
                </div>
              </div>
              <p className="text-[10px] leading-relaxed text-mutedgreen">
                Assumes ~{DEFAULT_ASSUMPTIONS.sqFtPerKw} sq ft/kW,{' '}
                {DEFAULT_ASSUMPTIONS.annualEscalationRate * 100}% annual tariff escalation, and{' '}
                {DEFAULT_ASSUMPTIONS.annualDegradationRate * 100}% annual degradation. Subsidies are
                excluded by default unless confirmed for eligible schemes.
              </p>
            </div>
          )}

          {result.isAreaLimited && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-300/70 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                Your roof area limits capacity to ~<strong>{result.maxKwByArea} kW</strong> (below
                the ~{result.requiredKwByUsage} kW needed to offset the full bill).
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Outputs */}
      <div className="flex flex-col gap-5 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-forest-900 p-5 text-warmwhite">
            <p className="font-mono text-[10px] uppercase tracking-wider text-forest-100/70">
              Est. Capacity
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-limeaccent-400">
              {result.recommendedKw} <span className="text-base font-medium text-warmwhite">kW</span>
            </p>
            <p className="mt-1 text-[11px] text-forest-100/75 capitalize">{systemType} estimate</p>
          </div>

          <div className="rounded-2xl border border-softgrey bg-white p-5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-mutedgreen">
              Monthly Gen.
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-forest-900">
              {result.estimatedMonthlyGenerationKwh.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-[11px] text-mutedgreen">kWh / month (est.)</p>
          </div>

          <div className="rounded-2xl border border-softgrey bg-white p-5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-mutedgreen">
              Monthly Savings
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-forest-700">
              {formatShortINR(result.estimatedMonthlySavings)}
            </p>
            <p className="mt-1 text-[11px] text-mutedgreen">Year 1 estimate</p>
          </div>

          <div className="rounded-2xl border border-softgrey bg-white p-5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-mutedgreen">
              Payback (Est.)
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-forest-900">
              {result.estimatedPaybackYears} <span className="text-sm font-medium">yrs</span>
            </p>
            <p className="mt-1 text-[11px] text-mutedgreen">
              Cost ~{formatShortINR(result.indicativeTotalCost)}
            </p>
          </div>
        </div>

        {/* Projection Chart */}
        <div className="flex-1 rounded-3xl border border-softgrey bg-forest-950 p-6 text-warmwhite sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold">
                Cumulative Savings vs. Grid Spend (Estimate)
              </h3>
              <p className="text-xs text-forest-100/65">{result.zoneUsed.note}</p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-limeaccent-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-limeaccent-400" />
                Solar Savings
              </span>
              <span className="flex items-center gap-1.5 text-forest-100/65">
                <span className="h-2.5 w-2.5 rounded-sm bg-white/20" />
                Grid Spend
              </span>
            </div>
          </div>

          <div className="mt-7 grid h-44 grid-cols-6 items-end gap-3 sm:gap-5">
            {result.projections.map((pt) => (
              <div key={pt.year} className="group flex h-full flex-col items-center justify-end gap-2">
                <div className="relative flex h-full w-full items-end justify-center gap-1">
                  <div
                    className="w-1/2 max-w-[24px] rounded-t-md bg-white/18 transition-all duration-300"
                    style={{ height: `${Math.max(8, (pt.cumulativeGridSpend / maxChart) * 100)}%` }}
                    title={`Year ${pt.year} grid spend: ${formatINR(pt.cumulativeGridSpend)}`}
                  />
                  <div
                    className="w-1/2 max-w-[24px] rounded-t-md bg-gradient-to-t from-forest-700 to-limeaccent-400 transition-all duration-300"
                    style={{ height: `${Math.max(8, (pt.cumulativeSavings / maxChart) * 100)}%` }}
                    title={`Year ${pt.year} savings: ${formatINR(pt.cumulativeSavings)}`}
                  />
                </div>
                <span className="font-mono text-[10px] text-forest-100/70">Yr {pt.year}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
            <div className="text-xs text-forest-100/80">
              25-yr indicative savings:{' '}
              <strong className="font-display text-base text-limeaccent-400">
                {formatShortINR(result.twentyFiveYearSavings)}
              </strong>{' '}
              • Est. CO₂ offset: <strong>{result.co2AvoidedTonnes25Yr} t</strong>
            </div>

            <Link
              to={`/contact?${quoteQuery}`}
              className="group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-limeaccent-400 px-4 py-2.5 text-xs font-semibold text-forest-950 transition-colors hover:bg-limeaccent-300"
            >
              Request Site Quotation
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {!compact && (
          <p className="text-xs leading-relaxed text-mutedgreen">
            <strong>Estimate disclaimer:</strong> All values shown above are illustrative planning
            estimates — not guaranteed savings, final pricing, or confirmed subsidy awards. Final
            system design requires a physical roof audit, electrical inspection, and verified
            manufacturer datasheets.
          </p>
        )}
      </div>
    </div>
  );
}
