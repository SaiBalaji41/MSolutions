import type {
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export function FormLabel({
  children,
  required,
  className,
  ...rest
}: LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
  return (
    <label
      className={cn('mb-1.5 block text-xs font-semibold text-foreground', className)}
      {...rest}
    >
      {children}
      {required && (
        <span className="ml-0.5 text-destructive" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}

export function HelperText({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <p id={id} className="type-caption mt-1 text-muted-foreground">
      {children}
    </p>
  );
}

export function FormError({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-destructive">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function FormSuccess({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <p id={id} role="status" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-success">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

const baseFieldClass =
  'w-full rounded-md border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:border-secondary disabled:cursor-not-allowed disabled:opacity-60';

export function Input({
  invalid,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        baseFieldClass,
        invalid ? 'border-destructive focus-visible:ring-destructive' : 'border-border',
        className
      )}
      {...rest}
    />
  );
}

export function Textarea({
  invalid,
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        baseFieldClass,
        'resize-y',
        invalid ? 'border-destructive focus-visible:ring-destructive' : 'border-border',
        className
      )}
      {...rest}
    />
  );
}

export function Select({
  invalid,
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(
        baseFieldClass,
        invalid ? 'border-destructive focus-visible:ring-destructive' : 'border-border',
        className
      )}
      {...rest}
    >
      {children}
    </select>
  );
}

export function Checkbox({
  label,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={cn('inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground', className)}>
      <input
        type="checkbox"
        className="h-4 w-4 rounded-xs border border-border accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
}

export function Radio({
  label,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={cn('inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground', className)}>
      <input
        type="radio"
        className="h-4 w-4 border border-border accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
}
