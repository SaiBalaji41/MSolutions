import { SITE_CONFIG } from '../data/siteConfig';

/**
 * Canonical MSolutions Phase 1 site & brand configuration.
 * Keep all editable business placeholders here (via src/data/siteConfig.ts).
 * Do not hardcode fabricated addresses, phone numbers, awards, or credentials.
 */
export const siteConfig = {
  name: SITE_CONFIG.brandName,
  legalName: SITE_CONFIG.legalName,
  industry: 'Solar energy and solar panel sales',
  personality: ['Premium', 'Innovative', 'Reliable', 'Sustainable'] as const,
  tagline: SITE_CONFIG.tagline,
  description:
    '[Company Description Placeholder] MSolutions supplies solar panels and engineered renewable energy systems for residential, commercial, and industrial customers.',
  siteUrl: SITE_CONFIG.domain,
  enquiryEndpoint: SITE_CONFIG.enquiryEndpoint,
  titleTemplate: '%s | MSolutions Solar Energy',
  defaultTitle: 'MSolutions | Solar Panels, Rooftop Solar & Energy Solutions in India',
  logo: {
    svgPath: '/favicon.svg',
    isPlaceholder: false,
    note: 'Official M Solutions interlocked MS monogram (Solar EPC | Renewable Energy | IT Solutions).',
  },
  colors: {
    primary: '#103D2D',
    secondary: '#1E754D',
    accent: '#C8F169',
    background: '#F8FAF6',
    text: '#17221D',
    softGrey: '#E9EEE9',
  },
  contact: {
    phone: SITE_CONFIG.contact.phoneDisplay,
    phoneRaw: SITE_CONFIG.contact.phoneRaw,
    whatsapp: SITE_CONFIG.contact.whatsappNumber,
    email: SITE_CONFIG.contact.email,
    address: SITE_CONFIG.contact.addressLine,
    serviceArea: SITE_CONFIG.contact.serviceArea,
    hours: SITE_CONFIG.contact.hours,
    registration: SITE_CONFIG.contact.registrationNote,
  },
  social: {
    linkedin: '',
    instagram: '',
    youtube: '',
    facebook: '',
  },
  isPlaceholderData: SITE_CONFIG.flags.isDemoContent,
} as const;

export type SiteConfig = typeof siteConfig;
