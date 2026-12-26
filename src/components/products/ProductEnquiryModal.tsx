import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, Send, X } from 'lucide-react';
import type { CatalogProduct } from '../../data/productCatalog';
import { SITE_CONFIG } from '../../data/siteConfig';
import { validateEnquiryForm, type EnquiryErrors } from '../../lib/validation';
import { Checkbox, FormError, FormLabel, Input, Textarea } from '../ui/FormControls';

interface ProductEnquiryModalProps {
  product: CatalogProduct | null;
  onClose: () => void;
}

export function ProductEnquiryModal({ product, onClose }: ProductEnquiryModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-enq-title"
          className="fixed inset-0 z-modal flex items-center justify-center bg-forest-950/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.96, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 12, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-lg sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="type-eyebrow text-secondary">Product Enquiry</p>
                <h2 id="product-enq-title" className="type-h3 mt-1 text-primary">
                  {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product enquiry dialog"
                className="rounded-md border border-border p-2 text-primary hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ProductEnquiryFormInner key={product.id} product={product} onDone={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ProductEnquiryFormInner({
  product,
  onDone,
}: {
  product: CatalogProduct;
  onDone: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [quantity, setQuantity] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'unconfigured' | 'error'>('idle');
  const [serverNote, setServerNote] = useState('');
  const [reference, setReference] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;

    const validationErrors = validateEnquiryForm({
      name,
      phone,
      email,
      company,
      city,
      enquiryType: 'product',
      segment: 'residential',
      productName: product.name,
      message: `${quantity ? `Requirement: ${quantity}. ` : ''}${message}`,
      consent,
      website,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setStatus('submitting');
    setServerNote('');

    try {
      const response = await fetch(SITE_CONFIG.enquiryEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          company,
          city,
          enquiryType: 'product',
          productName: product.name,
          modelNumber: product.modelNumber || 'Pending',
          quantity,
          message,
          website,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setStatus('unconfigured');
        setServerNote(
          'Frontend prototype only: no live backend is active at /api/enquiry, so this product enquiry was NOT delivered.'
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
        setReference(data.reference || 'MS-PROD');
        setStatus('success');
        return;
      }

      setStatus(data.code === 'BACKEND_NOT_CONFIGURED' || response.status === 503 ? 'unconfigured' : 'error');
      setServerNote(data.error || 'Enquiry could not be delivered.');
    } catch {
      setStatus('unconfigured');
      setServerNote(
        'Frontend prototype only: could not reach /api/enquiry, so your details were preserved and NOT delivered.'
      );
    }
  };

  if (status === 'success') {
    return (
      <div className="py-8 text-center" role="status">
        <CheckCircle2 className="mx-auto h-12 w-12 text-secondary" aria-hidden="true" />
        <h3 className="type-h3 mt-4 text-primary">Product Enquiry Received</h3>
        <p className="type-body-sm mt-2 text-muted-foreground">
          Reference: <code className="font-mono font-semibold text-primary">{reference}</code>
        </p>
        <button
          type="button"
          onClick={onDone}
          className="mt-6 rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-accent"
        >
          Close
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
      <div className="flex items-start gap-2 rounded-md border border-forest-100 bg-forest-50 p-3 text-xs text-primary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
        <p>
          <strong>Frontend prototype:</strong> Pre-fills the selected product and validates locally.
          Live delivery requires server env configuration.
        </p>
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="pm-website">Website</label>
        <input id="pm-website" tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className="grid gap-3 rounded-md bg-muted p-3 text-xs sm:grid-cols-2">
        <div>
          <span className="text-muted-foreground">Selected Product</span>
          <p className="font-semibold text-primary">{product.name}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Model Reference</span>
          <p className="font-mono text-foreground">{product.modelNumber || 'Pending vendor SKU'}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FormLabel htmlFor="pm-name" required>Name</FormLabel>
          <Input id="pm-name" value={name} onChange={(e) => setName(e.target.value)} invalid={Boolean(errors.name)} />
          {errors.name && <FormError>{errors.name}</FormError>}
        </div>
        <div>
          <FormLabel htmlFor="pm-phone" required>Phone Number</FormLabel>
          <Input id="pm-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} invalid={Boolean(errors.phone)} />
          {errors.phone && <FormError>{errors.phone}</FormError>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FormLabel htmlFor="pm-email">Email</FormLabel>
          <Input id="pm-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={Boolean(errors.email)} />
          {errors.email && <FormError>{errors.email}</FormError>}
        </div>
        <div>
          <FormLabel htmlFor="pm-company">Company (Optional)</FormLabel>
          <Input id="pm-company" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FormLabel htmlFor="pm-qty">Quantity / Requirement</FormLabel>
          <Input id="pm-qty" placeholder="e.g., 10 units / 5 kW" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </div>
        <div>
          <FormLabel htmlFor="pm-city" required>Location</FormLabel>
          <Input id="pm-city" value={city} onChange={(e) => setCity(e.target.value)} invalid={Boolean(errors.city)} />
          {errors.city && <FormError>{errors.city}</FormError>}
        </div>
      </div>

      <div>
        <FormLabel htmlFor="pm-msg">Message</FormLabel>
        <Textarea id="pm-msg" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Questions on availability, sizing, or datasheet..." />
      </div>

      <div>
        <Checkbox
          label="I consent to MSolutions contacting me regarding this product enquiry."
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        {errors.consent && <FormError>{errors.consent}</FormError>}
      </div>

      {(status === 'unconfigured' || status === 'error') && (
        <div role="alert" className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>{serverNote}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-accent hover:bg-forest-800 disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {status === 'submitting' ? 'Sending...' : 'Submit Product Enquiry'}
      </button>
    </form>
  );
}
