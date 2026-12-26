import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  lazy?: boolean;
}

export function ProductImage({ src, alt, className, lazy = true }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex h-full w-full flex-col items-center justify-center bg-surface-muted text-muted-foreground',
          className
        )}
      >
        <ImageOff className="h-7 w-7 opacity-60" aria-hidden="true" />
        <span className="mt-1.5 font-mono text-[10px] uppercase tracking-wider">
          Image Pending
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={640}
      height={480}
      loading={lazy ? 'lazy' : undefined}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
