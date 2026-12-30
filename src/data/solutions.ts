export interface SolutionDetail {
  slug: string;
  shortTitle: string;
  title: string;
  group: 'Segment' | 'Architecture';
  tagline: string;
  summary: string;
  image: string;
  imageAlt: string;
  idealFor: string[];
  benefits: string[];
  technicalConsiderations: string[];
  recommendedSystemTypes: string[];
}

export const SOLUTIONS: SolutionDetail[] = [
  {
    slug: 'residential',
    shortTitle: 'Residential',
    title: 'Residential Solar Solutions',
    group: 'Segment',
    tagline: 'Clean rooftop energy designed for homes, villas, and apartments.',
    summary:
      'Reduce dependence on rising household electricity tariffs by converting available terrace or pitched roof space into a reliable clean-energy generation system.',
    image: '/images/residential-villa.webp',
    imageAlt: 'Modern Indian villa with flush-mounted rooftop solar panel array',
    idealFor: [
      'Independent houses and duplex residences',
      'Architectural villas and gated-community homes',
      'Housing societies looking to offset common-area loads',
    ],
    benefits: [
      'Meaningful reduction in monthly domestic grid electricity consumption',
      'Low routine maintenance centered on periodic panel cleaning and inspection',
      'Clean visual integration with flush or low-tilt mounting layouts',
      'Optional battery storage integration for outage-prone neighbourhoods',
    ],
    technicalConsiderations: [
      'Sanctioned load & single-phase vs three-phase meter configuration',
      'Shading from parapet walls, water tanks, or nearby trees',
      'Waterproofing method and structural anchoring on RCC or tiled roofs',
      'Applicable local residential subsidy or net-metering eligibility rules',
    ],
    recommendedSystemTypes: ['on-grid', 'hybrid', 'rooftop'],
  },
  {
    slug: 'commercial',
    shortTitle: 'Commercial',
    title: 'Commercial Solar Installation',
    group: 'Segment',
    tagline: 'Lower operating energy costs across daytime-heavy business sites.',
    summary:
      'Businesses, offices, schools, hotels, and hospitals typically consume the highest power during peak daylight hours—making commercial solar a natural fit for operating cost control.',
    image: '/images/commercial-industrial.webp',
    imageAlt: 'Commercial building campus equipped with rooftop solar panels',
    idealFor: [
      'Corporate offices and IT campuses',
      'Hospitals, diagnostic centres, and educational institutions',
      'Hotels, retail complexes, and cold-storage facilities',
    ],
    benefits: [
      'Strong alignment between peak business hours and peak solar generation',
      'Predictable long-term energy planning with lower exposure to tariff hikes',
      'Supports corporate sustainability and ESG reporting commitments',
      'Can utilize rooftop sheds, terraces, or covered parking carports',
    ],
    technicalConsiderations: [
      'Transformer capacity, LT/HT interconnection, and net-metering rules',
      'Demand-charge analysis alongside daytime kWh consumption profiles',
      'Non-penetrating clamps for metal roofs vs ballasted flat-roof systems',
      'Fire safety access pathways and string-level shutdown design',
    ],
    recommendedSystemTypes: ['on-grid', 'hybrid', 'rooftop'],
  },
  {
    slug: 'industrial',
    shortTitle: 'Industrial',
    title: 'Industrial Solar Solutions',
    group: 'Segment',
    tagline: 'High-capacity power systems built for factories, warehouses, and plants.',
    summary:
      'Industrial sites with expansive shed rooftops or adjacent land parcels can deploy robust solar arrays designed to offset energy-intensive daytime production processes.',
    image: '/images/utility-solar-farm.webp',
    imageAlt: 'Large-scale solar array supporting industrial energy generation',
    idealFor: [
      'Manufacturing plants and fabrication units',
      'Logistics hubs and large warehouse parks',
      'Food processing, textile, and pharmaceutical facilities',
    ],
    benefits: [
      'High-scale reduction of purchased industrial grid electricity',
      'Engineered structural layouts tailored for long-span metal sheds or land',
      'Optional SCADA monitoring for plant-wide performance visibility',
      'Scalable modular design accommodating future factory expansion',
    ],
    technicalConsiderations: [
      'Wind-load structural engineering and purlin/truss load verification',
      'Dust, coastal salt-mist, or industrial fume corrosion resistance',
      'Harmonic filtering, power factor impact, and DG-sync controller needs',
      'Dedicated walkway, lifeline, and cleaning water-line infrastructure',
    ],
    recommendedSystemTypes: ['on-grid', 'rooftop', 'hybrid'],
  },
  {
    slug: 'rooftop',
    shortTitle: 'Rooftop',
    title: 'Rooftop Solar Systems',
    group: 'Architecture',
    tagline: 'Turning underused RCC terraces and metal sheds into clean generation assets.',
    summary:
      'Rooftop solar maximizes existing real estate without requiring dedicated land acquisition, bringing generation directly to the point of consumption to minimize transmission losses.',
    image: '/images/residential-villa.webp',
    imageAlt: 'Rooftop solar panels integrated neatly across flat concrete roof',
    idealFor: [
      'Homes, commercial rooftops, and warehouse sheds',
      'Urban properties with limited spare ground space',
      'Sites seeking behind-the-meter self-consumption',
    ],
    benefits: [
      'Zero additional land requirement',
      'Provides incidental roof shading that can reduce top-floor heat gain',
      'Minimal distribution loss from rooftop array to building main panel',
      'Modular expansion potential where structural space allows',
    ],
    technicalConsiderations: [
      'Usable shadow-free area after accounting for walkways and utilities',
      'Roof drainage slope and leak-proof anchoring design',
      'Safe ladder/hatch access for scheduled cleaning and servicing',
    ],
    recommendedSystemTypes: ['on-grid', 'hybrid'],
  },
  {
    slug: 'on-grid',
    shortTitle: 'On-Grid',
    title: 'On-Grid (Grid-Tied) Solar Systems',
    group: 'Architecture',
    tagline: 'Streamlined grid-connected solar with zero battery maintenance overhead.',
    summary:
      'On-grid systems synchronize directly with the local electricity utility. Solar generation powers connected loads first, and surplus power can be fed back where net metering is available.',
    image: '/images/commercial-industrial.webp',
    imageAlt: 'Grid-tied commercial rooftop solar system generating daytime electricity',
    idealFor: [
      'Urban homes and businesses with dependable grid supply',
      'Customers focused primarily on reducing electricity bills',
      'Sites seeking lower upfront capital cost compared to battery systems',
    ],
    benefits: [
      'Most cost-efficient solar architecture per kW installed',
      'No recurring battery replacement costs',
      'Eligible for utility net-metering credits where DISCOM permits',
      'Simple, compact inverter installation footprint',
    ],
    technicalConsiderations: [
      'Automatically shuts down during grid outages (anti-islanding safety)',
      'Requires DISCOM inspection and bi-directional meter coordination',
      'Best paired with realistic daytime-load or net-metering planning',
    ],
    recommendedSystemTypes: ['rooftop', 'residential', 'commercial'],
  },
  {
    slug: 'off-grid',
    shortTitle: 'Off-Grid',
    title: 'Off-Grid Solar Systems',
    group: 'Architecture',
    tagline: 'Independent solar + battery power where grid access is absent or unreliable.',
    summary:
      'Off-grid installations operate autonomously from the utility network by storing daytime solar electricity in dedicated battery banks for round-the-clock power delivery.',
    image: '/images/utility-solar-farm.webp',
    imageAlt: 'Independent solar array suitable for off-grid renewable generation',
    idealFor: [
      'Farmhouses, rural facilities, and remote telecom/utility sites',
      'Regions experiencing prolonged daily grid outages',
      'Independent cabins, pumps, and standalone lighting systems',
    ],
    benefits: [
      'Complete operational independence from utility grid failures',
      'Flexible battery sizing tailored to critical backup hours',
      'Eliminates reliance on diesel generators for daytime operations',
    ],
    technicalConsiderations: [
      'Accurate daily Wh load audit and autonomy-day calculation',
      'Battery chemistry selection (LiFePO4 vs lead-acid) and ventilation',
      'Oversizing PV capacity slightly to recharge batteries during cloudy spells',
    ],
    recommendedSystemTypes: ['hybrid'],
  },
  {
    slug: 'hybrid',
    shortTitle: 'Hybrid',
    title: 'Hybrid Solar Systems',
    group: 'Architecture',
    tagline: 'Best of both worlds: grid connectivity plus seamless battery backup.',
    summary:
      'Hybrid systems connect to both the utility grid and a battery bank through a smart hybrid inverter—cutting electricity bills daily while automatically protecting critical loads during outages.',
    image: '/images/residential-villa.webp',
    imageAlt: 'Modern home powered by hybrid solar and battery storage architecture',
    idealFor: [
      'Homes and offices needing both bill savings and outage backup',
      'Sites upgrading from traditional inverter-battery setups',
      'Commercial spaces with sensitive IT, medical, or refrigeration loads',
    ],
    benefits: [
      'Uninterrupted transition to stored solar energy when grid fails',
      'Configurable priority modes (self-use, backup reserve, grid export)',
      'Scalable modular lithium storage capacity',
    ],
    technicalConsiderations: [
      'Critical-load sub-panel separation vs whole-building backup sizing',
      'Higher upfront equipment cost relative to basic on-grid setups',
      'Compatibility between inverter protocol and battery BMS',
    ],
    recommendedSystemTypes: ['residential', 'commercial', 'rooftop'],
  },
  {
    slug: 'agricultural',
    shortTitle: 'Agricultural',
    title: 'Agricultural Solar Solutions',
    group: 'Segment',
    tagline: 'Clean daytime power for irrigation pumps, cold storage, and farm operations.',
    summary:
      'Agricultural solar systems help farms, dairy units, poultry operations, and rural facilities replace variable diesel pumping and daytime power expenses with dependable solar generation.',
    image: '/images/utility-solar-farm.webp',
    imageAlt: 'Ground-mounted solar panels suited for agricultural land and irrigation pumping',
    idealFor: [
      'Agricultural irrigation water pumps (AC/DC solar pump architectures)',
      'Cold storage rooms, dairy chillers, and post-harvest drying facilities',
      'Remote farmhouses, greenhouses, and poultry/aquaculture units',
    ],
    benefits: [
      'Generates peak power during daytime irrigation and cooling hours',
      'Reduces recurring diesel generator and fuel-transport costs',
      'Adaptable ground-mount or elevated agrivoltaic layouts',
    ],
    technicalConsiderations: [
      'Pump head, borewell depth, and daily water requirement sizing',
      'Variable frequency drive (VFD) / controller compatibility with AC motors',
      'Dust cleaning access and corrosion-resistant mounting in open fields',
    ],
    recommendedSystemTypes: ['off-grid', 'hybrid', 'on-grid'],
  },
];

const SOLUTION_ALIASES: Record<string, string> = {
  'residential-solar': 'residential',
  'commercial-solar': 'commercial',
  'industrial-solar': 'industrial',
  'agricultural-solar': 'agricultural',
  'rooftop-solar': 'rooftop',
  'on-grid-solar': 'on-grid',
  'off-grid-solar': 'off-grid',
  'hybrid-solar': 'hybrid',
};

export function getSolutionBySlug(slug: string): SolutionDetail | undefined {
  const normalized = SOLUTION_ALIASES[slug] ?? slug;
  return SOLUTIONS.find((s) => s.slug === normalized);
}
