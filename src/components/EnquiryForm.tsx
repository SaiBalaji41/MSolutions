import { useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, Info, Send } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { validateEnquiryForm, type EnquiryErrors, type EnquiryFormValues } from '../lib/validation';
import {
  Checkbox,
  FormError,
  FormLabel,
  Input,
  Select,
  Textarea,
} from './ui/FormControls';

interface EnquiryFormProps {
  defaultEnquiryType?: EnquiryFormValues['enquiryType'];
  defaultSegment?: EnquiryFormValues['segment'];
  defaultProductName?: string;
  defaultBill?: string;
  defaultNote?: string;
}

export function EnquiryForm({
  defaultEnquiryType = 'quotation',
  defaultSegment = 'residential',
  defaultProductName = '',
  defaultBill = '',
  defaultNote = '',
}: EnquiryFormProps) {
  const [values, setValues] = useState<EnquiryFormValues>({
    name: '',
    phone: '',
    email: '',
    company: '',
    city: '',
    enquiryType: defaultEnquiryType,
    segment: defaultSegment,
    productName: defaultProductName,
    monthlyBill: defaultBill,
    message: defaultNote,
    consent: false,
    website: '',
  });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'unconfigured' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const [reference, setReference] = useState('');

  const setField = <K extends keyof EnquiryFormValues>(key: K, value: EnquiryFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateEnquiryForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus('idle');
      return;
    }

    setStatus('submitting');
    setServerMessage('');

    try {
      const response = await fetch(SITE_CONFIG.enquiryEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setStatus('unconfigured');
        setServerMessage(
          'Frontend prototype notice: no live backend endpoint is running at /api/enquiry, so this enquiry was NOT delivered. Configure server credentials on your hosting platform to enable live submissions.'
        );
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        code?: string;
        reference?: string;
        error?: string;
      };

      if (response.ok && data.ok) {
        setReference(data.reference || 'MS-RECEIVED');
        setStatus('success');
        return;
      }

      if (data.code === 'BACKEND_NOT_CONFIGURED' || response.status === 503) {
        setStatus('unconfigured');
        setServerMessage(
          data.error ||
            'Backend not configured — submission was NOT delivered. Add RESEND_API_KEY + ENQUIRY_TO_EMAIL or WEBHOOK_URL environment variables to activate live delivery.'
        );
        return;
      }

      setStatus('error');
      setServerMessage(data.error || 'Unable to send your enquiry. Please check your details.');
    } catch {
      setStatus('unconfigured');
      setServerMessage(
        'Frontend prototype notice: could not reach /api/enquiry, so your enquiry was NOT delivered.'
      );
    }
  };

  if (status === 'success') {
    return (
      <div role="status" className="rounded-xl border border-forest-100 bg-forest-50 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-accent">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="type-h3 mt-4 text-primary">Enquiry Submitted</h3>
        <p className="type-body-sm mt-2 text-muted-foreground">
          Thank you, <strong>{values.name}</strong>. Reference:{' '}
          <code className="rounded bg-white px-2 py-0.5 font-mono font-semibold text-primary">
            {reference}
          </code>
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-6 rounded-md border border-primary/20 px-5 py-2.5 text-sm font-semibold text-primary hover:bg-surface"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-md border border-forest-100 bg-forest-50 px-4 py-3 text-xs text-primary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
        <p>
          <strong>Frontend prototype mode:</strong> Form validates locally and posts to{' '}
          <code>/api/enquiry</code>. No messages are delivered until live backend credentials are
          configured.
        </p>
      </div>

      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => setField('website', e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FormLabel htmlFor="enq-name" required>Full Name</FormLabel>
          <Input
            id="enq-name"
            type="text"
            value={values.name}
            onChange={(e) => setField('name', e.target.value)}
            invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'enq-name-err' : undefined}
            placeholder="Your full name"
          />
          {errors.name && <FormError id="enq-name-err">{errors.name}</FormError>}
        </div>

        <div>
          <FormLabel htmlFor="enq-phone" required>Phone Number</FormLabel>
          <Input
            id="enq-phone"
            type="tel"
            value={values.phone}
            onChange={(e) => setField('phone', e.target.value)}
            invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'enq-phone-err' : undefined}
            placeholder="+91 ..."
          />
          {errors.phone && <FormError id="enq-phone-err">{errors.phone}</FormError>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FormLabel htmlFor="enq-email">Email Address</FormLabel>
          <Input
            id="enq-email"
            type="email"
            value={values.email}
            onChange={(e) => setField('email', e.target.value)}
            invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'enq-email-err' : undefined}
            placeholder="name@example.com"
          />
          {errors.email && <FormError id="enq-email-err">{errors.email}</FormError>}
        </div>

        <div>
          <FormLabel htmlFor="enq-company">Company (Optional)</FormLabel>
          <Input
            id="enq-company"
            type="text"
            value={values.company}
            onChange={(e) => setField('company', e.target.value)}
            placeholder="Organization name"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <FormLabel htmlFor="enq-city" required>Location / City</FormLabel>
          <Input
            id="enq-city"
            type="text"
            value={values.city}
            onChange={(e) => setField('city', e.target.value)}
            invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'enq-city-err' : undefined}
            placeholder="City, State"
          />
          {errors.city && <FormError id="enq-city-err">{errors.city}</FormError>}
        </div>

        <div>
          <FormLabel htmlFor="enq-type">Enquiry Type</FormLabel>
          <Select
            id="enq-type"
            value={values.enquiryType}
            onChange={(e) =>
              setField('enquiryType', e.target.value as EnquiryFormValues['enquiryType'])
            }
          >
            <option value="quotation">Quotation</option>
            <option value="product">Product Enquiry</option>
            <option value="general">General Question</option>
          </Select>
        </div>

        <div>
          <FormLabel htmlFor="enq-segment">Property Type</FormLabel>
          <Select
            id="enq-segment"
            value={values.segment}
            onChange={(e) => setField('segment', e.target.value as EnquiryFormValues['segment'])}
          >
            <option value="residential">Residential</option>
            <option value="commercial">Commercial</option>
            <option value="industrial">Industrial</option>
            <option value="utility">Utility / Ground</option>
          </Select>
        </div>
      </div>

      {values.productName && (
        <div>
          <FormLabel htmlFor="enq-product">Product Reference</FormLabel>
          <Input
            id="enq-product"
            type="text"
            value={values.productName}
            onChange={(e) => setField('productName', e.target.value)}
          />
        </div>
      )}

      <div>
        <FormLabel htmlFor="enq-message">Message</FormLabel>
        <Textarea
          id="enq-message"
          rows={4}
          value={values.message}
          onChange={(e) => setField('message', e.target.value)}
          placeholder="Roof type, preferred solar system type, monthly usage, or questions..."
        />
        {errors.message && <FormError>{errors.message}</FormError>}
      </div>

      <div>
        <Checkbox
          label="I consent to MSolutions using these details to respond to my enquiry."
          checked={Boolean(values.consent)}
          onChange={(e) => setField('consent', e.target.checked)}
        />
        {errors.consent && <FormError>{errors.consent}</FormError>}
      </div>

      {(status === 'unconfigured' || status === 'error') && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>{serverMessage}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-accent transition-colors hover:bg-forest-800 disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {status === 'submitting' ? 'Submitting...' : 'Submit Enquiry'}
      </button>
    </form>
  );
}
