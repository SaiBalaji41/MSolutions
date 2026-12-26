# MSolutions — Integration Test Results

- **API Handler Integration (`apiIntegration.test.ts` — 4/4 passed):**
  - `api/enquiry.ts`: `405` GET, `403` CSRF, `400` malformed JSON, `200` honeypot, `400` missing consent, `503 BACKEND_NOT_CONFIGURED`.
  - `api/admin/login.ts`: `405` GET, `403` CSRF, `503` unconfigured.
  - `api/admin/logout.ts`: `200` clears `HttpOnly` cookie (`Max-Age=0`).
  - `api/admin/session.ts`, `enquiries.ts`, `products.ts`, `media.ts`: `401` missing/tampered token, `200` valid `SUPER_ADMIN`, `403` `CONTENT_MANAGER` -> `enquiries:read`, `403` `SALES_MANAGER` -> `products:manage` & `media:manage`.
- **Database Persistence, Live Email & Cloud Storage Integration:** `BLOCKED` (no PostgreSQL `DATABASE_URL`, Resend API key, or S3/R2 bucket configured).
