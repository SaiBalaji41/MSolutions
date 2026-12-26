import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: Crumb[];
  tone?: 'light' | 'dark';
}

export function Breadcrumbs({ items, tone = 'dark' }: BreadcrumbsProps) {
  const textColor = tone === 'dark' ? 'text-forest-100/75' : 'text-mutedgreen';
  const activeColor = tone === 'dark' ? 'text-limeaccent-400' : 'text-forest-900';

  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-xs ${textColor}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="transition-colors hover:text-limeaccent-400 focus:underline"
              >
                {item.label}
              </Link>
            ) : (
              <span className={`font-medium ${activeColor}`} aria-current={isLast ? 'page' : undefined}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
