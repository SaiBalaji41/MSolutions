import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  FileText,
  Fingerprint,
  FolderKanban,
  FolderTree,
  History,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ReceiptText,
  Settings,
  Users,
  X,
  BookOpen,
} from 'lucide-react';
import { Logo } from '../../components/brand/Logo';
import { SeoHead } from '../../components/SeoHead';

interface AdminProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
}

const SIDEBAR_LINKS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Enquiries', to: '/admin/enquiries', icon: Inbox },
  { label: 'Quotations', to: '/admin/quotations', icon: ReceiptText },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
  { label: 'Articles', to: '/admin/articles', icon: BookOpen },
  { label: 'Resources', to: '/admin/resources', icon: FileText },
  { label: 'Media Library', to: '/admin/media', icon: ImageIcon },
  { label: 'Administrators', to: '/admin/administrators', icon: Users },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: History },
  { label: 'Biometrics', to: '/admin/biometric', icon: Fingerprint },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export function AdminLayout({
  children,
  title,
  renderWhileUnconfigured = false,
}: {
  children: ReactNode;
  title: string;
  renderWhileUnconfigured?: boolean;
}) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authState, setAuthState] = useState<'checking' | 'authenticated' | 'unconfigured'>('checking');
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [backendMessage, setBackendMessage] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/session')
      .then(async (res) => {
        if (!active) return;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
          setAuthState('unconfigured');
          setBackendMessage(
            'Static preview mode: /api/admin/session is not running. Deploy with DATABASE_URL, SESSION_SECRET, and Prisma migrations to enable live authenticated administration.'
          );
          return;
        }
        if (res.status === 401) {
          navigate('/admin/login', { replace: true });
          return;
        }
        const data = (await res.json()) as {
          ok?: boolean;
          admin?: AdminProfile;
          code?: string;
          error?: string;
        };
        if (res.status === 503 || data.code === 'BACKEND_NOT_CONFIGURED') {
          setAuthState('unconfigured');
          setBackendMessage(data.error || 'Database / session secrets are not configured.');
          return;
        }
        if (res.ok && data.ok && data.admin) {
          setAdmin(data.admin);
          setAuthState('authenticated');
        } else {
          navigate('/admin/login', { replace: true });
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthState('unconfigured');
        setBackendMessage('Could not reach /api/admin/session. Backend setup is pending.');
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => undefined);
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <SeoHead
        title={`${title} | MSolutions Admin`}
        description="Restricted MSolutions administration portal."
        path="/admin"
        noIndex={true}
      />

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-forest-950 text-warmwhite lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <Link to="/admin" aria-label="MSolutions Admin Home">
            <Logo variant="horizontal" tone="dark-bg" size="sm" />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin Navigation">
          {SIDEBAR_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-secondary text-accent'
                      : 'text-forest-100/80 hover:bg-white/10 hover:text-warmwhite'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          {admin && (
            <div className="mb-2 rounded-md bg-primary/60 px-3 py-2 text-xs">
              <p className="font-semibold text-warmwhite">{admin.name}</p>
              <p className="font-mono text-[10px] text-accent">{admin.role}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-forest-100/80 hover:bg-white/10 hover:text-warmwhite"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-modal bg-forest-950/75 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <aside
            className="flex h-full w-64 flex-col bg-forest-950 p-3 text-warmwhite"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
              <Logo variant="horizontal" tone="dark-bg" size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close admin menu"
                className="p-1.5 text-warmwhite"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {SIDEBAR_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium ${
                        isActive ? 'bg-secondary text-accent' : 'text-forest-100/85 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin navigation"
              className="rounded-md border border-border p-2 text-primary lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-bold text-primary">{title}</h1>
          </div>
          <Link to="/" className="text-xs font-semibold text-secondary hover:text-primary">
            View Public Site
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {authState === 'checking' && (
            <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
              Verifying server administrator session...
            </div>
          )}

          {authState === 'unconfigured' && (
            <div className="space-y-4">
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Backend &amp; Database Configuration Required</p>
                  <p className="mt-1 text-xs leading-relaxed">{backendMessage}</p>
                  <p className="mt-2 font-mono text-[11px]">
                    Required env: DATABASE_URL, SESSION_SECRET (24+ chars), BOOTSTRAP_ADMIN_*
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-dashed border-primary/25 bg-surface p-6 text-xs text-muted-foreground">
                No fabricated metrics or mock login bypass are rendered here. Complete the setup
                steps in <code>docs/DATABASE_SETUP_AND_MIGRATIONS.md</code> to activate live data.
              </div>
              {renderWhileUnconfigured && <div className="pt-2">{children}</div>}
            </div>
          )}

          {authState === 'authenticated' && children}
        </main>
      </div>
    </div>
  );
}
