/**
 * Privacy-conscious analytics event foundation.
 * - Never sends PII (names, emails, phones, addresses).
 * - Only dispatches when VITE_GA_MEASUREMENT_ID is explicitly configured AND gtag exists.
 */
export type AnalyticsEventName =
  | 'product_viewed'
  | 'calculator_started'
  | 'calculator_completed'
  | 'quote_request_started'
  | 'quote_request_submitted'
  | 'contact_form_submitted'
  | 'brochure_downloaded'
  | 'whatsapp_clicked';

export function trackEvent(
  eventName: AnalyticsEventName,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
  if (!measurementId) return;

  const w = window as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') {
    w.gtag('event', eventName, params ?? {});
  }
}

export function isAnalyticsConfigured(): boolean {
  return Boolean(import.meta.env.VITE_GA_MEASUREMENT_ID);
}
