import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { trackEvent } from '../lib/analytics';

/**
 * Floating WhatsApp action button.
 * Only renders an active wa.me link when a verified non-placeholder number is configured in siteConfig.ts.
 */
export function WhatsAppFloatingButton() {
  const url = buildWhatsAppUrl('Hello MSolutions, I would like to discuss a solar energy requirement.');
  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent('whatsapp_clicked', { source: 'floating_button' })}
      aria-label="Chat with MSolutions on WhatsApp"
      className="fixed bottom-5 right-5 z-overlay inline-flex h-13 w-13 items-center justify-center rounded-full bg-secondary p-3.5 text-white shadow-lg transition-transform hover:scale-105 hover:bg-primary"
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
    </a>
  );
}
