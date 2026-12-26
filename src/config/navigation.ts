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
];

export const FOOTER_SOLUTION_LINKS: NavItem[] = [
  { label: 'Residential Solar', href: ROUTES.solutionDetail('residential') },
  { label: 'Commercial Solar', href: ROUTES.solutionDetail('commercial') },
  { label: 'Industrial Solar', href: ROUTES.solutionDetail('industrial') },
  { label: 'On-Grid / Off-Grid / Hybrid', href: ROUTES.solutionDetail('hybrid') },
  { label: 'Savings Calculator', href: ROUTES.calculator },
];
