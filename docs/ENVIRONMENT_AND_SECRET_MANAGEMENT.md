# MSolutions — Environment & Secret Management

See `.env.example` for the complete variable list:
- **Public (`VITE_` prefix — bundled into browser JS, never place secrets here):** `VITE_SITE_URL`, `VITE_ENQUIRY_ENDPOINT`, `VITE_GA_MEASUREMENT_ID`.
- **Server-only (never prefix with `VITE_`):** `DATABASE_URL`, `SESSION_SECRET` (24+ random bytes), `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD`, `ENQUIRY_TO_EMAIL`, `RESEND_FROM_EMAIL`, `RESEND_API_KEY`, `WEBHOOK_URL`, `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, `STORAGE_PUBLIC_BASE_URL`.

## Rules
- `.gitignore` explicitly blocks `.env` and `.env.*` while keeping `.env.example`.
- Rotate `SESSION_SECRET` immediately on suspected compromise to invalidate all cookies.
- Never commit real API keys, tokens, or database URLs.
