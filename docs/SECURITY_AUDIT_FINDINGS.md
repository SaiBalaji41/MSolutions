# MSolutions — Security Audit Findings

**Audit Date:** 2026-12-26  
**Methods Used:** `npm audit --omit=dev`, static dangerous-sink scan across `src/` & `api/`, header inspection (`vercel.json`), API auth/CSRF/validation review.

| ID | Severity | Finding | Status |
| :--- | :--- | :--- | :--- |
| SEC-01 | **HIGH** | `react-router` / `react-router-dom` `6.30.6` flagged by `npm audit --omit=dev` (2 vulnerabilities: 1 moderate, 1 high — GHSA-wrjc-x8rr-h8h6, GHSA-337j-9hxr-rhxg, GHSA-7m2v-44vx-v55w, GHSA-x8j4-g9rr-8j87). Note: SSR hydration CVE is mitigated since app is CSR Vite; open-redirect/ReDoS remain upgrade targets (`react-router-dom@7.18.8`, breaking major upgrade). | **OPEN — Release Blocker / Upgrade Scheduled** |
| SEC-02 | **HIGH** | Missing `Content-Security-Policy` and `Strict-Transport-Security` (HSTS) in `vercel.json`. | **FIXED** (`vercel.json` updated) |
| SEC-03 | **MEDIUM** | Missing CSRF `Origin` validation on mutating API routes (`api/enquiry.ts`, `api/admin/login.ts`, `api/admin/media.ts`). | **FIXED** (`isAllowedOrigin()` enforced) |
| SEC-04 | **MEDIUM** | Uncaught `JSON.parse()` & missing body size cap in `api/admin/login.ts` and `api/admin/media.ts`. | **FIXED** (`safeParseJsonBody()` + 32 KB limit) |
| SEC-05 | **MEDIUM** | Missing `X-Robots-Tag: noindex, nofollow` & `Cache-Control: no-store` HTTP headers on `/admin/*` & `/api/admin/*`. | **FIXED** (`vercel.json` updated) |
| SEC-06 | **MEDIUM** | Missing CRLF/email header sanitization helper and safe HTTP URL protocol guard. | **FIXED** (`stripControlChars()`, `isSafeHttpUrl()`) |
| SEC-07 | **MEDIUM** | In-memory IP rate limit `Map` in `api/enquiry.ts` and `api/admin/login.ts` does not share state across serverless instances. | **OPEN — Pre-Production Action** (switch to Redis/KV) |
| SEC-08 | **LOW** | File upload endpoint validates MIME/extension/size only; magic-byte signature verification & virus scanning pending S3/R2 integration. | **OPEN — Pending Storage Setup** |
| SEC-09 | **INFORMATIONAL** | Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval()`, `new Function()`, or `VITE_`-prefixed secrets found in `src/` or `api/`. | **VERIFIED** |
| SEC-10 | **INFORMATIONAL** | No automated penetration test, live PostgreSQL check, or legal DPDP counsel sign-off has been performed. | **PENDING** |
