import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Compass, Info } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { FormLabel, HelperText, Input, Select } from '../components/ui/FormControls';
import {
  recommendSolarSystem,
  type PreferenceOption,
  type PropertyType,
} from '../lib/solarRecommendations';
import { formatINR } from '../lib/solarCalc';
import { trackEvent } from '../lib/analytics';
import { siteConfig } from '../config/site';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Telangana',
  'Tamil Nadu',
  'Karnataka',
  'Kerala',
  'Maharashtra',
  'Gujarat',
  'Rajasthan',
  'Uttar Pradesh',
  'Madhya Pradesh',
  'West Bengal',
  'Delhi NCR',
  'Other / Not Listed',
];

const SHADING_FACTORS: Record<string, { label: string; factor: number }> = {
  clear: { label: 'Mostly unshaded (South / open roof)', factor: 1.0 },
  partial: { label: 'Light / partial shading', factor: 0.85 },
  unsure: { label: 'Not sure (uses conservative factor)', factor: 0.9 },
};

// Transparent editable baseline engineering constants (NO fabricated prices or subsidies)
const BASE_PEAK_SUN_HOURS = 4.2; // Conservative indicative Indian average (verify with site irradiance data)
const BASE_SYSTEM_PR = 0.78; // Typical AC performance ratio accounting for inverter/wiring/heat losses
const SQFT_PER_KW = 95;

export function SolarCalculatorPage() {
  const [params] = useSearchParams();
  const [state, setState] = useState(params.get('state') || 'Andhra Pradesh');
  const [city, setCity] = useState(params.get('location') || '');
  const [monthlyBill, setMonthlyBill] = useState(params.get('bill') || '6000');
  const [monthlyKwh, setMonthlyKwh] = useState('');
  const [tariff, setTariff] = useState('');
  const [roofArea, setRoofArea] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('residential');
  const [preference, setPreference] = useState<PreferenceOption>('not-sure');
  const [shading, setShading] = useState('unsure');
  const [hasOutages, setHasOutages] = useState(false);
  const [optionalPricePerKw, setOptionalPricePerKw] = useState('');

  const handleInteraction = () => {
    trackEvent('calculator_started', { propertyType });
  };

  const results = useMemo(() => {
    const billVal = Math.max(0, Number(monthlyBill) || 0);
    const tariffVal = Number(tariff) > 0 ? Number(tariff) : 0;
    const kwhVal = Number(monthlyKwh) > 0 ? Number(monthlyKwh) : 0;
    const areaVal = Number(roofArea) > 0 ? Number(roofArea) : 0;
    const shadeFactor = SHADING_FACTORS[shading]?.factor ?? 0.9;

    // Determine monthly kWh demand cleanly without silently inventing tariff when consumption is provided
    const effectiveTariff = tariffVal > 0 ? tariffVal : 0;
    const estimatedDemandKwh =
      kwhVal > 0
        ? kwhVal
        : billVal > 0 && effectiveTariff > 0
        ? billVal / effectiveTariff
        : billVal > 0
        ? billVal / 8 // Clearly disclosed provisional ratio ONLY when neither kWh nor tariff supplied
        : 0;
    const usedProvisionalTariff = kwhVal <= 0 && effectiveTariff <= 0 && billVal > 0;

    // kWh/kW/day = peakSunHours * performanceRatio * shadingFactor
    const dailyGenPerKw = BASE_PEAK_SUN_HOURS * BASE_SYSTEM_PR * shadeFactor;
    const monthlyGenPerKw = dailyGenPerKw * 30;

    const requiredKw = estimatedDemandKwh > 0 ? Math.max(1, estimatedDemandKwh / monthlyGenPerKw) : 0;
    const areaMaxKw = areaVal > 0 ? Math.max(0.5, areaVal / SQFT_PER_KW) : null;
    const recommendedKw =
      requiredKw > 0
        ? Math.max(
            1,
            Math.round((areaMaxKw !== null ? Math.min(requiredKw, areaMaxKw) : requiredKw) * 2) / 2
          )
        : 0;
    const isAreaLimited = areaMaxKw !== null && requiredKw > areaMaxKw;

    const dailyGenKwh = recommendedKw * dailyGenPerKw;
    const monthlyGenKwh = dailyGenKwh * 30;
    const annualGenKwh = dailyGenKwh * 365;

    // Distinguish energy generated from bill savings (only computed if tariff or bill basis exists)
    const billSavingsBasis =
      effectiveTariff > 0
        ? Math.min(monthlyGenKwh * effectiveTariff, billVal > 0 ? billVal : Infinity)
        : usedProvisionalTariff
        ? billVal * Math.min(1, monthlyGenKwh / Math.max(1, estimatedDemandKwh))
        : null;

    // Optional cost/payback ONLY calculated when the user enters their own price-per-kW assumption
    const userPrice = Number(optionalPricePerKw) > 0 ? Number(optionalPricePerKw) : 0;
    const userCostEstimate = userPrice > 0 && recommendedKw > 0 ? recommendedKw * userPrice : null;
    const userPaybackYears =
      userCostEstimate && billSavingsBasis && billSavingsBasis > 0
        ? userCostEstimate / (billSavingsBasis * 12)
        : null;

    const recommendation = recommendSolarSystem({
      preference,
      propertyType,
      hasFrequentOutages: hasOutages,
      monthlyConsumptionKwh: estimatedDemandKwh || undefined,
    });

    return {
      estimatedDemandKwh: Math.round(estimatedDemandKwh),
      usedProvisionalTariff,
      recommendedKw,
      isAreaLimited,
      areaMaxKw: areaMaxKw ? Number(areaMaxKw.toFixed(1)) : null,
      dailyGenKwh: Number(dailyGenKwh.toFixed(1)),
      monthlyGenKwh: Math.round(monthlyGenKwh),
      annualGenKwh: Math.round(annualGenKwh),
      monthlyBillSavings: billSavingsBasis !== null ? Math.round(billSavingsBasis) : null,
      userCostEstimate: userCostEstimate ? Math.round(userCostEstimate) : null,
      userPaybackYears: userPaybackYears ? Number(userPaybackYears.toFixed(1)) : null,
      recommendation,
      shadeFactor,
    };
  }, [monthlyBill, monthlyKwh, tariff, roofArea, propertyType, preference, shading, hasOutages, optionalPricePerKw]);

  const quoteQuery = new URLSearchParams({
    source: 'solar-calculator',
    state,
    ...(city ? { city } : {}),
    propertyType,
    bill: monthlyBill || '',
    ...(monthlyKwh ? { kwh: monthlyKwh } : {}),
    ...(results.recommendedKw > 0 ? { kw: String(results.recommendedKw) } : {}),
    installationType: results.recommendation.recommendedType,
  }).toString();

  return (
    <>
      <SeoHead
        title="Solar Savings Calculator | Preliminary Sizing & Recommendation — MSolutions"
        description="Estimate preliminary solar system size, daily/monthly/annual generation, and system-type recommendations using transparent configurable assumptions."
        path="/solar-calculator"
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Solar Calculator',
              item: `${siteConfig.siteUrl}/solar-calculator`,
            },
          ],
        }}
      />

      <PageHero
        eyebrow="Interactive Planning Tool"
        title="Solar Savings & Requirement Calculator"
        description="Preliminary estimator separating energy generated (kWh) from bill savings (INR). No fabricated prices, subsidies, or guaranteed payback claims."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Solar Calculator' }]}
      />

      <Section tone="background" spacing="md">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Inputs */}
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8 lg:col-span-5">
              <h2 className="type-h3 text-primary">Your Energy &amp; Site Inputs</h2>
              <p className="type-caption mt-1 text-muted-foreground">
                Optional fields can be left blank — the tool adapts transparently.
              </p>

              <div className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FormLabel htmlFor="sc-state">State</FormLabel>
                    <Select
                      id="sc-state"
                      value={state}
                      onChange={(e) => {
                        setState(e.target.value);
                        handleInteraction();
                      }}
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <FormLabel htmlFor="sc-city">City / Location</FormLabel>
                    <Input
                      id="sc-city"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        handleInteraction();
                      }}
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FormLabel htmlFor="sc-bill">Monthly Bill (INR)</FormLabel>
                    <Input
                      id="sc-bill"
                      type="number"
                      min={0}
                      step={500}
                      value={monthlyBill}
                      onChange={(e) => {
                        setMonthlyBill(e.target.value);
                        handleInteraction();
                      }}
                      placeholder="e.g., 6000"
                    />
                  </div>
                  <div>
                    <FormLabel htmlFor="sc-kwh">Monthly kWh (Optional)</FormLabel>
                    <Input
                      id="sc-kwh"
                      type="number"
                      min={0}
                      value={monthlyKwh}
                      onChange={(e) => {
                        setMonthlyKwh(e.target.value);
                        handleInteraction();
                      }}
                      placeholder="If known"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FormLabel htmlFor="sc-tariff">Tariff ₹/kWh (Optional)</FormLabel>
                    <Input
                      id="sc-tariff"
                      type="number"
                      min={0}
                      step={0.5}
                      value={tariff}
                      onChange={(e) => setTariff(e.target.value)}
                      placeholder="If known"
                    />
                  </div>
                  <div>
                    <FormLabel htmlFor="sc-area">Rooftop Area sq ft (Optional)</FormLabel>
                    <Input
                      id="sc-area"
                      type="number"
                      min={0}
                      step={50}
                      value={roofArea}
                      onChange={(e) => setRoofArea(e.target.value)}
                      placeholder="If known"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FormLabel htmlFor="sc-prop">Property Type</FormLabel>
                    <Select
                      id="sc-prop"
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                    >
                      <option value="residential">Residential</option>
                      <option value="commercial">Commercial</option>
                      <option value="industrial">Industrial</option>
                    </Select>
                  </div>
                  <div>
                    <FormLabel htmlFor="sc-pref">Installation Preference</FormLabel>
                    <Select
                      id="sc-pref"
                      value={preference}
                      onChange={(e) => setPreference(e.target.value as PreferenceOption)}
                    >
                      <option value="not-sure">Not sure</option>
                      <option value="on-grid">On-grid</option>
                      <option value="off-grid">Off-grid</option>
                      <option value="hybrid">Hybrid</option>
                    </Select>
                  </div>
                </div>

                <div>
                  <FormLabel htmlFor="sc-shade">Roof Orientation &amp; Shading</FormLabel>
                  <Select id="sc-shade" value={shading} onChange={(e) => setShading(e.target.value)}>
                    {Object.entries(SHADING_FACTORS).map(([key, item]) => (
                      <option key={key} value={key}>
                        {item.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={hasOutages}
                    onChange={(e) => setHasOutages(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>Frequent power cuts / backup power required</span>
                </label>

                <div className="border-t border-border pt-4">
                  <FormLabel htmlFor="sc-price">
                    Optional Custom Cost Assumption (₹ / kW)
                  </FormLabel>
                  <Input
                    id="sc-price"
                    type="number"
                    min={0}
                    step={1000}
                    value={optionalPricePerKw}
                    onChange={(e) => setOptionalPricePerKw(e.target.value)}
                    placeholder="Leave blank (no default price invented)"
                  />
                  <HelperText>
                    Cost &amp; payback appear ONLY if you enter your own planning rate.
                  </HelperText>
                </div>
              </div>
            </div>

            {/* Results + Recommendation */}
            <div className="space-y-6 lg:col-span-7">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl bg-primary p-5 text-warmwhite">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-forest-100/75">
                    Est. System Size
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-accent">
                    {results.recommendedKw > 0 ? `${results.recommendedKw}` : '—'}{' '}
                    <span className="text-base font-medium text-warmwhite">kW</span>
                  </p>
                  <p className="mt-1 text-[11px] text-forest-100/75">Preliminary estimate</p>
                </div>

                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Daily Generation
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-primary">
                    {results.dailyGenKwh} <span className="text-xs font-medium">kWh</span>
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Monthly Generation
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-primary">
                    {results.monthlyGenKwh.toLocaleString('en-IN')}{' '}
                    <span className="text-xs font-medium">kWh</span>
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Annual Generation
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-primary">
                    {results.annualGenKwh.toLocaleString('en-IN')}{' '}
                    <span className="text-xs font-medium">kWh</span>
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Est. Monthly Bill Offset (Separate from Generation)
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-secondary">
                    {results.monthlyBillSavings !== null
                      ? formatINR(results.monthlyBillSavings)
                      : 'Enter bill or tariff'}
                  </p>
                  {results.usedProvisionalTariff && (
                    <p className="mt-1 text-[11px] text-amber-800">
                      Uses provisional ₹8/kWh ratio since tariff &amp; kWh were left blank.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Cost &amp; Simple Payback (User-Supplied Rate Only)
                  </p>
                  {results.userCostEstimate ? (
                    <>
                      <p className="mt-2 font-display text-xl font-bold text-primary">
                        {formatINR(results.userCostEstimate)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {results.userPaybackYears
                          ? `~${results.userPaybackYears} yrs simple ratio (excludes financing/escalation)`
                          : 'Enter bill/tariff to estimate ratio'}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Not calculated until verified pricing or your custom ₹/kW planning figure is
                      entered. Subsidies are never assumed.
                    </p>
                  )}
                </div>
              </div>

              {results.isAreaLimited && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <p>
                    Entered rooftop area limits sizing to roughly{' '}
                    <strong>{results.areaMaxKw} kW</strong> based on ~{SQFT_PER_KW} sq ft/kW.
                  </p>
                </div>
              )}

              {/* System Recommendation Card */}
              <div className="rounded-2xl border border-secondary/30 bg-forest-50/70 p-6">
                <div className="flex items-center gap-2 text-secondary">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                  <span className="type-eyebrow">Preliminary System Recommendation</span>
                </div>
                <h3 className="type-h3 mt-2 text-primary">{results.recommendation.title}</h3>
                <p className="type-body-sm mt-2 text-foreground">{results.recommendation.reason}</p>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-primary">Suitable Applications</p>
                    <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                      {results.recommendation.suitableApplications.map((a) => (
                        <li key={a} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-primary">
                      Needed for Final Engineering Assessment
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                      {results.recommendation.requiredForAssessment.map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Assumptions & Limitations */}
              <div className="rounded-xl border border-border bg-surface p-5 text-xs leading-relaxed text-muted-foreground">
                <p className="font-semibold text-primary">Transparent Assumptions &amp; Limitations</p>
                <p className="mt-1.5">
                  Peak sun hours: <strong>{BASE_PEAK_SUN_HOURS} hrs/day</strong> (conservative
                  placeholder — actual irradiance varies by location and season) • Performance ratio:{' '}
                  <strong>{BASE_SYSTEM_PR}</strong> • Shading factor:{' '}
                  <strong>{results.shadeFactor}</strong> • Area density:{' '}
                  <strong>~{SQFT_PER_KW} sq ft/kW</strong>. These estimates are informational and
                  do <strong>not</strong> guarantee savings, generation, pricing, or subsidy
                  eligibility.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/request-quote?${quoteQuery}`}
                  onClick={() => trackEvent('calculator_completed', { kw: results.recommendedKw })}
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-accent hover:bg-forest-800"
                >
                  Request a Detailed Quote
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center rounded-md border border-border bg-surface px-5 py-3.5 text-sm font-semibold text-primary hover:border-secondary"
                >
                  Book Consultation
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
