export interface EnquiryFormValues {
  name: string;
  phone: string;
  email: string;
  company?: string;
  city: string;
  enquiryType: 'quotation' | 'product' | 'general';
  segment: 'residential' | 'commercial' | 'industrial' | 'utility';
  productName?: string;
  monthlyBill?: string;
  message: string;
  consent?: boolean;
  website?: string; // honeypot
}

export type EnquiryErrors = Partial<Record<keyof EnquiryFormValues, string>>;

export function validateEnquiryForm(values: EnquiryFormValues): EnquiryErrors {
  const errors: EnquiryErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  if (!/^[0-9+\s\-()]{8,18}$/.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone or WhatsApp number.';
  }

  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (values.city.trim().length < 2) {
    errors.city = 'Please enter your city, district, or PIN code.';
  }

  if (values.consent === false) {
    errors.consent = 'Please confirm permission for MSolutions to respond to your enquiry.';
  }

  if (values.message.trim().length > 1500) {
    errors.message = 'Message must be 1,500 characters or fewer.';
  }

  return errors;
}
