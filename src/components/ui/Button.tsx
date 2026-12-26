import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'text' | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  to?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-foreground hover:bg-limeaccent-300 active:bg-limeaccent-500 shadow-sm',
  secondary:
    'bg-primary text-primary-foreground hover:bg-forest-800 active:bg-forest-950 shadow-sm',
  outline:
    'border border-primary/25 bg-surface text-primary hover:border-secondary hover:bg-forest-50 active:bg-forest-100',
  ghost:
    'bg-transparent text-primary hover:bg-surface-muted active:bg-border',
  text:
    'bg-transparent px-0 text-secondary underline-offset-4 hover:text-primary hover:underline',
  icon:
    'border border-border bg-surface text-primary hover:border-secondary hover:bg-forest-50',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs rounded-sm gap-1.5',
  md: 'h-11 px-5 text-sm rounded-md gap-2',
  lg: 'h-12 px-6 text-base rounded-md gap-2.5',
};

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 w-9 rounded-sm',
  md: 'h-11 w-11 rounded-md',
  lg: 'h-12 w-12 rounded-md',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  to,
  leftIcon,
  rightIcon,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const classes = cn(
    'inline-flex items-center justify-center font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55',
    VARIANT_CLASSES[variant],
    variant === 'icon' ? ICON_SIZE_CLASSES[size] : SIZE_CLASSES[size],
    variant === 'text' && 'h-auto px-0 py-1',
    className
  );

  const content = (
    <>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </>
  );

  if (to && !isDisabled) {
    return (
      <Link to={to} className={classes} aria-label={rest['aria-label']}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={classes}
      {...rest}
    >
      {content}
    </button>
  );
}
