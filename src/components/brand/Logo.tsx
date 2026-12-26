import { cn } from '../../lib/utils';

export interface LogoProps {
  variant?: 'horizontal' | 'icon' | 'wordmark';
  tone?: 'light-bg' | 'dark-bg';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const ICON_SIZES = { sm: 30, md: 36, lg: 44 } as const;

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
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="48" height="48" rx="12" fill={isDarkBg ? '#1E754D' : '#103D2D'} />
      {isDarkBg && (
        <rect
          x="1"
          y="1"
          width="46"
          height="46"
          rx="11"
          stroke="#C8F169"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
      )}
      <path
        d="M10.5 31.5L17.5 16L24 27L30.5 16L37.5 31.5"
        stroke="#C8F169"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 35.5H34"
        stroke={isDarkBg ? '#F8FAF6' : '#1E754D'}
        strokeOpacity={isDarkBg ? 0.5 : 1}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="11.2" r="2.8" fill="#F8FAF6" />
    </svg>
  );

  if (variant === 'icon') {
    return (
      <span className={cn('inline-flex items-center', className)} aria-label="MSolutions">
        {mark}
      </span>
    );
  }

  const wordmark = (
    <span className="flex flex-col leading-none">
      <span
        className={cn(
          'font-display font-bold tracking-tight',
          size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg',
          isDarkBg ? 'text-warmwhite' : 'text-primary'
        )}
      >
        M
        <span className={isDarkBg ? 'text-accent' : 'text-secondary'}>
          Solutions
        </span>
      </span>
      <span
        className={cn(
          'mt-0.5 font-medium uppercase tracking-[0.2em]',
          size === 'lg' ? 'text-[10px]' : 'text-[9px]',
          isDarkBg ? 'text-forest-100/75' : 'text-muted-foreground'
        )}
      >
        Solar Energy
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
