# MSolutions — Testing Strategy

1. **Pure Unit & Boundary Tests (Vitest):** Solar sizing math, recommendation rules, validation, INR formatting, catalog search/filter/sort/comparison, SEO helpers, URL/CSV/CRLF/upload security, scrypt & HMAC auth.
2. **Handler Integration Tests (Vitest):** Direct invocation of `api/*.ts` serverless handlers with mock `req`/`res` covering `405`, `403` CSRF, `400` validation/malformed JSON, `200` honeypot, `401` missing/tampered cookie, `403` RBAC, and honest `503 BACKEND_NOT_CONFIGURED`.
3. **Static Audit Tests (Vitest):** Local asset existence, `<img>` `alt` presence, CSS mobile/reduced-motion rules, `viewport` meta, `sitemap.xml` uniqueness & exclusions, `robots.txt` directives.
4. **Build & Lint Gates:** `eslint src api`, `tsc -b --noEmit`, `vite build`.
5. **Smoke & Visual QA:** HTTP `200` across 22 routes + Chrome/Edge headless screenshots (`docs/screenshots/`).
6. **Future Recommended Layer:** Add Playwright E2E + staging PostgreSQL integration suite once live infra is provisioned.
