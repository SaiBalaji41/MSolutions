export interface ArticleItem {
  slug: string;
  title: string;
  category:
    | 'Buying Guides'
    | 'Efficiency'
    | 'Installation'
    | 'Residential'
    | 'Commercial'
    | 'Maintenance'
    | 'Industry Updates';
  readTime: string;
  publishedDate: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  keywords: string[];
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export const ARTICLES: ArticleItem[] = [
  {
    slug: 'solar-panel-buying-guide-india',
    title: 'Solar Panel Buying Guide in India: What to Check Before You Invest',
    category: 'Buying Guides',
    readTime: '6 min read',
    publishedDate: '2026-12-20',
    excerpt:
      'Compare module technology, manufacturer datasheets, inverter sizing, mounting structure quality, and warranty terms without getting misled by headline pricing.',
    image: '/images/residential-villa.webp',
    imageAlt: 'Modern home rooftop illustrating solar panel selection planning',
    keywords: ['solar panels in India', 'solar panel buying guide', 'solar panel suppliers'],
    sections: [
      {
        heading: '1. Evaluate Verified Datasheets, Not Just Wattage',
        paragraphs: [
          'Two panels with the same rated wattage can perform differently over time depending on cell technology, temperature coefficient, annual degradation rate, and mechanical build quality. Always request the exact manufacturer datasheet for the SKU quoted.',
          'Check electrical parameters, operating temperature specs, and whether the quotation names the exact brand and series for panels, inverters, DC cables, and surge protection devices.',
        ],
      },
      {
        heading: '2. Match System Architecture to Your Grid Reality',
        paragraphs: [
          'If your location enjoys stable grid electricity and supports net metering, an on-grid system typically offers the simplest cost-per-kW profile. If outages interrupt critical appliances or business equipment, compare hybrid systems paired with appropriately sized battery storage.',
        ],
      },
      {
        heading: '3. Look Closely at Structural Mounting & Safety',
        paragraphs: [
          'Solar panels are built to last decades, so the mounting structure, corrosion protection, earthing, lightning arrestor, and waterproofing seals must be built to match. Ask how the structure is anchored and how roof leaks are prevented.',
        ],
      },
    ],
  },
  {
    slug: 'understanding-solar-panel-efficiency',
    title: 'Solar Panel Efficiency Explained: Why It Matters for Limited Roof Space',
    category: 'Efficiency',
    readTime: '5 min read',
    publishedDate: '2026-12-18',
    excerpt:
      'Learn what module efficiency percentages actually measure, how heat impacts output, and when higher-efficiency N-Type panels justify the space savings.',
    image: '/images/utility-solar-farm.webp',
    imageAlt: 'Rows of solar modules capturing sunlight in a utility solar field',
    keywords: ['solar panel efficiency', 'N-Type TOPCon', 'solar energy output'],
    sections: [
      {
        heading: 'What Efficiency Really Measures',
        paragraphs: [
          'Solar panel efficiency describes the percentage of incoming sunlight hitting a module surface that is converted into usable electrical power under standard test conditions (STC). Higher efficiency lets you generate more kilowatts per square metre of roof area.',
        ],
      },
      {
        heading: 'Temperature Coefficient & Real-World Indian Summers',
        paragraphs: [
          'Because rooftop panels operate far hotter than laboratory test temperatures in much of India, the module temperature coefficient plays an important role in midday yield. Lower temperature coefficients mean less output drop on hot afternoons.',
        ],
      },
    ],
  },
  {
    slug: 'rooftop-solar-installation-guide',
    title: 'Step-by-Step Rooftop Solar Installation Guide for Property Owners',
    category: 'Installation',
    readTime: '5 min read',
    publishedDate: '2026-12-15',
    excerpt:
      'From initial electricity-bill review and shadow analysis to mounting, wiring, safety testing, and utility meter coordination.',
    image: '/images/commercial-industrial.webp',
    imageAlt: 'Completed commercial rooftop solar panel layout from aerial view',
    keywords: ['rooftop solar installation', 'rooftop solar systems', 'solar installation steps'],
    sections: [
      {
        heading: 'Site Assessment & Shading Check',
        paragraphs: [
          'Accurate installation begins before hardware reaches the roof. Engineers assess usable area, structural load paths, cable routing shafts, meter phase, and seasonal shading from nearby tanks, parapets, or trees.',
        ],
      },
      {
        heading: 'Mounting, Electrical Integration & Testing',
        paragraphs: [
          'Once drawings are approved, installation teams anchor corrosion-protected rails, place modules neatly for airflow and cleaning access, dress UV-rated DC cables inside conduits, install AC/DC protection boxes, and commission the inverter after earthing verification.',
        ],
      },
    ],
  },
  {
    slug: 'solar-panel-maintenance-checklist',
    title: 'Practical Solar Maintenance Checklist to Protect Long-Term Generation',
    category: 'Maintenance',
    readTime: '4 min read',
    publishedDate: '2026-12-10',
    excerpt:
      'Simple cleaning habits, visual inspection cues, and inverter monitoring checks that keep residential and commercial solar arrays running reliably.',
    image: '/images/residential-villa.webp',
    imageAlt: 'Clean residential rooftop solar panels under morning sunlight',
    keywords: ['solar maintenance', 'solar panel cleaning', 'rooftop solar care'],
    sections: [
      {
        heading: 'Smart Cleaning Habits',
        paragraphs: [
          'Dust, pollen, and bird droppings gradually lower panel output. Clean gently during cool early-morning or late-evening hours using soft water and non-abrasive tools—never walk directly on panel glass or spray cold water onto scorching panels.',
        ],
      },
      {
        heading: 'Monitoring & Periodic Electrical Checks',
        paragraphs: [
          'Review your inverter generation log periodically to spot unusual drops relative to weather. Schedule periodic qualified inspections for loose connectors, cable wear, mounting fasteners, earthing continuity, and surge-protector indicator status.',
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string): ArticleItem | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

export const ARTICLE_CATEGORIES = [
  'All',
  'Buying Guides',
  'Efficiency',
  'Installation',
  'Maintenance',
] as const;
