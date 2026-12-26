import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface ContainerProps {
  children: ReactNode;
  size?: 'content' | 'main' | 'wide';
  className?: string;
}

const CONTAINER_SIZES = {
  content: 'max-w-content',
  main: 'max-w-main',
  wide: 'max-w-wide',
} as const;

export function Container({ children, size = 'main', className }: ContainerProps) {
  return (
    <div className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', CONTAINER_SIZES[size], className)}>
      {children}
    </div>
  );
}

export interface SectionProps {
  children: ReactNode;
  id?: string;
  tone?: 'background' | 'surface' | 'muted' | 'dark';
  spacing?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SECTION_TONES = {
  background: 'bg-background text-foreground',
  surface: 'bg-surface text-foreground',
  muted: 'bg-surface-muted/65 text-foreground',
  dark: 'bg-primary text-primary-foreground',
} as const;

const SECTION_SPACING = {
  sm: 'py-12 sm:py-16',
  md: 'py-16 sm:py-20 lg:py-24',
  lg: 'py-20 sm:py-28 lg:py-32',
} as const;

export function Section({
  children,
  id,
  tone = 'background',
  spacing = 'md',
  className,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn('w-full overflow-x-clip', SECTION_TONES[tone], SECTION_SPACING[spacing], className)}
    >
      {children}
    </section>
  );
}
