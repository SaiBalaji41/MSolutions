import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Send,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { Container, Section } from '../components/ui/LayoutPrimitives';
import {
  Checkbox,
  FormError,
  FormLabel,
  Input,
  Select,
  Textarea,
} from '../components/ui/FormControls';
import { SITE_CONFIG } from '../data/siteConfig';
import { siteConfig } from '../config/site';
import { trackEvent } from '../lib/analytics';

const STEPS = [
  'Customer Details',
  'Project Details',
  'Energy Requirements',
  'Final Review',
] as const;

export function RequestQuotePage() {
  const [params] = useSearchParams();
  const [step, setStep] = useState(0);

  // Preserved form state across all 4 steps
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');

  const [state, setState] = useState(params.get('state') || 'Andhra Pradesh');
  const [city, setCity] = useState(params.get('city') || '');
  const [propertyType, setPropertyType] = useState(params.get('propertyType') || 'residential');
  const [locationType, setLocationType] = useState('rooftop-rcc');
  const [rooftopAvailability, setRooftopAvailability] = useState('owned-unshaded');

  const [monthlyBill, setMonthlyBill] = useState(params.get('bill') || '');
  const [monthlyKwh, setMonthlyKwh] = useState(params.get('kwh') || '');
  const [preferredCapacity, setPreferredCapacity] = useState(params.get('kw') || '');
  const [installationType, setInstallationType] = useState(params.get('installationType') || 'not-sure');
  const [additionalNotes, setAdditionalNotes] = useState('');

  // Optional product prefill preserved from Phase 5 product pages
  const productId = params.get('productId') || '';
  const productName = params.get('product') || '';
  const modelNumber = params.get('model') || '';
  const quantity = params.get('qty') || '';

  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'unconfigured' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const [reference, setReference] = useState('');

  const validateCurrentStep = (targetStep: number): boolean => {
    const next: Record<string, string> = {};
    if (targetStep === 0) {
      if (name.trim().length < 2) next.name = 'Enter your full name.';
      if (!/^[0-9+\s\-()]{8,18}$/.test(phone.trim())) next.phone = 'Enter a valid phone number.';
      if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        next.email = 'Enter a valid email address.';
      }
    }
    if (targetStep === 1) {
      if (city.trim().length < 2) next.city = 'Enter your city or district.';
    }
    if (targetStep === 3) {
      if (!consent) next.consent = 'Please confirm consent so MSolutions may respond.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateCurrentStep(step)) return;
    if (step === 0) trackEvent('quote_request_started', { source: params.get('source') || 'direct' });
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = async () => {
    if (status === 'submitting') return;
    if (!validateCurrentStep(3)) return;

    setStatus('submitting');
    setServerMessage('');

    try {
      const response = await fetch(SITE_CONFIG.enquiryEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          company,
          state,
          city,
          enquiryType: productId || productName ? 'product' : 'quotation',
          sourcePage: `/request-quote${params.get('source') ? `?source=${params.get('source')}` : ''}`,
          productId,
          productName,
          modelNumber,
          quantity,
          projectDetails: {
            propertyType,
            locationType,
            rooftopAvailability,
            monthlyBillInr: Number(monthlyBill) || undefined,
            monthlyConsumptionKwh: Number(monthlyKwh) || undefined,
            preferredCapacityKw: preferredCapacity || undefined,
            installationType,
          },
          message: additionalNotes,
          consent,
          website,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setStatus('unconfigured');
        setServerMessage(
          'Frontend prototype only: no live backend endpoint is running at /api/enquiry, so this quotation request was NOT delivered. Your entries remain preserved below.'
        );
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        reference?: string;
        code?: string;
        error?: string;
      };

      if (response.ok && data.ok) {
        trackEvent('quote_request_submitted', { propertyType, installationType });
        setReference(data.reference || 'MS-QUOTE');
        setStatus('success');
        return;
      }

      setStatus(data.code === 'BACKEND_NOT_CONFIGURED' || response.status === 503 ? 'unconfigured' : 'error');
      setServerMessage(data.error || 'Unable to submit request. Your details are preserved.');
    } catch {
      setStatus('unconfigured');
      setServerMessage(
        'Frontend prototype only: could not reach /api/enquiry. Your request was NOT delivered.'
      );
    }
  };

  return (
    <>
      <SeoHead
        title="Request a Solar Quotation | Multi-Step Assessment — MSolutions"
        description="Submit your residential, commercial, or industrial solar requirements through the MSolutions 4-step quotation request workflow."
        path="/request-quote"
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Request a Quote',
              item: `${siteConfig.siteUrl}/request-quote`,
            },
          ],
        }}
      />

      <PageHero
        eyebrow="Smart Quotation Request"
        title="Request a Custom Solar Assessment"
        description="Complete four quick steps so our team receives structured project requirements. No instant automated price is fabricated."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Request a Quote' }]}
      />

      <Section tone="background" spacing="md">
        <Container size="content">
          {status === 'success' ? (
            <div role="status" className="rounded-2xl border border-forest-100 bg-forest-50 p-10 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-secondary" aria-hidden="true" />
              <h2 className="type-h2 mt-4 text-primary">Quotation Request Received</h2>
              <p className="type-body mt-2 text-muted-foreground">
                Reference ID:{' '}
                <code className="rounded bg-white px-2.5 py-1 font-mono font-semibold text-primary">
                  {reference}
                </code>
              </p>
              <p className="type-body-sm mx-auto mt-3 max-w-md text-muted-foreground">
                A qualified advisor will review your submitted requirements and respond with next
                steps for site evaluation.
              </p>
              <Link
                to="/"
                className="mt-7 inline-flex items-center rounded-md bg-primary px-6 py-3 text-sm font-semibold text-accent"
              >
                Return Home
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              {/* Accessible Progress Indicator */}
              <ol className="mb-8 grid grid-cols-4 gap-1.5 sm:gap-2" aria-label="Quotation request steps">
                {STEPS.map((label, idx) => {
                  const active = idx === step;
                  const done = idx < step;
                  return (
                    <li
                      key={label}
                      aria-current={active ? 'step' : undefined}
                      className="min-w-0 text-center"
                    >
                      <div
                        className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-bold ${
                          active
                            ? 'bg-primary text-accent'
                            : done
                            ? 'bg-secondary text-white'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <p
                        className={`mt-1.5 break-words text-[10px] font-medium leading-tight sm:text-[11px] ${
                          active ? 'text-primary' : 'text-muted-foreground'
                        }`}
                      >
                        {label}
                      </p>
                    </li>
                  );
                })}
              </ol>

              {(productName || params.get('source') === 'solar-calculator') && (
                <div className="mb-6 flex items-start gap-2 rounded-md border border-forest-100 bg-forest-50 p-3 text-xs text-primary">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                  <span>
                    {productName
                      ? `Prefilled from product: ${productName}${modelNumber ? ` (${modelNumber})` : ''}.`
                      : 'Prefilled from your Solar Calculator session.'}
                  </span>
                </div>
              )}

              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="rq-website">Website</label>
                <input id="rq-website" tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>

              {step === 0 && (
                <div className="space-y-4">
                  <h2 className="type-h3 text-primary">Step 1 — Customer Details</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <FormLabel htmlFor="rq-name" required>Full Name</FormLabel>
                      <Input id="rq-name" value={name} onChange={(e) => setName(e.target.value)} invalid={Boolean(errors.name)} />
                      {errors.name && <FormError>{errors.name}</FormError>}
                    </div>
                    <div>
                      <FormLabel htmlFor="rq-phone" required>Phone Number</FormLabel>
                      <Input id="rq-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} invalid={Boolean(errors.phone)} />
                      {errors.phone && <FormError>{errors.phone}</FormError>}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <FormLabel htmlFor="rq-email">Email</FormLabel>
                      <Input id="rq-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={Boolean(errors.email)} />
                      {errors.email && <FormError>{errors.email}</FormError>}
                    </div>
                    <div>
                      <FormLabel htmlFor="rq-company">Company Name (Optional)</FormLabel>
                      <Input id="rq-company" value={company} onChange={(e) => setCompany(e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="type-h3 text-primary">Step 2 — Project Details</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <FormLabel htmlFor="rq-state">State</FormLabel>
                      <Input id="rq-state" value={state} onChange={(e) => setState(e.target.value)} />
                    </div>
                    <div>
                      <FormLabel htmlFor="rq-city" required>City / District</FormLabel>
                      <Input id="rq-city" value={city} onChange={(e) => setCity(e.target.value)} invalid={Boolean(errors.city)} />
                      {errors.city && <FormError>{errors.city}</FormError>}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <FormLabel htmlFor="rq-prop">Property Type</FormLabel>
                      <Select id="rq-prop" value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
                        <option value="residential">Residential</option>
                        <option value="commercial">Commercial</option>
                        <option value="industrial">Industrial</option>
                      </Select>
                    </div>
                    <div>
                      <FormLabel htmlFor="rq-loc">Location Type</FormLabel>
                      <Select id="rq-loc" value={locationType} onChange={(e) => setLocationType(e.target.value)}>
                        <option value="rooftop-rcc">RCC Rooftop</option>
                        <option value="metal-shed">Metal Shed</option>
                        <option value="ground-mount">Open Ground</option>
                        <option value="other">Other</option>
                      </Select>
                    </div>
                    <div>
                      <FormLabel htmlFor="rq-avail">Rooftop Availability</FormLabel>
                      <Select id="rq-avail" value={rooftopAvailability} onChange={(e) => setRooftopAvailability(e.target.value)}>
                        <option value="owned-unshaded">Owned &amp; Open</option>
                        <option value="partial-shade">Partially Shaded</option>
                        <option value="unsure">Needs Assessment</option>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="type-h3 text-primary">Step 3 — Energy Requirements</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <FormLabel htmlFor="rq-bill">Monthly Electricity Bill (INR)</FormLabel>
                      <Input id="rq-bill" type="number" value={monthlyBill} onChange={(e) => setMonthlyBill(e.target.value)} placeholder="Optional" />
                    </div>
                    <div>
                      <FormLabel htmlFor="rq-kwh">Monthly Consumption (kWh)</FormLabel>
                      <Input id="rq-kwh" type="number" value={monthlyKwh} onChange={(e) => setMonthlyKwh(e.target.value)} placeholder="If known" />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <FormLabel htmlFor="rq-kw">Preferred Capacity kW (Optional)</FormLabel>
                      <Input id="rq-kw" value={preferredCapacity} onChange={(e) => setPreferredCapacity(e.target.value)} placeholder="e.g., 5 kW" />
                    </div>
                    <div>
                      <FormLabel htmlFor="rq-type">Solar Installation Type</FormLabel>
                      <Select id="rq-type" value={installationType} onChange={(e) => setInstallationType(e.target.value)}>
                        <option value="not-sure">Not sure</option>
                        <option value="on-grid">On-grid</option>
                        <option value="off-grid">Off-grid</option>
                        <option value="hybrid">Hybrid</option>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <FormLabel htmlFor="rq-notes">Additional Requirements</FormLabel>
                    <Textarea id="rq-notes" rows={3} value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)} placeholder="Backup priorities, timeline, or preferred equipment..." />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <h2 className="type-h3 text-primary">Step 4 — Review &amp; Submit</h2>
                  <div className="divide-y divide-border rounded-xl border border-border bg-background text-sm">
                    <div className="flex items-start justify-between gap-4 p-4">
                      <div>
                        <p className="text-xs font-semibold uppercase text-secondary">Customer</p>
                        <p className="mt-1 font-medium text-primary">{name}</p>
                        <p className="text-xs text-muted-foreground">{phone} {email ? `• ${email}` : ''}</p>
                      </div>
                      <button type="button" onClick={() => setStep(0)} className="text-xs font-semibold text-secondary underline">
                        Edit
                      </button>
                    </div>
                    <div className="flex items-start justify-between gap-4 p-4">
                      <div>
                        <p className="text-xs font-semibold uppercase text-secondary">Project</p>
                        <p className="mt-1 font-medium text-primary capitalize">{propertyType} • {locationType}</p>
                        <p className="text-xs text-muted-foreground">{city}, {state}</p>
                      </div>
                      <button type="button" onClick={() => setStep(1)} className="text-xs font-semibold text-secondary underline">
                        Edit
                      </button>
                    </div>
                    <div className="flex items-start justify-between gap-4 p-4">
                      <div>
                        <p className="text-xs font-semibold uppercase text-secondary">Energy</p>
                        <p className="mt-1 font-medium text-primary capitalize">
                          {installationType} {preferredCapacity ? `• ~${preferredCapacity} kW` : ''}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Bill: {monthlyBill ? `₹${monthlyBill}/mo` : 'Not provided'} • kWh: {monthlyKwh || 'Not provided'}
                        </p>
                      </div>
                      <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-secondary underline">
                        Edit
                      </button>
                    </div>
                  </div>

                  <div>
                    <Checkbox
                      label="I consent to MSolutions using this information to prepare a quotation follow-up."
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    {errors.consent && <FormError>{errors.consent}</FormError>}
                  </div>

                  {(status === 'unconfigured' || status === 'error') && (
                    <div role="alert" className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                      <p>{serverMessage}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Controls */}
              <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0 || status === 'submitting'}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border px-4 py-2.5 text-sm font-semibold text-primary disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </button>

                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-accent hover:bg-forest-800"
                  >
                    Next Step
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={status === 'submitting'}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-accent hover:bg-forest-800 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {status === 'submitting' ? 'Submitting...' : 'Submit Quotation Request'}
                  </button>
                )}
              </div>
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
