export type ProjectType = 'Residential' | 'Commercial' | 'Industrial';

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  location: string;
  projectType: ProjectType;
  capacity: string;
  image: string;
  gallery: string[];
  imageAlt: string;
  description: string;
  systemArch: string;
  challenge: string;
  solution: string;
  implementation: string;
  resultsNote: string;
  isDemo: true;
}

// Clearly labelled DEMO SAMPLE records until verified MSolutions installations are supplied.
export const PROJECTS: ProjectItem[] = [
  {
    id: 'demo-villa-rooftop',
    slug: 'residential-rooftop-sample',
    title: 'Residential Rooftop Layout (Demo Sample)',
    location: '[Location Pending Verification]',
    projectType: 'Residential',
    capacity: '[Capacity Pending Verification]',
    image: '/images/residential-villa.webp',
    gallery: ['/images/residential-villa.webp', '/images/utility-solar-farm.webp'],
    imageAlt: 'Illustrative demo image of a contemporary villa with rooftop solar panels',
    description:
      'Demonstration layout showcasing how residential rooftop installations will be documented once verified photos and specifications are provided.',
    systemArch: 'Hybrid Rooftop Concept',
    challenge:
      '[Demo Placeholder] Describe actual homeowner requirements such as roof geometry, shading constraints, or outage backup goals.',
    solution:
      '[Demo Placeholder] Summarize verified module placement, inverter selection, and mounting approach.',
    implementation:
      '[Demo Placeholder] Record verified installation scope, safety testing, and utility commissioning details.',
    resultsNote: 'Documented performance results pending verified client installation.',
    isDemo: true,
  },
  {
    id: 'demo-coastal-facility',
    slug: 'commercial-rooftop-sample',
    title: 'Commercial Facility Layout (Demo Sample)',
    location: '[Location Pending Verification]',
    projectType: 'Commercial',
    capacity: '[Capacity Pending Verification]',
    image: '/images/commercial-industrial.webp',
    gallery: ['/images/commercial-industrial.webp', '/images/residential-villa.webp'],
    imageAlt: 'Illustrative demo image of a commercial campus with rooftop solar panels',
    description:
      'Demonstration card illustrating commercial behind-the-meter solar case studies for future client approval.',
    systemArch: 'On-Grid Commercial Concept',
    challenge:
      '[Demo Placeholder] Outline daytime electricity load patterns, shed roof conditions, or transformer limits.',
    solution:
      '[Demo Placeholder] Document verified array architecture, safety walkways, and protection equipment.',
    implementation:
      '[Demo Placeholder] Note verified execution phases without disrupting business operations.',
    resultsNote: 'Documented generation results pending verified client installation.',
    isDemo: true,
  },
  {
    id: 'demo-ground-mount',
    slug: 'industrial-solar-sample',
    title: 'Industrial Solar Array (Demo Sample)',
    location: '[Location Pending Verification]',
    projectType: 'Industrial',
    capacity: '[Capacity Pending Verification]',
    image: '/images/utility-solar-farm.webp',
    gallery: ['/images/utility-solar-farm.webp', '/images/commercial-industrial.webp'],
    imageAlt: 'Illustrative demo image of ground-mounted solar rows facing morning sunlight',
    description:
      'Demonstration portfolio entry showing how industrial ground-mount or large rooftop projects will be presented.',
    systemArch: 'Ground-Mount Industrial Concept',
    challenge:
      '[Demo Placeholder] Summarize industrial power demand, land or roof load limits, and environmental exposure.',
    solution:
      '[Demo Placeholder] Detail verified structural design, inverter stations, and monitoring layout.',
    implementation:
      '[Demo Placeholder] Capture verified civil/structural works, electrical testing, and handover.',
    resultsNote: 'Documented operational metrics pending verified client installation.',
    isDemo: true,
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
