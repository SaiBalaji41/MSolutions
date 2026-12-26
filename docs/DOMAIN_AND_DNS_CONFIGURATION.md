# Domain and DNS Configuration — Phase 14

**Date:** 2026-12-26  
**Status:** `BLOCKED` (awaiting client confirmation of official domain name and registrar access — **no live DNS records modified**)

> Safety Rule: `https://msolutions.energy` currently appearing in `.env.example`, `index.html`, `public/robots.txt`, and `public/sitemap.xml` is a **provisional placeholder**. Do **not** purchase a domain or change live DNS records without explicit client authorization.

## 1. Temporary Pre-Launch URL Strategy

Until the official domain is confirmed and connected:
- Deploy first to the hosting provider's temporary HTTPS preview URL (e.g., Vercel auto-generated `*.vercel.app` URL — **not yet deployed**, so no live URL exists yet).
- Add `X-Robots-Tag: noindex, nofollow` (or Vercel Deployment Protection) on temporary staging/preview URLs so search engines do not index duplicate staging copies.

## 2. Standard DNS Records for Vercel (Apply Only After Domain Approval)

| Type | Host / Name | Value (Confirm exact target in Vercel Dashboard) | TTL | Purpose |
| --- | --- | --- | --- | --- |
| `A` | `@` | Exact IP provided by Vercel Domains screen (commonly `76.76.21.21` or project-specific recommended IP) | Auto / 300 | Root domain routing |
| `CNAME` | `www` | Exact CNAME target provided by Vercel Domains screen (project-specific `*.vercel-dns-*.com`) | Auto / 300 | `www` subdomain routing |
| `TXT` | `_vercel` | Token provided by Vercel (only if domain verification required) | Auto / 300 | Ownership verification |
| `TXT` / `MX` | `@` or subdomain | Provided by **Resend** (SPF, DKIM, DMARC) | Auto / 300 | Verified sender authentication for `RESEND_FROM_EMAIL` |

*Do not copy generic IPs blindly — always copy the exact values shown in the Vercel project's **Settings → Domains** panel.*

## 3. Canonical URL, HTTPS & Redirect Checklist

1. Choose **one canonical host** (either `https://<domain>` non-www OR `https://www.<domain>`) and configure Vercel to **308/301 redirect** the alternate host.
2. Confirm automatic **Let's Encrypt TLS/SSL certificate** issuance and HTTPS redirection (`http://` → `https://`).
3. Verify `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` (`vercel.json`) once HTTPS is verified on **all** subdomains (enable `preload` only when ready for permanent HTTPS).
4. If the official domain differs from `msolutions.energy`, update all references consistently:
   - `VITE_SITE_URL` in hosting env vars and `.env.example`
   - `src/data/siteConfig.ts`
   - `index.html` (`canonical`, `og:url`, `og:image`, `twitter:image`, Organization JSON-LD)
   - `public/robots.txt` (`Sitemap:` URL)
   - `public/sitemap.xml` (all `<loc>` entries)
   - Rebuild and redeploy.
