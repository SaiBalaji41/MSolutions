# MSolutions — Security Implementation

- **HTTP Security Headers (`vercel.json`):** `Content-Security-Policy` (self + Google Fonts + optional GA4, `frame-ancestors 'none'`), `Strict-Transport-Security` (`max-age=31536000; includeSubDomains; preload`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, plus `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store` on `/admin/*` and `/api/admin/*`.
- **Auth & Sessions (`api/_lib/auth.ts`):** Pure-Node `crypto.scrypt` with per-user random salt + `timingSafeEqual`; HMAC-SHA256 `HttpOnly`, `SameSite=Lax`, production `Secure` cookies; 8-hour TTL.
- **RBAC (`api/_lib/rbac.ts`):** Centralized permission enforcement (`SUPER_ADMIN`, `CONTENT_MANAGER`, `SALES_MANAGER`).
- **API Hardening (`api/_lib/security.ts`):** `isAllowedOrigin()` CSRF check, `safeParseJsonBody()` (32 KB cap), `stripControlChars()` CRLF protection, `isSafeHttpUrl()` protocol guard, `safeCsvCell()` formula-injection neutralization, and `validateUploadMetadata()` (allowlist + 10 MB cap).
- **Spam Protection:** Honeypot field + IP rate limiting + explicit consent requirement.
- **Honest Limits:** No security measure guarantees immunity; live Redis/KV rate limiting, `react-router-dom@7` upgrade, magic-byte file scanning, and external pentesting remain pending before full production release.
