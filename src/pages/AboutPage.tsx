import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { ABOUT_TEAM_PLACEHOLDERS, COMPANY_VALUES, SITE_CONFIG } from '../data/siteConfig';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About MSolutions | Solar Energy & Clean Infrastructure"
        description="Learn about MSolutions' approach to residential, commercial, and industrial solar energy, engineering principles, vision, mission, and quality commitment."
        path="/about"
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
            { '@type': 'ListItem', position: 2, name: 'About Us', item: `${SITE_CONFIG.domain}/about` },
          ],
        }}
      />

      <PageHero
        eyebrow="About MSolutions"
        title="Building Dependable Solar Infrastructure With Clarity and Care."
        description="MSolutions focuses on practical solar panel supply and engineered renewable-energy systems for homeowners, businesses, and industrial sites."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About Us' }]}
      />

      <section className="bg-warmwhite py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl font-bold text-forest-900">
              Company Introduction
            </h2>
            <p className="mt-4 text-base leading-relaxed text-mutedgreen">
              Solar adoption succeeds when design, component transparency, and installation safety
              work together. MSolutions structures each enquiry around clear load analysis,
              appropriate mounting and electrical architecture, and realistic generation
              expectations.
            </p>
            <p className="mt-4 rounded-2xl border border-dashed border-forest-900/20 bg-softgrey/50 p-4 text-xs leading-relaxed text-charcoal">
              <strong>Editable placeholder:</strong> Add verified founding year, corporate
              registration details ({SITE_CONFIG.contact.registrationNote}), official office
              location, and verified milestones once ready. No history or achievements have been
              fabricated.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-3xl bg-forest-900 p-7 text-warmwhite">
              <p className="font-mono text-xs uppercase tracking-wider text-limeaccent-400">
                Vision
              </p>
              <p className="mt-3 text-sm leading-relaxed text-forest-100/90">
                Make clean, dependable solar electricity practical and transparent for homes,
                commercial enterprises, and industrial operators.
              </p>
            </div>
            <div className="rounded-3xl border border-softgrey bg-white p-7">
              <p className="font-mono text-xs uppercase tracking-wider text-forest-700">
                Mission
              </p>
              <p className="mt-3 text-sm leading-relaxed text-mutedgreen">
                Deliver well-engineered solar solutions backed by honest specifications, safe
                workmanship practices, and responsive advisory support.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-softgrey/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-forest-900">Core Values</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {COMPANY_VALUES.map((val) => (
              <div key={val.title} className="rounded-3xl border border-softgrey bg-white p-6">
                <CheckCircle2 className="h-6 w-6 text-forest-700" />
                <h3 className="mt-4 font-display text-lg font-bold text-forest-900">{val.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mutedgreen">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-warmwhite py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold text-forest-900">
                Team Section (Placeholder)
              </h2>
              <p className="mt-2 text-sm text-mutedgreen">
                Replace these role slots with verified leadership profiles and photographs.
              </p>
            </div>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {ABOUT_TEAM_PLACEHOLDERS.map((member) => (
              <div
                key={member.role}
                className="rounded-3xl border border-dashed border-forest-900/20 bg-white p-7"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 font-display text-sm font-bold text-forest-900">
                  MS
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-forest-900">
                  {member.name}
                </h3>
                <p className="text-xs font-semibold text-forest-700">{member.role}</p>
                <p className="mt-3 text-sm text-mutedgreen">{member.bio}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-forest-900 p-8 text-warmwhite">
            <div>
              <h3 className="font-display text-2xl font-bold">
                Have a Solar Requirement to Discuss?
              </h3>
              <p className="mt-1 text-sm text-forest-100/80">
                Explore our product catalogue or request a customized quotation.
              </p>
            </div>
            <Link
              to="/contact?type=quotation"
              className="inline-flex items-center gap-2 rounded-xl bg-limeaccent-400 px-6 py-3 text-sm font-semibold text-forest-950 hover:bg-limeaccent-300"
            >
              Contact MSolutions
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
