import { useSearchParams } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { EnquiryForm } from '../components/EnquiryForm';
import { SITE_CONFIG } from '../data/siteConfig';
import type { EnquiryFormValues } from '../lib/validation';

export function ContactPage() {
  const [params] = useSearchParams();
  const typeParam = params.get('type');
  const segmentParam = params.get('segment');
  const productParam = params.get('product') || '';
  const billParam = params.get('bill') || '';
  const noteParam = params.get('note') || '';

  const defaultEnquiryType: EnquiryFormValues['enquiryType'] =
    typeParam === 'product' || typeParam === 'general' ? typeParam : 'quotation';
  const defaultSegment: EnquiryFormValues['segment'] =
    segmentParam === 'commercial' || segmentParam === 'industrial' || segmentParam === 'utility'
      ? segmentParam
      : 'residential';

  return (
    <>
      <SeoHead
        title="Contact & Solar Quotation | MSolutions Solar Energy"
        description="Request a residential, commercial, or industrial solar quotation or product enquiry from MSolutions."
        path="/contact"
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_CONFIG.domain}/` },
            { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE_CONFIG.domain}/contact` },
          ],
        }}
      />

      <PageHero
        eyebrow="Contact & Quotation"
        title="Let’s Plan Your Solar Energy System."
        description="Send a quotation request, product enquiry, or general question. Placeholder contact slots should be updated with verified business details before live launch."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
      />

      <section className="bg-warmwhite py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Details + Map Placeholder */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl bg-forest-900 p-7 text-warmwhite sm:p-8">
              <h2 className="font-display text-2xl font-bold">Direct Channels (Placeholders)</h2>
              <p className="mt-2 text-xs text-forest-100/75">
                Update these values inside <code>src/data/siteConfig.ts</code> once official details
                are confirmed.
              </p>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-limeaccent-400" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-forest-100/60">Phone</p>
                    <p className="font-medium">{SITE_CONFIG.contact.phoneDisplay}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-forest-100/60">
                      WhatsApp Enquiry
                    </p>
                    <p className="font-medium">[Official WhatsApp Placeholder]</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-forest-100/60">Email</p>
                    <p className="font-medium">[Official Email Placeholder]</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-limeaccent-400" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-forest-100/60">
                      Office Address
                    </p>
                    <p className="font-medium">{SITE_CONFIG.contact.addressLine}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-limeaccent-400" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-forest-100/60">Hours</p>
                    <p className="font-medium">{SITE_CONFIG.contact.hours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex min-h-[190px] flex-col items-center justify-center rounded-3xl border border-dashed border-forest-900/20 bg-softgrey/50 p-6 text-center">
              <MapPin className="h-7 w-7 text-forest-700" />
              <p className="mt-3 font-display text-base font-bold text-forest-900">
                Map Section (Pending Verified Address)
              </p>
              <p className="mt-1 max-w-xs text-xs text-mutedgreen">
                Embed Google Maps or OpenStreetMap iframe here once the official MSolutions office
                coordinates are confirmed.
              </p>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="rounded-3xl border border-softgrey bg-white p-7 shadow-soft-card sm:p-9 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-forest-900">
              Send an Enquiry or Request a Quote
            </h2>
            <p className="mt-2 text-sm text-mutedgreen">
              All fields are validated before submission for accessibility and security.
            </p>
            <div className="mt-6">
              <EnquiryForm
                key={`${defaultEnquiryType}-${defaultSegment}-${productParam}-${billParam}-${noteParam}`}
                defaultEnquiryType={defaultEnquiryType}
                defaultSegment={defaultSegment}
                defaultProductName={productParam}
                defaultBill={billParam}
                defaultNote={noteParam}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
