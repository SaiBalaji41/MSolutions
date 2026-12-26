import { useEffect, useState } from 'react';
import { AdminLayout } from './AdminLayout';

interface DashboardMetrics {
  totalProducts: number;
  activeProducts: number;
  totalEnquiries: number;
  newEnquiries: number;
  pendingQuotations: number;
  publishedProjects: number;
  publishedArticles: number;
}

export function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then(async (res) => {
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return;
        const data = (await res.json()) as {
          ok?: boolean;
          metrics?: DashboardMetrics;
          error?: string;
        };
        if (res.ok && data.ok && data.metrics) setMetrics(data.metrics);
        else setError(data.error || 'Could not load database metrics.');
      })
      .catch(() => setError('Failed to query dashboard API.'));
  }, []);

  return (
    <AdminLayout title="Dashboard">
      {error ? (
        <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
          {error}
        </div>
      ) : !metrics ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-sm text-muted-foreground">
          Loading real-time metrics from PostgreSQL...
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Total Products', metrics.totalProducts],
            ['Active Products', metrics.activeProducts],
            ['Total Enquiries', metrics.totalEnquiries],
            ['New Enquiries', metrics.newEnquiries],
            ['Pending Quotations', metrics.pendingQuotations],
            ['Published Projects', metrics.publishedProjects],
            ['Published Articles', metrics.publishedArticles],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-xl border border-border bg-surface p-5 shadow-sm">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-primary">{val}</p>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
