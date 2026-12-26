export type PreferenceOption = 'on-grid' | 'off-grid' | 'hybrid' | 'not-sure';
export type PropertyType = 'residential' | 'commercial' | 'industrial';

export interface SystemRecommendation {
  recommendedType: 'on-grid' | 'off-grid' | 'hybrid';
  title: string;
  reason: string;
  suitableApplications: string[];
  requiredForAssessment: string[];
}

/**
 * Transparent rule-based system recommendation (NOT a final engineering specification).
 */
export function recommendSolarSystem(input: {
  preference: PreferenceOption;
  propertyType: PropertyType;
  hasFrequentOutages?: boolean;
  monthlyConsumptionKwh?: number;
}): SystemRecommendation {
  const commonChecks = [
    'On-site roof structural check and unshaded usable area measurement',
    'Utility meter phase (single vs three-phase) and sanctioned load copy',
    'Recent 12-month electricity bills showing seasonal consumption',
    'Local DISCOM net-metering and interconnection rules',
  ];

  if (input.preference === 'off-grid') {
    return {
      recommendedType: 'off-grid',
      title: 'Off-Grid Solar System',
      reason:
        'Selected because you indicated off-grid independence. Off-grid installations pair solar panels with battery storage to operate autonomously without relying on utility supply.',
      suitableApplications: [
        'Properties with absent or severely unreliable grid supply',
        'Remote sites, farmhouses, and standalone backup facilities',
      ],
      requiredForAssessment: [
        'Detailed critical-load wattage list and desired backup hours',
        ...commonChecks,
      ],
    };
  }

  if (input.preference === 'hybrid' || input.hasFrequentOutages) {
    return {
      recommendedType: 'hybrid',
      title: 'Hybrid Solar System (Grid + Battery Backup)',
      reason:
        input.hasFrequentOutages && input.preference !== 'hybrid'
          ? 'Because you indicated frequent power outages, a hybrid architecture provides grid connectivity alongside automatic battery backup for essential loads.'
          : 'Selected based on your preference for combining grid connectivity with battery storage backup during utility outages.',
      suitableApplications: [
        'Homes, clinics, and offices requiring both bill reduction and outage resilience',
        'Commercial sites with sensitive IT, refrigeration, or lighting circuits',
      ],
      requiredForAssessment: [
        'Separation of critical backup loads vs whole-building loads',
        'Preferred battery backup duration (hours)',
        ...commonChecks,
      ],
    };
  }

  if (input.preference === 'on-grid') {
    return {
      recommendedType: 'on-grid',
      title: 'On-Grid (Grid-Tied) Solar System',
      reason:
        'Selected because you prefer grid-connected solar without battery bank overhead. On-grid setups are typically the most straightforward architecture when utility supply is dependable.',
      suitableApplications: [
        'Urban residences with reliable electricity supply',
        'Daytime-heavy commercial and industrial facilities',
      ],
      requiredForAssessment: commonChecks,
    };
  }

  // "not-sure" rule based on property type
  if (input.propertyType === 'industrial' || input.propertyType === 'commercial') {
    return {
      recommendedType: 'on-grid',
      title: 'On-Grid (Preliminary Starting Option)',
      reason:
        'Because your property is commercial/industrial and you selected "Not sure", on-grid is generally evaluated first for daytime load offset. Consider hybrid if backup resilience is critical.',
      suitableApplications: [
        'Offices, warehouses, factories, schools, and hospitals operating mainly during daylight',
      ],
      requiredForAssessment: [
        'Confirm whether diesel generator sync or battery backup is needed',
        ...commonChecks,
      ],
    };
  }

  return {
    recommendedType: 'hybrid',
    title: 'Hybrid or On-Grid (Evaluation Recommended)',
    reason:
      'For residential users unsure of preference, a site review compares on-grid (lower upfront scope, no batteries) against hybrid (adds battery backup during power cuts). Hybrid is listed provisionally if outage protection matters.',
    suitableApplications: [
      'Independent houses and villas evaluating both bill offset and power-cut backup',
    ],
    requiredForAssessment: [
      'Typical frequency and duration of local power cuts',
      ...commonChecks,
    ],
  };
}
