import { siteConfig } from '../config/site';

/**
 * Validates that a configured WhatsApp number is a real digits-only value (not placeholder zeros).
 */
export function getVerifiedWhatsAppNumber(): string | null {
  const digits = siteConfig.contact.whatsapp.replace(/\D/g, '');
  if (!digits || digits.length < 10 || /^91?0+$/.test(digits)) {
    return null;
  }
  return digits;
}

export function buildWhatsAppUrl(message: string): string | null {
  const verified = getVerifiedWhatsAppNumber();
  if (!verified) return null;
  return `https://wa.me/${verified}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage(productName: string, modelNumber?: string): string {
  return `Hello MSolutions, I would like to enquire about ${productName}${
    modelNumber ? ` (Model: ${modelNumber})` : ''
  }.`;
}
