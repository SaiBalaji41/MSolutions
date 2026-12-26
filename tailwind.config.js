/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        /* Semantic Design System Tokens (bound to CSS variables in src/index.css) */
        primary: {
          DEFAULT: 'var(--color-primary)',
          foreground: 'var(--color-primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--color-secondary)',
          foreground: 'var(--color-secondary-foreground)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          foreground: 'var(--color-accent-foreground)',
        },
        background: 'var(--color-background)',
        foreground: 'var(--color-foreground)',
        surface: {
          DEFAULT: 'var(--color-surface)',
          muted: 'var(--color-surface-muted)',
        },
        muted: {
          DEFAULT: 'var(--color-muted)',
          foreground: 'var(--color-muted-foreground)',
        },
        border: 'var(--color-border)',
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        destructive: 'var(--color-destructive)',
        'focus-ring': 'var(--color-focus-ring)',

        /* Legacy / scale aliases preserving Phase 1 compatibility */
        forest: {
          950: '#081D15',
          900: '#103D2D',
          800: '#15513C',
          700: '#1E754D',
          600: '#258A5B',
          500: '#2FA16B',
          100: '#DCECE4',
          50: '#EFF5F1',
        },
        limeaccent: {
          300: '#D9F88F',
          400: '#C8F169',
          500: '#B2DF4C',
          600: '#8AB82D',
        },
        warmwhite: '#F8FAF6',
        charcoal: '#17221D',
        softgrey: '#E9EEE9',
        mutedgreen: '#68756C',
      },
      maxWidth: {
        content: '48rem',
        main: '80rem',
        wide: '90rem',
      },
      borderRadius: {
        xs: '0.375rem',
        sm: '0.5rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '1.5rem',
        '2xl': '2rem',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(23, 34, 29, 0.05)',
        sm: '0 4px 12px -4px rgba(16, 61, 45, 0.1)',
        md: '0 10px 30px -15px rgba(23, 34, 29, 0.14)',
        lg: '0 24px 60px -24px rgba(16, 61, 45, 0.24)',
        editorial: '0 24px 60px -24px rgba(16, 61, 45, 0.22)',
        'soft-card': '0 10px 30px -15px rgba(23, 34, 29, 0.12)',
        'lime-glow': '0 16px 40px -12px rgba(200, 241, 105, 0.35)',
      },
      zIndex: {
        dropdown: '40',
        sticky: '50',
        overlay: '60',
        modal: '70',
        toast: '80',
      },
      backgroundImage: {
        'eco-grid':
          'linear-gradient(to right, rgba(200,241,105,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(200,241,105,0.06) 1px, transparent 1px)',
        'paper-grid':
          'linear-gradient(to right, rgba(16,61,45,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,61,45,0.045) 1px, transparent 1px)',
      },
      keyframes: {
        'pulse-flow': {
          '0%': { strokeDashoffset: '48' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        'pulse-flow': 'pulse-flow 1.8s linear infinite',
      },
    },
  },
  plugins: [],
};
