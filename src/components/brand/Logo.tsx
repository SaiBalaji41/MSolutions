import { cn } from '../../lib/utils';

export interface LogoProps {
  variant?: 'horizontal' | 'icon' | 'wordmark';
  tone?: 'light-bg' | 'dark-bg';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const ICON_SIZES = { sm: 34, md: 40, lg: 48 } as const;

export function Logo({
  variant = 'horizontal',
  tone = 'dark-bg',
  size = 'md',
  className,
}: LogoProps) {
  const iconPx = ICON_SIZES[size];
  const isDarkBg = tone === 'dark-bg';

  const mark = (
    <svg
      width={iconPx}
      height={iconPx}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="14" fill="#071D1A" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="12.5"
        stroke="#C9B381"
        strokeOpacity={isDarkBg ? 0.55 : 0.42}
        strokeWidth="1.5"
      />
      <circle cx="32" cy="32" r="24" stroke="#C9B381" strokeOpacity="0.22" strokeWidth="0.9" />
      {/* Dual side arcs cradling MS monogram */}
      <path
        d="M18.5 22.5C14.8 25.5 14.8 38.5 18.5 41.5"
        stroke="#C9B381"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M45.5 22.5C49.2 25.5 49.2 38.5 45.5 41.5"
        stroke="#C9B381"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Interlocked S flowing top-to-bottom */}
      <path
        d="M37.5 19.2C36 15.5 27.6 15.2 26.8 20C26 24.4 31.2 27.8 36 33C40.5 37.8 39.2 46.8 31.6 47.4C26.4 47.8 23.2 44.6 22.8 40.6"
        stroke="#C9B381"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Subtle forest cutout separating M over S */}
      <path
        d="M21.5 39.5V24.5L32 34.5L42.5 24.5V39.5"
        stroke="#071D1A"
        strokeWidth="5.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Crisp champagne-gold M */}
      <path
        d="M21.5 39.5V24.5L32 34.5L42.5 24.5V39.5"
        stroke="#C9B381"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (variant === 'icon') {
    return (
      <span className={cn('inline-flex items-center', className)} aria-label="M Solutions">
        {mark}
      </span>
    );
  }

  const wordmark = (
    <span className="flex flex-col leading-none">
      <span
        className={cn(
          'font-display font-bold uppercase tracking-[0.14em]',
          size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-base sm:text-lg',
          isDarkBg ? 'text-[#EBE6D3]' : 'text-primary'
        )}
      >
        M SOLUTIONS
      </span>
      <span
        className={cn(
          'mt-1 hidden whitespace-nowrap font-medium uppercase tracking-[0.12em] sm:inline',
          size === 'sm' ? 'text-[7.5px]' : size === 'lg' ? 'text-[9.5px]' : 'text-[8px]',
          isDarkBg ? 'text-[#C9B381]' : 'text-[#7C6B43]'
        )}
      >
        Solar EPC | Renewable Energy | IT Solutions
      </span>
    </span>
  );

  if (variant === 'wordmark') {
    return <span className={cn('inline-flex', className)}>{wordmark}</span>;
  }

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {mark}
      {wordmark}
    </span>
  );
}
