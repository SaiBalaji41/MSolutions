# MSolutions — Security Test Results

**Date:** 2026-12-26  
**Environment:** Windows PowerShell 5.1, Node `v24.18.0`

| Check | Command | Exit Code | Actual Result |
| :--- | :--- | :--- | :--- |
| Dependency Audit | `npm audit --omit=dev` | `1` (findings) | **2 vulnerabilities** (1 moderate, 1 high) in `react-router` / `react-router-dom@6.30.6`; fix requires breaking major upgrade `react-router-dom@7.18.8` |
| Dangerous-Sink & Secret Scan | PowerShell `Select-String` | `0` | 0 `dangerouslySetInnerHTML`/`innerHTML`/`eval`/`new Function`, 0 `VITE_` secrets |
| ESLint | `npm run lint` | `0` | 0 errors, 0 warnings across `src/` & `api/` |
| TypeScript | `npx tsc -b --noEmit` | `0` | Strict mode clean |
| Unit + Security Tests | `npm test` | `0` | **6 files, 40/40 tests passed** (`phase7.test.ts` 8 tests covering RBAC, scrypt, HMAC tamper/expiry, upload guard, CSV injection, CSRF Origin, safe JSON parse, URL check, CRLF strip) |
| Production Build | `npm run build` | `0` | Built in `6.92s`, 39 split chunks, **zero >500 kB warnings** |

## Not Executed (Blocked / Pending)
- Live HTTP header verification on deployed Vercel HTTPS endpoint.
- Live auth/rate-limit/DB pentest against staging PostgreSQL.
- File signature (magic-byte) scanning & S3/R2 integration test.
