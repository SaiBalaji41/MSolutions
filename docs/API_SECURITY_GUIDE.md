# MSolutions — API Security Guide

- Every `/api/admin/*` route invokes `requireAdminSession(req, res, requiredPermission)` before accessing data.
- State-changing endpoints (`api/enquiry.ts`, `api/admin/login.ts`, `api/admin/media.ts`) enforce `isAllowedOrigin()` CSRF check and `safeParseJsonBody()` (32 KB payload cap).
- Public `/api/enquiry` enforces honeypot check, explicit `consent === true`, field length caps, rate limiting, and CRLF stripping on email subjects.
- Error responses redact stack traces, SQL errors, and environment secrets.
- `vercel.json` emits `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow` on `/admin/*` and `/api/admin/*`.
