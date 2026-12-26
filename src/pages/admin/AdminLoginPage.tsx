import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Lock, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';
import { Logo } from '../../components/brand/Logo';
import { FormLabel, Input } from '../../components/ui/FormControls';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your administrator email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setError(
          'Admin backend API (/api/admin/login) is not active on this static preview. Deploy with PostgreSQL, Prisma migrations, DATABASE_URL, and SESSION_SECRET configured.'
        );
        return;
      }

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        navigate('/admin');
        return;
      }

      setError(data.error || 'Authentication failed.');
    } catch {
      setError(
        'Could not reach authentication endpoint (/api/admin/login). Verify DATABASE_URL and SESSION_SECRET configuration.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-forest-950 px-4 py-12 text-warmwhite">
      <SeoHead
        title="Admin Login | MSolutions"
        description="Restricted MSolutions administrator login."
        path="/admin/login"
        noIndex={true}
      />

      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-primary/80 p-8 shadow-lg backdrop-blur-xl">
        <div className="flex flex-col items-center text-center">
          <Logo variant="horizontal" tone="dark-bg" size="md" />
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-forest-950/60 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-accent">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Protected Admin Portal
          </div>
          <h1 className="type-h2 mt-4 text-warmwhite">Administrator Sign In</h1>
          <p className="mt-1.5 text-xs text-forest-100/75">
            Server-side session auth via HTTP-only cookies &amp; scrypt password verification. No
            default credentials exist.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
          <div>
            <FormLabel htmlFor="admin-email" className="text-forest-100">
              Admin Email
            </FormLabel>
            <Input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@your-domain.com"
              className="border-white/15 bg-forest-950/70 text-warmwhite placeholder:text-forest-100/40"
            />
          </div>

          <div>
            <FormLabel htmlFor="admin-password" className="text-forest-100">
              Password
            </FormLabel>
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="border-white/15 bg-forest-950/70 text-warmwhite placeholder:text-forest-100/40"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-amber-300/60 bg-amber-950/60 p-3 text-xs text-amber-100"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <p>{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:bg-limeaccent-300 disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Verifying...' : 'Sign In Securely'}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-forest-100/65">
          <Link to="/" className="underline hover:text-accent">
            ← Return to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
