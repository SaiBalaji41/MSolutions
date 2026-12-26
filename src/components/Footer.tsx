import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Logo } from './brand/Logo';
import { siteConfig } from '../config/site';
import { FOOTER_COMPANY_LINKS, FOOTER_SOLUTION_LINKS, ROUTES } from '../config/navigation';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-forest-950 pb-10 pt-16 text-forest-100/80">
      <div className="mx-auto max-w-main px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to={ROUTES.home} className="inline-flex" aria-label="MSolutions home">
              <Logo variant="horizontal" tone="dark-bg" size="md" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-forest-100/70">
              {siteConfig.description}
            </p>
            <p className="mt-4 inline-flex rounded-sm border border-accent/25 bg-primary/70 px-3 py-1.5 font-mono text-[10px] text-accent">
              Provisional logo &amp; contact placeholders — update in src/config/site.ts
            </p>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-warmwhite">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="transition-colors hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to={ROUTES.contact} className="transition-colors hover:text-accent">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Solutions & Resources */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-warmwhite">
              Solutions &amp; Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_SOLUTION_LINKS.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="transition-colors hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/#faq" className="transition-colors hover:text-accent">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to={ROUTES.products} className="transition-colors hover:text-accent">
                  Datasheets (Downloads)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-warmwhite">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{siteConfig.contact.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>[Official Email Placeholder]</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{siteConfig.contact.address}</span>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to={ROUTES.quote}
                className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3.5 py-2 text-xs font-semibold text-accent-foreground transition-colors hover:bg-limeaccent-300"
              >
                Request a Quote
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTES.contact}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3.5 py-2 text-xs font-semibold text-warmwhite hover:border-accent/50 hover:text-accent"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Contact Us
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center text-xs text-forest-100/60 md:flex-row md:text-left">
          <p className="break-words">
            © {year} {siteConfig.legalName}. All rights reserved. •{' '}
            {siteConfig.contact.registration}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 md:justify-end">
            <span title="Add verified social profile URLs in src/config/site.ts">
              Social: LinkedIn · Instagram · YouTube (Pending)
            </span>
            <Link to="/privacy-policy" className="hover:text-accent">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-accent">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
