import { FileText } from 'lucide-react';
import { trackEvent } from '../lib/analytics';

export interface DownloadItem {
  id: string;
  title: string;
  format: 'PDF';
  fileSize?: string;
  url?: string; // Provide ONLY genuine verified file URLs
}

const DEFAULT_DOWNLOADS: DownloadItem[] = [
  { id: 'company-brochure', title: 'MSolutions Company Brochure', format: 'PDF' },
  { id: 'product-catalogue', title: 'Solar Product Catalogue', format: 'PDF' },
  { id: 'solutions-brochure', title: 'Solar Solutions Overview', format: 'PDF' },
  { id: 'tech-docs', title: 'Technical Datasheets Pack', format: 'PDF' },
  { id: 'install-guide', title: 'Installation & Maintenance Guide', format: 'PDF' },
];

export function DownloadableResources({ items = DEFAULT_DOWNLOADS }: { items?: DownloadItem[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const available = Boolean(item.url && /^(https?:\/\/|\/)/.test(item.url));
        return (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4"
          >
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-primary">{item.title}</p>
                <p className="text-[11px] text-muted-foreground">
                  {item.format}
                  {item.fileSize ? ` • ${item.fileSize}` : ''}
                </p>
              </div>
            </div>
            {available && item.url ? (
              <a
                href={item.url}
                download
                onClick={() => trackEvent('brochure_downloaded', { id: item.id })}
                className="shrink-0 rounded-sm bg-primary px-3 py-1.5 text-[11px] font-semibold text-accent"
              >
                Download
              </a>
            ) : (
              <span className="shrink-0 rounded-sm bg-muted px-2.5 py-1 font-mono text-[10px] text-muted-foreground">
                Pending PDF
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
