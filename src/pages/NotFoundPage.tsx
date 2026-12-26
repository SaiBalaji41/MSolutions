import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found | MSolutions Solar Energy"
        description="The page you requested could not be found."
        path="/404"
        noIndex={true}
      />
      <section className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-4 py-28 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-forest-700">
          404
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold text-forest-900">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-mutedgreen">
          The link you followed may have moved or does not exist.
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-semibold text-limeaccent-400 hover:bg-forest-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Return Home
        </Link>
      </section>
    </>
  );
}
