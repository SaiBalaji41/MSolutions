// Central configuration file for MSolutions Solar Energy.
// Replace clearly marked placeholder fields with verified company information before launch.

export const SITE_CONFIG = {
  brandName: 'MSolutions',
  legalName: 'MSolutions Solar Energy',
  tagline: 'Solar Panels & Engineered Clean-Energy Systems',
  domain: (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://msolutions.energy',
  enquiryEndpoint: (import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined) || '/api/enquiry',

  // Editable placeholders — replace with official business details
  contact: {
    phoneDisplay: '+91 [PLACEHOLDER PHONE]',
    phoneRaw: '910000000000',
    whatsappNumber: '910000000000',
    email: 'hello@msolutions.energy',
    addressLine: '[Official Office Address Placeholder], India',
    serviceArea: 'Serving Residential, Commercial & Industrial Customers in India',
    hours: 'Mon – Sat · 9:00 AM – 6:30 PM IST (Placeholder)',
    registrationNote: '[Company CIN / GST Registration Placeholder]',
  },

  flags: {
    isDemoContent: true,
    hasVerifiedBackend: false,
  },
} as const;

export const WHY_CHOOSE_ITEMS = [
  {
    id: 'engineering',
    number: '01',
    title: 'Engineering-First Sizing',
    description:
      'Every proposal starts with load profiling, roof orientation, and shading considerations rather than oversized cookie-cutter quotes.',
  },
  {
    id: 'component-clarity',
    number: '02',
    title: 'Transparent Component Specs',
    description:
      'Module technology, inverter architecture, mounting hardware, and warranty terms are itemized clearly before project sign-off.',
  },
  {
    id: 'lifecycle',
    number: '03',
    title: 'End-to-End Execution Flow',
    description:
      'Structured delivery covering site assessment, design documentation, installation, testing, and ongoing maintenance guidance.',
  },
  {
    id: 'scalable',
    number: '04',
    title: 'Homes to Industrial Scale',
    description:
      'Modular system designs tailored for independent villas, commercial offices, warehouses, and high-load manufacturing facilities.',
  },
] as const;

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  location: string;
  systemNote: string;
  isDemo: boolean;
}

// Placeholder testimonials — replace exclusively with verified customer feedback before production launch.
export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'demo-t1',
    quote:
      '[Placeholder Testimonial] Insert verified feedback from a residential rooftop customer describing survey clarity, installation neatness, and bill reduction.',
    author: 'Customer Name (Demo)',
    role: 'Homeowner',
    location: 'Location Placeholder',
    systemNote: 'Residential Rooftop Sample',
    isDemo: true,
  },
  {
    id: 'demo-t2',
    quote:
      '[Placeholder Testimonial] Insert verified feedback from a commercial facility manager covering daytime tariff savings and project coordination.',
    author: 'Facility Lead (Demo)',
    role: 'Operations Manager',
    location: 'Location Placeholder',
    systemNote: 'Commercial Rooftop Sample',
    isDemo: true,
  },
  {
    id: 'demo-t3',
    quote:
      '[Placeholder Testimonial] Insert verified feedback from an industrial client regarding structural safety, commissioning, and post-installation support.',
    author: 'Plant Director (Demo)',
    role: 'Industrial Client',
    location: 'Location Placeholder',
    systemNote: 'Industrial Solar Sample',
    isDemo: true,
  },
];

export const FAQ_ITEMS = [
  {
    question: 'How does solar energy work?',
    answer:
      'Photovoltaic (PV) solar panels capture sunlight and convert it into direct current (DC) electricity. An inverter then converts that DC power into alternating current (AC) electricity used by lights, appliances, and equipment.',
  },
  {
    question: 'What is the difference between on-grid and off-grid solar?',
    answer:
      'On-grid systems stay connected to the utility electricity network and do not operate independently during grid outages for safety reasons. Off-grid systems use battery storage to supply electricity independently without relying on the utility grid.',
  },
  {
    question: 'Can solar panels work on cloudy days?',
    answer:
      'Yes, solar panels still produce electricity under diffuse or cloudy daylight, though output is lower than under clear, direct sunlight. System planning accounts for seasonal weather patterns rather than peak sunshine alone.',
  },
  {
    question: 'How do I determine the right solar system size?',
    answer:
      'Proper sizing depends on monthly electricity consumption, daytime vs evening load distribution, available unshaded roof or ground area, local irradiance, and whether battery backup is required. A qualified site assessment confirms the final capacity.',
  },
  {
    question: 'How should solar panels be maintained?',
    answer:
      'Basic maintenance involves periodic gentle cleaning of dust and debris during cool hours (never walking on the glass), keeping nearby trees trimmed to prevent new shading, monitoring inverter status, and scheduling periodic electrical safety inspections.',
  },
] as const;

export const COMPANY_VALUES = [
  {
    title: 'Technical Honesty',
    description:
      'No exaggerated generation promises or unverified specification claims. Every figure is framed clearly around site realities.',
  },
  {
    title: 'Safety & Longevity',
    description:
      'Prioritizing sound electrical protection, roof integrity, corrosion-conscious hardware, and maintainable layouts built for long operating life.',
  },
  {
    title: 'Customer Clarity',
    description:
      'Making solar sizing, system types, and maintenance requirements straightforward for homeowners and enterprise buyers alike.',
  },
  {
    title: 'Responsible Transition',
    description:
      'Supporting lower-carbon electricity adoption across homes, businesses, and industrial corridors through practical renewable infrastructure.',
  },
] as const;

export const ABOUT_TEAM_PLACEHOLDERS = [
  {
    name: '[Team Member Name]',
    role: 'Engineering & Design Lead',
    bio: 'Replace with verified biography covering solar design experience and qualifications.',
  },
  {
    name: '[Team Member Name]',
    role: 'Project Delivery Lead',
    bio: 'Replace with verified biography covering EPC execution and site safety leadership.',
  },
  {
    name: '[Team Member Name]',
    role: 'Client Advisory & Sales',
    bio: 'Replace with verified biography covering residential and commercial consultation.',
  },
] as const;
