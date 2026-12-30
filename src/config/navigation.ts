export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export const ROUTES = {
  home: '/',
  about: '/about',
  products: '/products',
  productDetail: (slug: string) => `/products/${slug}`,
  solutions: '/solutions',
  solutionDetail: (slug: string) => `/solutions/${slug}`,
  installationService: '/services/installation',
  maintenanceService: '/services/maintenance',
  faq: '/faq',
  projects: '/projects',
  calculator: '/solar-calculator',
  requestQuote: '/request-quote',
  resources: '/resources',
  articleDetail: (slug: string) => `/resources/${slug}`,
  contact: '/contact',
  quote: '/contact?type=quotation',
} as const;

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', href: ROUTES.home },
  { label: 'About', href: ROUTES.about },
  { label: 'Products', href: ROUTES.products },
  { label: 'Solutions', href: ROUTES.solutions },
  { label: 'Projects', href: ROUTES.projects },
  { label: 'Resources', href: ROUTES.resources },
  { label: 'Contact', href: ROUTES.contact },
];

export const FOOTER_COMPANY_LINKS: NavItem[] = [
  { label: 'About Us', href: ROUTES.about },
  { label: 'Solar Products', href: ROUTES.products },
  { label: 'Projects', href: ROUTES.projects },
  { label: 'Resources & Blog', href: ROUTES.resources },
  { label: 'Frequently Asked Questions', href: ROUTES.faq },
];

export const FOOTER_SOLUTION_LINKS: NavItem[] = [
  { label: 'Residential Solar', href: ROUTES.solutionDetail('residential') },
  { label: 'Commercial Solar', href: ROUTES.solutionDetail('commercial') },
  { label: 'Industrial Solar', href: ROUTES.solutionDetail('industrial') },
  { label: 'Agricultural Solar', href: ROUTES.solutionDetail('agricultural') },
  { label: 'Installation Services', href: ROUTES.installationService },
  { label: 'Maintenance & Support', href: ROUTES.maintenanceService },
  { label: 'Savings Calculator', href: ROUTES.calculator },
];
