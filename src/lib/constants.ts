export const BRAND_TOKENS = {
  color: {
    forest950: '#081D15',
    forest900: '#103D2D',
    forest800: '#15513C',
    forest700: '#1E754D',
    lime400: '#C8F169',
    warmWhite: '#F8FAF6',
    charcoal: '#17221D',
    softGrey: '#E9EEE9',
  },
  fonts: {
    heading: '"Space Grotesk", system-ui, sans-serif',
    body: '"Inter", system-ui, sans-serif',
    mono: '"JetBrains Mono", monospace',
  },
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  },
  containerMaxWidth: '80rem',
  radii: {
    button: '0.75rem',
    card: '1.5rem',
    heroPanel: '2rem',
  },
} as const;

export const ENQUIRY_LIMITS = {
  maxNameLength: 120,
  maxPhoneLength: 24,
  maxEmailLength: 160,
  maxMessageLength: 1500,
} as const;
