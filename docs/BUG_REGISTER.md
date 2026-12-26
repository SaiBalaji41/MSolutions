# MSolutions — Bug Register

| ID | Area | Description | Severity | Fix / Current Status | Retest Result |
| :--- | :--- | :--- | :---: | :--- | :--- |
| BUG-01 | `SolarScene3D.tsx` | 3D array tilted away (`rotation.x = -0.38`), appearing edge-on in screenshots | **P1** | Flipped to `0.44` & camera `(3.8, 5.1, 6.9)` | **Fixed & Visually Verified** (Chrome + Edge) |
| BUG-02 | `HomePage.tsx` | GSAP hero `opacity: 0` stagger dimmed headline/CTAs on initial paint | **P1** | Animate subtle `y: 16 -> 0` from full opacity | **Fixed & Visually Verified** (Chrome + Edge) |
| BUG-03 | `CatalogExplorer.tsx` | Horizontal pill bar scrolled & caused mobile crowding | **P2** | Changed to `flex-wrap` + `min-w-0 max-w-full` | **Fixed & Build Verified** |
| BUG-04 | `RequestQuotePage.tsx` | 4-step labels tight at `360px` | **P2** | Added `min-w-0 break-words leading-tight text-[10px]` | **Fixed & Build Verified** |
| BUG-05 | `api/admin/login.ts`, `media.ts` | Uncaught `JSON.parse()` & missing CSRF `Origin` checks | **P1** | Added `safeParseJsonBody()` (32 KB) + `isAllowedOrigin()` | **Fixed & Verified (`apiIntegration.test.ts`)** |
| BUG-06 | `vercel.json` | Missing CSP, HSTS, `X-Robots-Tag`, `Cache-Control: no-store` | **P1** | Added full security header suite | **Fixed & Verified** |
| BUG-07 | `CalculatorPage.tsx`, `NotFoundPage.tsx` | Duplicate indexable calculator & 404 missing `noindex` | **P1** | Added `noIndex={true}` + canonical `/solar-calculator`, cleaned `sitemap.xml` | **Fixed & Verified (`seo.test.ts`)** |
| BUG-08 | `dependencies` (`react-router-dom`) | `npm audit`: 2 advisories (1 mod, 1 high) on `6.30.6` (`SEC-01`) | **P1 (Open)** | Upgrade to `react-router-dom@7.18.8` (breaking major change — schedule carefully) | **Open Release Blocker** |
| BUG-09 | `api/enquiry.ts`, `login.ts` | In-memory rate limit `Map` not shared across serverless instances | **P2 (Open)** | Replace with Redis/KV before multi-instance prod traffic | **Open Pre-Launch Item** |
| BUG-10 | `public/images/*` | JPG assets `~940 KB–1.05 MB` each | **P3** | Converted to WebP (`max 1280px`, `q=82`) saving `2,393,240 B` (`-80.4%`); `.jpg` kept solely for OG/Twitter tags | **Fixed & Verified (Phase 13)** |
| BUG-11 | `package.json`, `api/admin/*` | `@prisma/client` / `prisma` not installed; 4 admin CRUD endpoints & media presigner return `501` stubs; `api/enquiry.ts` does not persist to DB | **P1 (Open)** | Install Prisma deps, finish CRUD/DB insert/S3 presigner before live DB launch | **Open Release Blocker (Phase 14)** |
