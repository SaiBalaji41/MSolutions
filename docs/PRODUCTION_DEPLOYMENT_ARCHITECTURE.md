# Production Deployment Architecture — Phase 14

**Date:** 2026-12-26  
**Status:** `IMPLEMENTED BUT UNVERIFIED` (architecture matches existing `vercel.json` + Vite SPA + Vercel Serverless Functions; no cloud resources provisioned or purchased)

> Cost & Approval Guardrail: **No paid services were purchased and no cloud resources were created.** Every recommendation below has a free/starter tier compatible with early launch and can scale later upon client approval.

## 1. Platform Evaluation

| Platform | Compatibility with Current Stack | Verdict | Notes |
| --- | --- | --- | --- |
| **Vercel** | **Native fit** (`vercel.json` + Vite `dist/` + `api/*.ts` serverless functions already structured for Vercel) | **RECOMMENDED** | Zero rewrite needed; automatic preview URLs, HTTPS, CDN, immutable `/assets/*` caching, and `no-store` `/api/admin/*` headers. |
| **Netlify** | Requires converting `api/*.ts` handlers to Netlify Functions format and replacing `vercel.json` with `netlify.toml` | Alternative | Extra migration work with no clear advantage here. |
| **Cloudflare Pages + Workers** | Requires adapting `api/*.ts` Node `crypto`/`@prisma/client` APIs to Workers runtime / Hyperdrive | Alternative | Higher adaptation complexity because `auth.ts` uses `node:crypto` `scryptSync`. |
| **VPS / Docker** | Requires writing Dockerfile, reverse proxy, TLS renewal, CI/CD, and OS patching | Not recommended yet | Higher ops overhead for a corporate marketing + lead-gen site. |

*Note:* The prompt mentions Next.js as an example — this project uses **React 18 + Vite 6 + React Router DOM 6 + Vercel Serverless Functions (`api/*.ts`)**, so Vercel supports it directly without migrating frameworks.

## 2. Target Production Stack (Zero-Migration Path)

```mermaid
flowchart LR
  User["Customer / Admin Browser"] --> DNS["DNS Provider (Client Domain)"]
  DNS --> CDN["Vercel Edge CDN & HTTPS"]
  CDN --> SPA["Static Vite SPA (dist/ + WebP/SVG)"]
  CDN --> API["Vercel Serverless Functions (api/*.ts)"]
  API --> DB["Managed PostgreSQL (Neon / Supabase)"]
  API --> Email["Resend Email API"]
  API --> Hook["Optional CRM Webhook"]
  API --> R2["S3 / Cloudflare R2 Object Storage"]
  API --> Redis["Upstash Redis Rate Limiter (recommended)"]
```

| Layer | Recommended Service | Current Code Readiness |
| --- | --- | --- |
| **Frontend Hosting & CDN** | Vercel (auto-detects Vite: `npm run build` → `dist`) | Ready (`vercel.json` valid JSON) |
| **Backend Serverless API** | Vercel Serverless Functions (`api/enquiry.ts`, `api/admin/*.ts`) | Partial (`501` stubs remain; needs `@prisma/client`) |
| **Database** | Managed PostgreSQL (Neon or Supabase — pooled `DATABASE_URL`) | Schema ready (`prisma/schema.prisma`, 11 models) |
| **Object Storage (Dynamic Uploads)** | Cloudflare R2 or AWS S3 | Validation ready; SDK presigner pending in `api/admin/media.ts` |
| **Transactional Email** | Resend (`RESEND_API_KEY`, verified sender domain) | Ready in `api/enquiry.ts` |
| **Distributed Rate Limiting** | Upstash Redis (fixes `BUG-09` in-memory `Map`) | `NOT IMPLEMENTED` |
| **DNS & TLS** | Client registrar DNS → Vercel automatic Let's Encrypt HTTPS | Pending client domain approval |
| **Monitoring / Errors** | Vercel Deployment Logs + Sentry (optional) + UptimeRobot/Better Stack | `NOT IMPLEMENTED` |
| **Analytics** | GA4 (`VITE_GA_MEASUREMENT_ID`, consent-gated) | Ready, unset |
