export type ProductCategory =
  | 'Solar Panels'
  | 'Solar Inverters'
  | 'Solar Batteries'
  | 'Solar Accessories'
  | 'Complete Solar Systems';

export interface ProductItem {
  slug: string;
  name: string;
  category: ProductCategory;
  image: string;
  gallery: string[];
  imageAlt: string;
  manufacturer: string;
  modelNumber: string;
  wattage: string;
  efficiency: string;
  technology: string;
  dimensions: string;
  warranty: string;
  shortDescription: string;
  overview: string;
  applications: string[];
  highlights: string[];
  datasheetStatus: 'placeholder';
  isPlaceholderSpec: true;
}

// Demonstration records with editable placeholders. Replace strictly with verified manufacturer datasheets.
export const PRODUCTS: ProductItem[] = [
  {
    slug: 'solar-panel-module-demo',
    name: 'Photovoltaic Solar Module (Demo)',
    category: 'Solar Panels',
    image: '/images/utility-solar-farm.webp',
    gallery: ['/images/utility-solar-farm.webp', '/images/residential-villa.webp'],
    imageAlt: 'Demonstration photovoltaic solar module array capturing daylight',
    manufacturer: '[Manufacturer Pending Confirmation]',
    modelNumber: '[Model Number Placeholder]',
    wattage: '[Wattage Placeholder — verify datasheet]',
    efficiency: '[Efficiency % Placeholder — verify datasheet]',
    technology: 'N-Type / Monocrystalline (Example Category)',
    dimensions: '[Dimensions Placeholder — L × W × H mm]',
    warranty: '[Manufacturer Warranty Pending Verification]',
    shortDescription:
      'Demonstration record for high-efficiency rooftop and ground-mount photovoltaic solar panels.',
    overview:
      'Placeholder product entry illustrating how verified solar panel models will be presented once manufacturer specifications, model numbers, and official datasheets are approved.',
    applications: [
      'Residential rooftops and villas',
      'Commercial offices and retail sheds',
      'Industrial facilities and ground mounts',
    ],
    highlights: [
      'All electrical and mechanical specs populated from verified datasheets',
      'Clear DCR/scheme eligibility slot per selected SKU',
      'No unverified warranties or output claims published',
    ],
    datasheetStatus: 'placeholder',
    isPlaceholderSpec: true,
  },
  {
    slug: 'solar-inverter-unit-demo',
    name: 'Solar Inverter Series (Demo)',
    category: 'Solar Inverters',
    image: '/images/commercial-industrial.webp',
    gallery: ['/images/commercial-industrial.webp', '/images/utility-solar-farm.webp'],
    imageAlt: 'Commercial rooftop solar installation illustrating inverter integration',
    manufacturer: '[Manufacturer Pending Confirmation]',
    modelNumber: '[Model Number Placeholder]',
    wattage: '[Rated AC Capacity Placeholder]',
    efficiency: '[Efficiency % Placeholder — verify datasheet]',
    technology: 'On-Grid / Hybrid Inverter (Example Category)',
    dimensions: '[Enclosure & IP Rating Placeholder]',
    warranty: '[Manufacturer Warranty Pending Verification]',
    shortDescription:
      'Demonstration record for DC-to-AC solar inverters supporting grid-tied or hybrid backup architectures.',
    overview:
      'Illustrates inverter cataloguing including capacity range, protection ratings, monitoring compatibility, and official warranty terms once verified vendor data is provided.',
    applications: [
      'Grid-tied residential and commercial arrays',
      'Hybrid systems with battery backup',
      'Multi-orientation rooftop strings',
    ],
    highlights: [
      'Supports separation of on-grid vs hybrid models',
      'Attach official compliance & IP documentation',
      'Monitoring portal details confirmed per brand',
    ],
    datasheetStatus: 'placeholder',
    isPlaceholderSpec: true,
  },
  {
    slug: 'solar-battery-storage-demo',
    name: 'Solar Battery Storage Module (Demo)',
    category: 'Solar Batteries',
    image: '/images/residential-villa.webp',
    gallery: ['/images/residential-villa.webp', '/images/commercial-industrial.webp'],
    imageAlt: 'Modern home illustrating solar battery energy storage pairing',
    manufacturer: '[Manufacturer Pending Confirmation]',
    modelNumber: '[Model Number Placeholder]',
    wattage: '[Energy Capacity kWh Placeholder]',
    efficiency: '[Round-Trip Efficiency Placeholder]',
    technology: 'Lithium / Storage Bank (Example Category)',
    dimensions: '[Module Dimensions Placeholder]',
    warranty: '[Cycle & Calendar Warranty Pending Verification]',
    shortDescription:
      'Demonstration record for modular energy storage paired with hybrid or off-grid solar systems.',
    overview:
      'Represents battery bank offerings designed to store daytime generation for evening self-consumption or critical-load outage resilience.',
    applications: [
      'Off-grid installations without stable utility access',
      'Hybrid backup for essential home/office loads',
      'Evening peak energy shifting',
    ],
    highlights: [
      'Capacity sized to required backup duration',
      'Safety standards confirmed via official vendor sheets',
      'BMS compatibility verified with chosen inverter',
    ],
    datasheetStatus: 'placeholder',
    isPlaceholderSpec: true,
  },
  {
    slug: 'solar-accessories-bos-demo',
    name: 'Mounting & Balance-of-System Kit (Demo)',
    category: 'Solar Accessories',
    image: '/images/utility-solar-farm.webp',
    gallery: ['/images/utility-solar-farm.webp', '/images/commercial-industrial.webp'],
    imageAlt: 'Structural solar mounting frames and rails supporting solar modules',
    manufacturer: '[Vendor Pending Confirmation]',
    modelNumber: '[Kit Code Placeholder]',
    wattage: '[Rated System Size Placeholder]',
    efficiency: 'Not applicable (structural / electrical BOS)',
    technology: 'Mounting Rails, DC/AC Protection & Cabling',
    dimensions: '[Custom Site-Specific Layout]',
    warranty: '[Structural / Component Warranty Pending]',
    shortDescription:
      'Demonstration category covering mounting hardware, cabling, earthing, and surge protection devices.',
    overview:
      'Proper balance-of-system engineering protects roof integrity, electrical safety, and outdoor corrosion resistance across the life of a solar array.',
    applications: [
      'Flat RCC concrete terrace mounts',
      'Standing-seam / trapezoidal metal roof clamps',
      'DC/AC combiner boxes, earthing & lightning protection',
    ],
    highlights: [
      'Tailored to local wind-load and roof type',
      'Itemized component breakdown in formal quotations',
      'Waterproofing method documented prior to installation',
    ],
    datasheetStatus: 'placeholder',
    isPlaceholderSpec: true,
  },
  {
    slug: 'complete-solar-system-demo',
    name: 'Complete Solar Power Package (Demo)',
    category: 'Complete Solar Systems',
    image: '/images/residential-villa.webp',
    gallery: ['/images/residential-villa.webp', '/images/utility-solar-farm.webp'],
    imageAlt: 'Complete rooftop solar system installed on a residential property',
    manufacturer: '[System Configuration Pending Confirmation]',
    modelNumber: '[Package ID Placeholder]',
    wattage: '[Custom kW Capacity Placeholder]',
    efficiency: '[System Performance Ratio Pending Survey]',
    technology: 'Turnkey On-Grid / Off-Grid / Hybrid Package',
    dimensions: '[Roof Area Verified via Site Survey]',
    warranty: '[Component-Wise Warranties Pending]',
    shortDescription:
      'Demonstration package combining solar panels, inverter, mounting, cabling, and optional storage.',
    overview:
      'Coordinated solar system kits tailored after reviewing monthly energy demand, available unshaded area, and grid reliability.',
    applications: [
      'Turnkey residential rooftop deployments',
      'Small commercial & office power systems',
      'Custom industrial or off-grid packages',
    ],
    highlights: [
      'Single itemized proposal covering all major equipment',
      'Site survey verifies shading and electrical compatibility',
      'Clear separation of equipment vs installation scope',
    ],
    datasheetStatus: 'placeholder',
    isPlaceholderSpec: true,
  },
];

// Keep backwards compatibility for previously linked slugs
const SLUG_ALIASES: Record<string, string> = {
  'apex-topcon-bifacial': 'solar-panel-module-demo',
  'obsidian-all-black': 'solar-panel-module-demo',
  'gridpro-hybrid-inverter': 'solar-inverter-unit-demo',
  'voltstore-lifepo4': 'solar-battery-storage-demo',
};

export function getProductBySlug(slug: string): ProductItem | undefined {
  const resolved = SLUG_ALIASES[slug] ?? slug;
  return PRODUCTS.find((p) => p.slug === resolved);
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Solar Panels',
  'Solar Inverters',
  'Solar Batteries',
  'Solar Accessories',
  'Complete Solar Systems',
];
