export type CalculatorSystemType = 'on-grid' | 'hybrid' | 'off-grid';

export interface SolarZone {
  id: string;
  label: string;
  peakSunHours: number;
  note: string;
}

export const SOLAR_ZONES: SolarZone[] = [
  {
    id: 'south-coastal',
    label: 'South / Coastal India (Indicative)',
    peakSunHours: 4.5,
    note: 'Higher annual sun yield assumption (~135 kWh/kW/month gross before losses).',
  },
  {
    id: 'west-central',
    label: 'West / Central India (Indicative)',
    peakSunHours: 4.8,
    note: 'Strong solar irradiance assumption (~144 kWh/kW/month gross before losses).',
  },
  {
    id: 'north-east',
    label: 'North / East India (Indicative)',
    peakSunHours: 4.0,
    note: 'Conservative seasonal yield assumption (~120 kWh/kW/month gross before losses).',
  },
];

export interface CalculatorAssumptions {
  performanceRatio: number; // e.g., 0.78 system efficiency factor
  sqFtPerKw: number; // e.g., 95 sq ft per kW
  costPerKwOnGrid: number; // INR/kW editable placeholder
  costPerKwHybrid: number; // INR/kW editable placeholder
  costPerKwOffGrid: number; // INR/kW editable placeholder
  annualEscalationRate: number; // 0.04 = 4%/yr
  annualDegradationRate: number; // 0.004 = 0.4%/yr
}

export const DEFAULT_ASSUMPTIONS: CalculatorAssumptions = {
  performanceRatio: 0.78,
  sqFtPerKw: 95,
  costPerKwOnGrid: 58000,
  costPerKwHybrid: 78000,
  costPerKwOffGrid: 86000,
  annualEscalationRate: 0.04,
  annualDegradationRate: 0.004,
};

export interface CalculatorInput {
  monthlyBill: number;
  tariff: number;
  availableAreaSqFt: number;
  zoneId: string;
  systemType: CalculatorSystemType;
  assumptions?: Partial<CalculatorAssumptions>;
}

export interface YearlyProjection {
  year: number;
  cumulativeSavings: number;
  cumulativeGridSpend: number;
}

export interface CalculatorOutput {
  estimatedMonthlyUnits: number;
  requiredKwByUsage: number;
  maxKwByArea: number;
  recommendedKw: number;
  isAreaLimited: boolean;
  estimatedMonthlyGenerationKwh: number;
  estimatedAnnualGenerationKwh: number;
  estimatedMonthlySavings: number;
  indicativeCostPerKw: number;
  indicativeTotalCost: number;
  estimatedPaybackYears: number;
  twentyFiveYearSavings: number;
  co2AvoidedTonnes25Yr: number;
  zoneUsed: SolarZone;
  projections: YearlyProjection[];
}

export function calculateSolarEstimate(input: CalculatorInput): CalculatorOutput {
  const cfg: CalculatorAssumptions = {
    ...DEFAULT_ASSUMPTIONS,
    ...(input.assumptions ?? {}),
  };

  const monthlyBill = Math.max(500, Number.isFinite(input.monthlyBill) ? input.monthlyBill : 5000);
  const tariff = Math.max(1, Number.isFinite(input.tariff) ? input.tariff : 8);
  const availableAreaSqFt = Math.max(
    100,
    Number.isFinite(input.availableAreaSqFt) ? input.availableAreaSqFt : 400
  );

  const zoneUsed = SOLAR_ZONES.find((z) => z.id === input.zoneId) ?? SOLAR_ZONES[0];

  // kWh generated per kW per month = Peak Sun Hours * 30 * Performance Ratio
  const monthlyGenPerKw = zoneUsed.peakSunHours * 30 * cfg.performanceRatio;
  const estimatedMonthlyUnits = monthlyBill / tariff;
  const requiredKwByUsage = Math.max(1, estimatedMonthlyUnits / monthlyGenPerKw);
  const maxKwByArea = Math.max(1, Math.floor((availableAreaSqFt / cfg.sqFtPerKw) * 10) / 10);

  const rawRecommended = Math.min(requiredKwByUsage, maxKwByArea);
  const recommendedKw = Math.max(1, Math.round(rawRecommended * 2) / 2);
  const isAreaLimited = maxKwByArea < requiredKwByUsage;

  const estimatedMonthlyGenerationKwh = Math.round(recommendedKw * monthlyGenPerKw);
  const estimatedAnnualGenerationKwh = estimatedMonthlyGenerationKwh * 12;

  const offsetRatio = Math.min(1, estimatedMonthlyGenerationKwh / Math.max(1, estimatedMonthlyUnits));
  const estimatedMonthlySavings = Math.round(monthlyBill * offsetRatio);

  const indicativeCostPerKw =
    input.systemType === 'hybrid'
      ? cfg.costPerKwHybrid
      : input.systemType === 'off-grid'
      ? cfg.costPerKwOffGrid
      : cfg.costPerKwOnGrid;

  const indicativeTotalCost = Math.round(recommendedKw * indicativeCostPerKw);

  let cumSavings = 0;
  let cumGridSpend = 0;
  let payback = 0;
  const projections: YearlyProjection[] = [];

  for (let yr = 1; yr <= 25; yr += 1) {
    const tariffFactor = Math.pow(1 + cfg.annualEscalationRate, yr - 1);
    const degFactor = Math.pow(1 - cfg.annualDegradationRate, yr - 1);
    const yearlySave = estimatedMonthlySavings * 12 * tariffFactor * degFactor;
    const yearlyGrid = monthlyBill * 12 * tariffFactor;

    cumSavings += yearlySave;
    cumGridSpend += yearlyGrid;

    if (payback === 0 && cumSavings >= indicativeTotalCost) {
      const prevCum = cumSavings - yearlySave;
      payback = yr - 1 + (indicativeTotalCost - prevCum) / yearlySave;
    }

    if (yr === 1 || yr % 5 === 0) {
      projections.push({
        year: yr,
        cumulativeSavings: Math.round(cumSavings),
        cumulativeGridSpend: Math.round(cumGridSpend),
      });
    }
  }

  // Approximate grid emission factor placeholder (0.71 kg CO2/kWh)
  const co2AvoidedTonnes25Yr = Number(
    ((estimatedAnnualGenerationKwh * 25 * 0.71) / 1000).toFixed(1)
  );

  return {
    estimatedMonthlyUnits: Math.round(estimatedMonthlyUnits),
    requiredKwByUsage: Number(requiredKwByUsage.toFixed(1)),
    maxKwByArea,
    recommendedKw,
    isAreaLimited,
    estimatedMonthlyGenerationKwh,
    estimatedAnnualGenerationKwh,
    estimatedMonthlySavings,
    indicativeCostPerKw,
    indicativeTotalCost,
    estimatedPaybackYears: Number((payback || indicativeTotalCost / Math.max(1, estimatedMonthlySavings * 12)).toFixed(1)),
    twentyFiveYearSavings: Math.round(cumSavings),
    co2AvoidedTonnes25Yr,
    zoneUsed,
    projections,
  };
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatShortINR(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)} L`;
  return `₹${Math.round(value / 1000)}k`;
}
