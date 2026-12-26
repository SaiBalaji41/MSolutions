# MSolutions — Integration Configuration

## Environment Variables (`.env.example`)
| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `VITE_SITE_URL` | Public | Canonical domain URL (default `https://msolutions.energy`) |
| `VITE_ENQUIRY_ENDPOINT` | Public | Enquiry POST path (default `/api/enquiry`) |
| `ENQUIRY_TO_EMAIL` | Server-only | MSolutions inbox receiving lead notifications |
| `RESEND_FROM_EMAIL` | Server-only | Verified sender address in Resend |
| `RESEND_API_KEY` | Server-only | Resend API secret (never prefix with `VITE_`) |
| `WEBHOOK_URL` | Server-only | Optional CRM / automation webhook |
| `VITE_GA_MEASUREMENT_ID` | Public | Optional GA4 ID (analytics inactive when unset) |

## WhatsApp Business
Update `SITE_CONFIG.contact.whatsappNumber` in `src/data/siteConfig.ts` with a real digits-only official number (e.g., `91XXXXXXXXXX`). `getVerifiedWhatsAppNumber()` automatically suppresses placeholder zeros so `<WhatsAppFloatingButton />` never opens a fake chat.

## Downloadable Documents
Place verified PDFs in `public/docs/` and pass their URLs to `<DownloadableResources items={[...]} />` in `src/pages/ResourcesPage.tsx`.
