import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import { siteConfig } from '../config/site';

export function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy (Draft) | MSolutions Solar Energy"
        description="Draft privacy policy template for MSolutions pending client legal review and final publication."
        path="/privacy-policy"
        noIndex={true}
      />

      <PageHero
        eyebrow="Legal Document • Draft"
        title="Privacy Policy"
        description="Editable draft template prepared for review by MSolutions and qualified legal counsel prior to public launch."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Privacy Policy' }]}
      />

      <Section tone="background" spacing="md">
        <Container size="content">
          <div className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
            <strong>Draft Notice:</strong> This content is a placeholder structure only and does
            not constitute legal advice or a claim of regulatory compliance. Replace with counsel-approved
            policy language before accepting live user submissions.
          </div>

          <div className="space-y-8 text-sm leading-relaxed text-muted-foreground">
            <section>
              <h2 className="type-h3 text-primary">1. Information We Collect</h2>
              <p className="mt-2">
                [Placeholder] Describe what contact and enquiry details are voluntarily submitted
                through forms (such as name, email, phone number, city, and project notes) once live
                backend collection is enabled.
              </p>
            </section>
            <section>
              <h2 className="type-h3 text-primary">2. How Information Is Used</h2>
              <p className="mt-2">
                [Placeholder] Specify how MSolutions uses submitted information to respond to
                quotations, product enquiries, and customer support requests.
              </p>
            </section>
            <section>
              <h2 className="type-h3 text-primary">3. Data Sharing &amp; Storage</h2>
              <p className="mt-2">
                [Placeholder] Document hosting providers, email/CRM processors, retention periods,
                and security practices approved by the client.
              </p>
            </section>
            <section>
              <h2 className="type-h3 text-primary">4. Cookies &amp; Analytics</h2>
              <p className="mt-2">
                [Placeholder] Update if analytics or third-party scripts (such as Google Analytics
                or embedded maps) are activated in production.
              </p>
            </section>
            <section>
              <h2 className="type-h3 text-primary">5. Privacy Contact</h2>
              <p className="mt-2">
                {siteConfig.legalName} — {siteConfig.contact.address} • Official privacy contact
                email placeholder pending confirmation.
              </p>
            </section>
          </div>
        </Container>
      </Section>
    </>
  );
}
