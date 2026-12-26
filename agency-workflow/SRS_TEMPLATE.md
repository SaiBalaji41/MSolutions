# Software Requirements Specification (SRS) Template

**System:** `[PROJECT_NAME]`  
**Version:** `v1.0` | **Date:** `[YYYY-MM-DD]`

---

## 1. System Overview & Context
High-level system diagram:
```text
[Browser: Desktop / Mobile]
        │  HTTPS (CSP / HSTS / Cache-Control)
        ▼
[Edge CDN & Static Hosting]
   ├── Static Assets (HTML / JS / CSS / WebP / SVG)
   └── Serverless API Routes (/api/*)
          ├── [PostgreSQL DB via ORM] (optional)
          ├── [Email Provider API]
          ├── [Object Storage: S3 / R2] (optional)
          └── [Distributed Rate Limiter: Redis/KV] (recommended)
```

## 2. Technology Stack Specification
| Layer | Selection | Version Constraint | Notes |
| --- | --- | --- | --- |
| Runtime | Node.js | `[e.g., 20.x / 22.x LTS]` | Pin in `engines` / host settings |
| Frontend | `[React + Vite / Next.js]` | `[VERSION]` | Strict TypeScript enabled |
| Styling | `[Tailwind CSS]` | `[VERSION]` | Centralized semantic design tokens |
| Backend / API | `[Vercel Functions / Route Handlers]` | — | Clear frontend/backend separation |
| Database / ORM | `[PostgreSQL + Prisma]` | `[VERSION]` | **Install ORM deps in Phase 1/backend setup!** |
| Testing | `[Vitest / Playwright]` | `[VERSION]` | Unit, integration, static SEO/a11y checks |

## 3. Data Model Specification (Adapt Per Client)
| Entity | Key Fields | Constraints / Indexes |
| --- | --- | --- |
| `AdminUser` | `id`, `email`, `passwordHash`, `role`, `isActive`, `lastLoginAt` | Unique `email`; index `[role, isActive]` |
| `Category` | `id`, `name`, `slug`, `status`, `sortOrder` | Unique `slug`; index `[status, sortOrder]` |
| `Item/Product` | `id`, `name`, `slug`, `categoryId`, `specs (JSON)`, `images`, `status` | Unique `slug`; FK `Category` (`Restrict` delete); index `[categoryId, status]` |
| `Enquiry` | `id`, `referenceNumber`, `name`, `phone`, `email`, `type`, `status`, `consent` | Unique `referenceNumber`; index `[status, createdAt]` |
| `Content/Article` | `id`, `title`, `slug`, `content`, `status`, `publishedAt` | Unique `slug`; index `[status, publishedAt]` |
| `MediaAsset` | `id`, `fileName`, `fileUrl`, `fileType`, `fileSize`, `altText` | Server-side MIME/ext/size validation |
| `AuditLog` | `id`, `adminId`, `action`, `entityType`, `entityId`, `createdAt` | Index `[entityType, createdAt]` |

## 4. API Contract Summary
| Endpoint | Method | Auth | Request Rules | Status Codes |
| --- | :---: | :---: | --- | --- |
| `/api/enquiry` | `POST` | Public | Origin check, rate limit, honeypot, 32 KB cap, schema validation, `consent: true` | `200`, `400`, `403`, `429`, `502`, `503` |
| `/api/admin/login` | `POST` | Public | Origin check, rate limit, scrypt verify, sets `HttpOnly; SameSite=Lax; Secure` cookie | `200`, `400`, `401`, `403`, `429`, `503` |
| `/api/admin/logout` | `POST` | Session | Clears session cookie | `200` |
| `/api/admin/session` | `GET` | Session | Returns current verified user + permissions | `200`, `401`, `503` |
| `/api/admin/[resource]` | `GET/POST/PATCH/DELETE` | RBAC | Server-side permission enforcement (`no-store`) | `200`, `201`, `400`, `401`, `403`, `404`, `500` |

## 5. Security & Compliance Requirements
- **Authentication:** Per-user salted `scrypt`/`argon2` password hashing; constant-time comparison; no default credentials.
- **Sessions:** Signed/opaque server-verified `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies with expiration.
- **HTTP Headers:** `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` / `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`.
- **Uploads:** Allowlist extensions + MIME types + max size; sanitized server filenames; object storage (never ephemeral local disk).
- **Supply Chain:** Resolve high/critical `npm audit --omit=dev` advisories before launch.
- **Privacy:** Data minimization, explicit consent checkboxes, documented retention/deletion rules, legal counsel review (e.g., DPDP Act 2023 / GDPR as applicable).

## 6. Environment Configuration Contract
- Public browser variables explicitly prefixed (`VITE_` / `NEXT_PUBLIC_`).
- Server-only secrets never exposed to client bundles or source control.
- `.env.example` kept synchronized with every key read in code.

## 7. Operational & Verification Requirements
- Automated quality command passes: `lint`, `typecheck`, `test`, `build`.
- Backwards-compatible database migrations (`prisma migrate deploy`).
- Backup cadence, uptime alerting, and rollback procedure documented prior to go-live.
