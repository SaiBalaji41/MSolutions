import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { siteConfig } from '../config/site';

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms & Conditions (Draft) | MSolutions Solar Energy"
        description="Draft terms and conditions template for MSolutions pending client legal review."
        path="/terms-and-conditions"
        noIndex={true}
      />

      <PageHero
        eyebrow="Legal Document • Draft"
        title="Terms & Conditions"
        description="Editable draft structure pending review and approval by MSolutions and legal counsel before commercial launch."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Terms & Conditions' }]}
      />

      <Section tone="background" spacing="md">
        <Container size="content">
          <div className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
            <strong>Draft Notice:</strong> This page is a placeholder legal template. Do not treat
            it as binding contractual terms until approved by qualified counsel.
          </div>

          <div className="space-y-8 text-sm leading-relaxed text-muted-foreground">
            <section>
              <h2 className="type-h3 text-primary">1. Website Information</h2>
              <p className="mt-2">
                [Placeholder] General product categories, solar guides, and calculator outputs on
                this website are informational. Formal offers, specifications, and warranties apply
                only through signed written quotations and manufacturer documents.
              </p>
            </section>
            <section>
              <h2 className="type-h3 text-primary">2. Calculator Estimates</h2>
              <p className="mt-2">
                [Placeholder] Clarify that sizing and savings calculators provide preliminary
                planning estimates only and do not guarantee electricity generation or bill savings.
              </p>
            </section>
            <section>
              <h2 className="type-h3 text-primary">3. Intellectual Property</h2>
              <p className="mt-2">
                [Placeholder] Define ownership of approved MSolutions branding, text, and original
                website assets once finalized.
              </p>
            </section>
            <section>
              <h2 className="type-h3 text-primary">4. Governing Law &amp; Jurisdiction</h2>
              <p className="mt-2">
                [Placeholder] Insert verified governing jurisdiction and dispute-resolution terms
                for {siteConfig.legalName}.
              </p>
            </section>
          </div>
        </Container>
      </Section>
    </>
  );
}
