export interface CatalogCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  imageAlt: string;
  guidance: string[];
  faqs: { question: string; answer: string }[];
  seoTitle: string;
  seoDescription: string;
}

export interface ProductDocument {
  id: string;
  type:
    | 'Datasheet'
    | 'Technical Manual'
    | 'Installation Guide'
    | 'Warranty Document'
    | 'Brochure'
    | 'Certification';
  title: string;
  format: 'PDF';
  url?: string; // Omit until a genuine verified PDF file exists
}

export interface ProductSpec {
  key: string;
  label: string;
  value?: string; // Omit empty values so rows are never shown blank
  filterable?: boolean;
}

export type AvailabilityStatus = 'demo-only' | 'enquiry-only' | 'available' | 'out-of-stock';

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  manufacturer?: string;
  modelNumber?: string;
  categoryId: string;
  description: string;
  shortDescription: string;
  images: { src: string; alt: string }[];
  specifications: ProductSpec[];
  features: string[];
  applications: string[];
  compatibility?: string[];
  documents: ProductDocument[];
  warranty?: string;
  availabilityStatus: AvailabilityStatus;
  featured: boolean;
  relatedProducts: string[];
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
  isDemo: true;
}

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    id: 'cat-panels',
    slug: 'solar-panels',
    name: 'Solar Panels',
    description:
      'Photovoltaic modules for residential rooftops, commercial buildings, and industrial arrays. Manufacturer data populated upon approval.',
    image: '/images/utility-solar-farm.webp',
    imageAlt: 'Demonstration photovoltaic solar panel array under natural sunlight',
    guidance: [
      'Compare verified manufacturer datasheets for efficiency and temperature coefficient.',
      'Check mechanical wind/snow load suitability for your installation site.',
      'Verify scheme or DCR eligibility directly on the selected SKU documentation.',
    ],
    faqs: [
      {
        question: 'Which panel technology should I evaluate?',
        answer:
          'Selection depends on available roof area, budget, local temperature conditions, and verified module availability from approved manufacturers.',
      },
      {
        question: 'Are rated wattage numbers exact real-world output?',
        answer:
          'No. Rated wattage is measured under Standard Test Conditions (STC). Real-world output varies with temperature, shading, tilt, orientation, and inverter losses.',
      },
    ],
    seoTitle: 'Solar Panels Catalogue | MSolutions',
    seoDescription:
      'Explore MSolutions demonstration solar panel category records with filtering, side-by-side comparison, and enquiry workflows.',
  },
  {
    id: 'cat-inverters',
    slug: 'solar-inverters',
    name: 'Solar Inverters',
    description:
      'Power-conversion equipment converting DC solar output to usable AC power across grid-tied, off-grid, and hybrid layouts.',
    image: '/images/commercial-industrial.webp',
    imageAlt: 'Commercial rooftop solar site representing inverter architecture',
    guidance: [
      'Match single-phase or three-phase inverter output to your utility connection.',
      'Confirm whether grid-tied anti-islanding or hybrid backup switching is required.',
      'Review MPPT count when roof planes face different directions.',
    ],
    faqs: [
      {
        question: 'What is the difference between string and hybrid inverters?',
        answer:
          'String grid-tied inverters sync solely with the utility grid. Hybrid inverters additionally manage battery charging/discharging and backup circuits.',
      },
    ],
    seoTitle: 'Solar Inverters Catalogue | MSolutions',
    seoDescription:
      'Browse MSolutions solar inverter categories covering on-grid and hybrid inverter planning.',
  },
  {
    id: 'cat-batteries',
    slug: 'solar-batteries',
    name: 'Solar Batteries',
    description:
      'Energy storage banks designed for off-grid autonomy, outage backup, and evening self-consumption.',
    image: '/images/residential-villa.webp',
    imageAlt: 'Modern residence illustrating solar battery energy storage',
    guidance: [
      'Size battery capacity (kWh) around critical load wattage and desired backup hours.',
      'Confirm inverter communication protocol compatibility before selecting a battery model.',
      'Verify thermal, ventilation, and safety documentation from the manufacturer.',
    ],
    faqs: [
      {
        question: 'Does every solar installation require batteries?',
        answer:
          'No. Grid-tied on-grid systems operate without batteries. Batteries are used in hybrid and off-grid installations requiring stored backup power.',
      },
    ],
    seoTitle: 'Solar Batteries & Energy Storage | MSolutions',
    seoDescription:
      'Explore solar battery storage demonstration records for hybrid and off-grid energy systems.',
  },
  {
    id: 'cat-controllers',
    slug: 'solar-charge-controllers',
    name: 'Solar Charge Controllers',
    description:
      'MPPT and PWM regulation equipment protecting battery banks in standalone off-grid solar deployments.',
    image: '/images/utility-solar-farm.webp',
    imageAlt: 'Solar energy array illustrating charge regulation infrastructure',
    guidance: [
      'Match maximum PV open-circuit voltage (Voc) safely below controller input limits.',
      'MPPT controllers generally harvest more energy than PWM units in variable conditions.',
    ],
    faqs: [
      {
        question: 'When is a separate charge controller needed?',
        answer:
          'Usually in modular DC/off-grid systems where the inverter does not already include an integrated MPPT solar charge controller.',
      },
    ],
    seoTitle: 'Solar Charge Controllers | MSolutions',
    seoDescription:
      'Review MPPT and PWM solar charge controller category guidance and enquiry details.',
  },
  {
    id: 'cat-mounting',
    slug: 'solar-mounting-structures',
    name: 'Solar Mounting Structures',
    description:
      'Structural rails, clamps, footings, and roof attachments engineered for durable module support.',
    image: '/images/commercial-industrial.webp',
    imageAlt: 'Structural rooftop solar layout demonstrating mounting geometry',
    guidance: [
      'Choose non-penetrating clamps for metal sheds or properly waterproofed anchors for RCC roofs.',
      'Verify corrosion coating suitability for coastal, humid, or industrial environments.',
    ],
    faqs: [
      {
        question: 'Why does mounting structure design matter?',
        answer:
          'Structures must safely resist wind uplift, prevent roof leaks, allow airflow beneath panels, and last alongside the solar array.',
      },
    ],
    seoTitle: 'Solar Mounting Structures | MSolutions',
    seoDescription:
      'Explore solar mounting structure category information for RCC rooftops, metal sheds, and ground mounts.',
  },
  {
    id: 'cat-cables',
    slug: 'solar-cables-and-connectors',
    name: 'Solar Cables and Connectors',
    description:
      'UV-resistant DC cabling, MC4-type connectors, AC wiring, and protective conduit components.',
    image: '/images/utility-solar-farm.webp',
    imageAlt: 'Outdoor solar array representing UV-resistant DC wiring',
    guidance: [
      'Use outdoor UV-rated DC solar cables properly sized to limit voltage drop.',
      'Ensure matched connector pairs and proper crimping to reduce contact resistance.',
    ],
    faqs: [
      {
        question: 'Why use dedicated solar DC cable instead of standard house wire?',
        answer:
          'Solar DC cables are insulated to withstand prolonged UV exposure, outdoor heat, moisture, and higher DC string voltages.',
      },
    ],
    seoTitle: 'Solar Cables & Connectors | MSolutions',
    seoDescription:
      'Browse solar DC cables, connectors, and wiring balance-of-system category info.',
  },
  {
    id: 'cat-accessories',
    slug: 'solar-accessories',
    name: 'Solar Accessories',
    description:
      'AC/DC distribution boxes, surge protection devices, earthing kits, lightning arrestors, and monitoring.',
    image: '/images/commercial-industrial.webp',
    imageAlt: 'Commercial solar installation requiring electrical protection accessories',
    guidance: [
      'Include appropriate AC/DC isolators and surge protection devices matched to system voltage.',
      'Plan safe earthing and lightning protection during initial system engineering.',
    ],
    faqs: [
      {
        question: 'Are accessories included in complete solar proposals?',
        answer:
          'Quotations should clearly itemize balance-of-system protection boxes, earthing, cabling, and mounting hardware.',
      },
    ],
    seoTitle: 'Solar Accessories & Balance of System | MSolutions',
    seoDescription:
      'Explore protection boxes, earthing, surge arrestors, and monitoring accessory categories.',
  },
  {
    id: 'cat-systems',
    slug: 'complete-solar-systems',
    name: 'Complete Solar Systems',
    description:
      'Coordinated turnkey solar packages combining panels, inverters, mounting, protection, and optional storage.',
    image: '/images/residential-villa.webp',
    imageAlt: 'Complete rooftop solar energy system on a modern home',
    guidance: [
      'Match package sizing to actual electricity bills, roof area, and grid reliability.',
      'Confirm itemized equipment brands and warranty documentation before sign-off.',
    ],
    faqs: [
      {
        question: 'What is included in a complete solar system package?',
        answer:
          'Typically photovoltaic modules, inverter, mounting structure, AC/DC protection, cabling, earthing, and optional battery storage depending on architecture.',
      },
    ],
    seoTitle: 'Complete Solar Systems | MSolutions',
    seoDescription:
      'Discover turnkey residential, commercial, and hybrid complete solar system demonstration categories.',
  },
];

// Demonstration catalogue entries ONLY — replace with verified SKUs & datasheets prior to launch.
export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'prod-panel-mono-demo',
    slug: 'solar-panel-module-demo',
    name: 'Monocrystalline Solar Module (Demo)',
    categoryId: 'cat-panels',
    shortDescription:
      'Demonstration record for rooftop monocrystalline solar modules. Actual brand, wattage, and datasheet added after verification.',
    description:
      'Placeholder product entry illustrating how residential and commercial monocrystalline solar modules appear inside the MSolutions catalogue with comparison and enquiry workflows.',
    images: [
      { src: '/images/residential-villa.webp', alt: 'Demonstration monocrystalline rooftop solar module layout' },
      { src: '/images/utility-solar-farm.webp', alt: 'Alternate view representing photovoltaic panel arrays' },
    ],
    specifications: [
      { key: 'technology', label: 'Panel Technology', value: 'Monocrystalline (Demo)', filterable: true },
      { key: 'cellType', label: 'Cell Type', value: 'Half-Cut (Demo)', filterable: true },
      { key: 'ratedPower', label: 'Rated Power (W)', value: 'TBD — verify datasheet' },
      { key: 'efficiency', label: 'Module Efficiency', value: 'TBD — verify datasheet' },
      { key: 'dimensions', label: 'Dimensions', value: 'Pending vendor sheet' },
    ],
    features: [
      'Demonstration record prepared for verified manufacturer SKUs',
      'Category-aware comparison slot enabled',
      'No fabricated wattage, efficiency, or warranty claims',
    ],
    applications: ['Residential rooftops', 'Commercial terraces', 'Clean architectural roofs'],
    documents: [
      { id: 'doc-p1', type: 'Datasheet', title: 'Official Module Datasheet (Pending Upload)', format: 'PDF' },
    ],
    availabilityStatus: 'demo-only',
    featured: true,
    relatedProducts: ['prod-panel-bifacial-demo', 'prod-inverter-grid-demo'],
    seoTitle: 'Monocrystalline Solar Module (Demo) | MSolutions',
    seoDescription: 'Demonstration solar panel listing awaiting verified manufacturer specifications.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
  {
    id: 'prod-panel-bifacial-demo',
    slug: 'bifacial-solar-panel-demo',
    name: 'Bifacial Solar Module (Demo)',
    categoryId: 'cat-panels',
    shortDescription:
      'Demonstration record for dual-glass bifacial modules suited to commercial roofs and ground mounts.',
    description:
      'Placeholder product card enabling side-by-side solar panel comparison inside the catalogue before verified brand data is loaded.',
    images: [
      { src: '/images/utility-solar-farm.webp', alt: 'Demonstration bifacial solar panel array facing sunrise' },
      { src: '/images/commercial-industrial.webp', alt: 'Commercial shed illustrating high-capacity solar deployment' },
    ],
    specifications: [
      { key: 'technology', label: 'Panel Technology', value: 'Bifacial Dual-Glass (Demo)', filterable: true },
      { key: 'cellType', label: 'Cell Type', value: 'N-Type TOPCon (Demo)', filterable: true },
      { key: 'ratedPower', label: 'Rated Power (W)', value: 'TBD — verify datasheet' },
      { key: 'efficiency', label: 'Module Efficiency', value: 'TBD — verify datasheet' },
      { key: 'operatingTemp', label: 'Operating Temp.', value: 'Pending vendor sheet' },
    ],
    features: [
      'Demonstrates side-by-side comparison differences across panel technologies',
      'Intended for open-ground, elevated, or reflective-roof evaluations',
    ],
    applications: ['Commercial sheds', 'Industrial plants', 'Ground-mounted solar farms'],
    documents: [
      { id: 'doc-p2', type: 'Datasheet', title: 'Bifacial Module Datasheet (Pending Upload)', format: 'PDF' },
    ],
    availabilityStatus: 'demo-only',
    featured: true,
    relatedProducts: ['prod-panel-mono-demo', 'prod-mount-demo'],
    seoTitle: 'Bifacial Solar Module (Demo) | MSolutions',
    seoDescription: 'Demonstration bifacial solar panel listing awaiting verified specifications.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
  {
    id: 'prod-inverter-grid-demo',
    slug: 'solar-inverter-unit-demo',
    name: 'Grid-Tied String Inverter (Demo)',
    categoryId: 'cat-inverters',
    shortDescription:
      'Demonstration listing for grid-tied solar inverters converting DC output to AC electricity.',
    description:
      'Template entry for on-grid string inverters. Brand, kW ratings, MPPT count, and IP ratings will be entered from verified manufacturer manuals.',
    images: [
      { src: '/images/commercial-industrial.webp', alt: 'Commercial facility illustrating grid-tied solar inverter use' },
    ],
    specifications: [
      { key: 'inverterType', label: 'Inverter Type', value: 'On-Grid String (Demo)', filterable: true },
      { key: 'phase', label: 'Phase', value: 'Single / Three Phase (Demo)', filterable: true },
      { key: 'gridCompat', label: 'Grid Compatibility', value: 'Grid-Tied (Demo)', filterable: true },
      { key: 'capacity', label: 'Rated Capacity', value: 'TBD — verify datasheet' },
    ],
    features: [
      'Supports on-grid comparison separate from solar panel specs',
      'Ready for official datasheet and warranty PDF uploads',
    ],
    applications: ['Urban homes', 'Offices and commercial rooftops'],
    documents: [
      { id: 'doc-i1', type: 'Technical Manual', title: 'Inverter Manual (Pending Upload)', format: 'PDF' },
    ],
    availabilityStatus: 'demo-only',
    featured: true,
    relatedProducts: ['prod-inverter-hybrid-demo', 'prod-panel-mono-demo'],
    seoTitle: 'Grid-Tied String Inverter (Demo) | MSolutions',
    seoDescription: 'Demonstration grid-tied solar inverter listing awaiting verified specs.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
  {
    id: 'prod-inverter-hybrid-demo',
    slug: 'hybrid-solar-inverter-demo',
    name: 'Hybrid Solar Inverter (Demo)',
    categoryId: 'cat-inverters',
    shortDescription:
      'Demonstration listing for bi-directional hybrid inverters managing solar, grid, and battery storage.',
    description:
      'Placeholder entry for hybrid inverters supporting outage backup alongside grid connection.',
    images: [
      { src: '/images/residential-villa.webp', alt: 'Residential home illustrating hybrid inverter backup' },
    ],
    specifications: [
      { key: 'inverterType', label: 'Inverter Type', value: 'Hybrid Bi-Directional (Demo)', filterable: true },
      { key: 'phase', label: 'Phase', value: 'Single Phase (Demo)', filterable: true },
      { key: 'gridCompat', label: 'Grid Compatibility', value: 'Hybrid + Backup (Demo)', filterable: true },
      { key: 'capacity', label: 'Rated Capacity', value: 'TBD — verify datasheet' },
    ],
    features: ['Enables side-by-side comparison with string inverters', 'Battery-ready architecture'],
    applications: ['Homes needing outage backup', 'Clinics & small offices'],
    documents: [
      { id: 'doc-i2', type: 'Datasheet', title: 'Hybrid Inverter Datasheet (Pending Upload)', format: 'PDF' },
    ],
    availabilityStatus: 'demo-only',
    featured: false,
    relatedProducts: ['prod-inverter-grid-demo', 'prod-battery-demo'],
    seoTitle: 'Hybrid Solar Inverter (Demo) | MSolutions',
    seoDescription: 'Demonstration hybrid inverter listing awaiting verified specifications.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
  {
    id: 'prod-battery-demo',
    slug: 'solar-battery-storage-demo',
    name: 'Lithium Solar Battery Module (Demo)',
    categoryId: 'cat-batteries',
    shortDescription:
      'Demonstration record for modular energy storage paired with hybrid or off-grid systems.',
    description:
      'Placeholder battery listing awaiting verified vendor chemistry, voltage, capacity (kWh), and safety certification documents.',
    images: [
      { src: '/images/residential-villa.webp', alt: 'Modern villa illustrating modular solar battery storage' },
    ],
    specifications: [
      { key: 'chemistry', label: 'Battery Chemistry', value: 'LiFePO4 (Demo)', filterable: true },
      { key: 'application', label: 'Application', value: 'Hybrid / Off-Grid Backup (Demo)', filterable: true },
      { key: 'voltage', label: 'Nominal Voltage', value: 'TBD — verify datasheet' },
      { key: 'storage', label: 'Storage Capacity', value: 'TBD — verify datasheet' },
    ],
    features: ['Modular expansion placeholder', 'Safety compliance confirmed per vendor sheet'],
    applications: ['Evening self-consumption', 'Critical-load backup'],
    documents: [
      { id: 'doc-b1', type: 'Warranty Document', title: 'Battery Warranty (Pending Upload)', format: 'PDF' },
    ],
    availabilityStatus: 'demo-only',
    featured: true,
    relatedProducts: ['prod-inverter-hybrid-demo', 'prod-controller-demo'],
    seoTitle: 'Lithium Solar Battery Module (Demo) | MSolutions',
    seoDescription: 'Demonstration solar battery storage record awaiting verified vendor data.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
  {
    id: 'prod-controller-demo',
    slug: 'mppt-charge-controller-demo',
    name: 'MPPT Solar Charge Controller (Demo)',
    categoryId: 'cat-controllers',
    shortDescription:
      'Demonstration record for off-grid MPPT charge regulation equipment.',
    description:
      'Placeholder record for standalone MPPT solar charge controllers managing PV-to-battery charging safely.',
    images: [
      { src: '/images/utility-solar-farm.webp', alt: 'Solar array illustrating off-grid charge regulation' },
    ],
    specifications: [
      { key: 'compatibility', label: 'Compatibility', value: 'Off-Grid Battery Banks (Demo)', filterable: true },
      { key: 'voltage', label: 'System Voltage', value: 'TBD — verify datasheet' },
    ],
    features: ['Demonstration record for off-grid balance-of-system planning'],
    applications: ['Off-grid homes', 'Remote installations'],
    documents: [],
    availabilityStatus: 'demo-only',
    featured: false,
    relatedProducts: ['prod-battery-demo'],
    seoTitle: 'MPPT Solar Charge Controller (Demo) | MSolutions',
    seoDescription: 'Demonstration charge controller listing awaiting verified manufacturer details.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
  {
    id: 'prod-mount-demo',
    slug: 'solar-mounting-structure-demo',
    name: 'Rooftop Mounting Structure Kit (Demo)',
    categoryId: 'cat-mounting',
    shortDescription:
      'Demonstration record for structural rails, clamps, and roof mounting assemblies.',
    description:
      'Placeholder record for corrosion-resistant solar mounting structures adapted to concrete terraces or industrial sheds.',
    images: [
      { src: '/images/commercial-industrial.webp', alt: 'Commercial shed rooftop mounting layout' },
    ],
    specifications: [
      { key: 'compatibility', label: 'Compatibility', value: 'RCC / Metal Shed Roofs (Demo)', filterable: true },
      { key: 'material', label: 'Material / Coating', value: 'Pending structural specification' },
    ],
    features: ['Tailored per site wind-load and waterproofing requirement'],
    applications: ['Flat concrete roofs', 'Metal factory sheds'],
    documents: [
      { id: 'doc-m1', type: 'Installation Guide', title: 'Mounting Guide (Pending Upload)', format: 'PDF' },
    ],
    availabilityStatus: 'demo-only',
    featured: false,
    relatedProducts: ['prod-cables-demo', 'prod-panel-bifacial-demo'],
    seoTitle: 'Rooftop Mounting Structure Kit (Demo) | MSolutions',
    seoDescription: 'Demonstration solar mounting structure listing.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
  {
    id: 'prod-cables-demo',
    slug: 'solar-cables-connectors-demo',
    name: 'Solar DC Cables & Connectors (Demo)',
    categoryId: 'cat-cables',
    shortDescription:
      'Demonstration record for outdoor UV-resistant solar DC cabling and connector assemblies.',
    description:
      'Placeholder record for outdoor solar wiring and connectors sized according to string current and voltage drop.',
    images: [
      { src: '/images/utility-solar-farm.webp', alt: 'Outdoor solar array illustrating DC cable runs' },
    ],
    specifications: [
      { key: 'compatibility', label: 'Compatibility', value: 'PV String Wiring (Demo)', filterable: true },
      { key: 'insulation', label: 'Rating / Cross-Section', value: 'TBD — verify datasheet' },
    ],
    features: ['Outdoor UV-resistant wiring category placeholder'],
    applications: ['Array-to-combiner wiring', 'Inverter interconnections'],
    documents: [],
    availabilityStatus: 'demo-only',
    featured: false,
    relatedProducts: ['prod-accessories-demo'],
    seoTitle: 'Solar DC Cables & Connectors (Demo) | MSolutions',
    seoDescription: 'Demonstration solar cables and connectors listing.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
  {
    id: 'prod-accessories-demo',
    slug: 'solar-accessories-bos-demo',
    name: 'AC/DC Protection & Earthing Kit (Demo)',
    categoryId: 'cat-accessories',
    shortDescription:
      'Demonstration record for combiner boxes, surge protection, earthing, and lightning arrestors.',
    description:
      'Placeholder record covering safety-critical electrical accessories included in properly engineered solar installations.',
    images: [
      { src: '/images/commercial-industrial.webp', alt: 'Commercial solar array representing electrical safety accessories' },
    ],
    specifications: [
      { key: 'compatibility', label: 'Compatibility', value: 'On-Grid / Hybrid / Off-Grid (Demo)', filterable: true },
    ],
    features: ['Supports clear itemization of protection hardware in proposals'],
    applications: ['Residential protection boxes', 'Commercial & industrial switchgear'],
    documents: [],
    availabilityStatus: 'demo-only',
    featured: false,
    relatedProducts: ['prod-cables-demo', 'prod-mount-demo'],
    seoTitle: 'AC/DC Protection & Earthing Kit (Demo) | MSolutions',
    seoDescription: 'Demonstration solar accessories and balance-of-system kit.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
  {
    id: 'prod-system-demo',
    slug: 'complete-solar-system-demo',
    name: 'Complete Solar Power Package (Demo)',
    categoryId: 'cat-systems',
    shortDescription:
      'Demonstration turnkey package combining modules, inverter, mounting, cabling, and protection.',
    description:
      'Placeholder package template showing how coordinated solar kits are customized to monthly usage and roof feasibility.',
    images: [
      { src: '/images/residential-villa.webp', alt: 'Complete residential rooftop solar system' },
      { src: '/images/utility-solar-farm.webp', alt: 'Ground-mounted commercial solar option' },
    ],
    specifications: [
      { key: 'compatibility', label: 'Architecture', value: 'On-Grid / Hybrid / Off-Grid (Demo)', filterable: true },
      { key: 'capacity', label: 'System Size', value: 'Sized after site survey' },
    ],
    features: [
      'Single proposal template covering core equipment and installation scope',
      'No unverified bundled pricing or savings guarantees',
    ],
    applications: ['Independent homes', 'Commercial buildings', 'Industrial sheds'],
    documents: [
      { id: 'doc-s1', type: 'Brochure', title: 'System Overview Brochure (Pending Upload)', format: 'PDF' },
    ],
    availabilityStatus: 'demo-only',
    featured: true,
    relatedProducts: ['prod-panel-mono-demo', 'prod-inverter-grid-demo'],
    seoTitle: 'Complete Solar Power Package (Demo) | MSolutions',
    seoDescription: 'Demonstration complete solar system package awaiting verified specification sheets.',
    createdAt: '2026-12-26',
    updatedAt: '2026-12-26',
    isDemo: true,
  },
];

export const PRODUCT_SLUG_ALIASES: Record<string, string> = {
  'apex-topcon-bifacial': 'bifacial-solar-panel-demo',
  'obsidian-all-black': 'solar-panel-module-demo',
  'gridpro-hybrid-inverter': 'hybrid-solar-inverter-demo',
  'voltstore-lifepo4': 'solar-battery-storage-demo',
};

export function getCategoryBySlug(slug: string): CatalogCategory | undefined {
  return CATALOG_CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryById(id: string): CatalogCategory | undefined {
  return CATALOG_CATEGORIES.find((c) => c.id === id);
}

export function getCatalogProductBySlug(slug: string): CatalogProduct | undefined {
  const resolved = PRODUCT_SLUG_ALIASES[slug] ?? slug;
  return CATALOG_PRODUCTS.find((p) => p.slug === resolved);
}
