# MSolutions — Backend Architecture

- **Runtime:** Vercel Serverless Functions (`api/*.ts`) alongside existing Vite + React 18 frontend (avoided destructive rewrite to Next.js).
- **ORM & Database Target:** Prisma ORM + PostgreSQL (`prisma/schema.prisma`).
- **Shared Server Libraries (`api/_lib/`):**
  - `auth.ts` — Pure-Node `crypto.scrypt` hashing (`timingSafeEqual`), HMAC-SHA256 stateless HTTP-only session cookies (8h TTL), `requireAdminSession(req, res, permission?)`.
  - `rbac.ts` — Centralized permission matrix (`SUPER_ADMIN`, `CONTENT_MANAGER`, `SALES_MANAGER`).
  - `security.ts` — Upload allowlist (JPG/PNG/WebP/PDF, 10 MB max, filename sanitization), CSV formula-injection neutralization (`safeCsvCell`).
- **Public vs Protected Separation:** Public bundles (`src/`) never import `api/_lib/` secrets or database credentials. `DATABASE_URL`, `SESSION_SECRET`, `RESEND_API_KEY`, and `STORAGE_*` exist strictly server-side.
