import { AdminLayout } from './AdminLayout';

interface AdminSectionPageProps {
  title: string;
  endpoint: string;
  requiredRole: string;
  description: string;
}

export function AdminSectionPage({
  title,
  endpoint,
  requiredRole,
  description,
}: AdminSectionPageProps) {
  return (
    <AdminLayout title={title}>
      <div className="rounded-2xl border border-border bg-surface p-7 shadow-sm">
        <p className="font-mono text-[11px] uppercase tracking-wider text-secondary">
          Protected Module • Required Permission: {requiredRole}
        </p>
        <h2 className="type-h2 mt-2 text-primary">{title}</h2>
        <p className="type-body-sm mt-2 max-w-2xl text-muted-foreground">{description}</p>
        <div className="mt-5 rounded-xl border border-dashed border-primary/25 bg-muted/60 p-4 text-xs text-foreground">
          Server API Route: <code>{endpoint}</code>. Once <code>DATABASE_URL</code>, Prisma
          migrations, and object storage credentials are attached, live records load exclusively
          from PostgreSQL (no mock data displayed).
        </div>
      </div>
    </AdminLayout>
  );
}
