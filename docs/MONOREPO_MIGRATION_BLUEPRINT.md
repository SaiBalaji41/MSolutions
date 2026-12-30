# Target Monorepo Migration Blueprint (Phase 2 Reference)

**Date:** 2026-12-30  
**Purpose:** Exact file-by-file mapping if you choose **Option B (`msolutions-platform/` monorepo)** in Phase 2 — zero guessing, zero lost code.

## 1. Existing Files → Target Monorepo Mapping

| Current Path | Target Workspace Path | Action |
| --- | --- | --- |
| `src/components/ui/*`, `src/components/brand/*`, `src/components/Tilt3DCard.tsx`, `tailwind.config.js` | `packages/ui/` | Extract shared brand & UI primitives (`@msolutions/ui`) |
| `prisma/schema.prisma`, `prisma/seed.ts` | `packages/database/` | Add `Customer`, `Employee`, `Service`, `DeviceSession`, `WebhookLog`; install `@prisma/client` + `prisma` |
| `src/types/*`, `biometric-layer/types.ts` | `packages/shared-types/` | Unify API & domain types (`@msolutions/shared-types`) |
| `src/lib/validation.ts`, `biometric-layer/protocol/validators/*` | `packages/validation/` | Shared request/form/opcode validators (`@msolutions/validation`) |
| `src/lib/solarCalc.ts`, typed `fetch` wrappers | `packages/api-client/` | Shared client SDK used by both websites |
| `src/pages/*` (excluding `admin/`), `src/components/*`, `public/*` | `apps/client-website/` | Public Website A (Vite/React **or** Next.js migration if requested) |
| `src/pages/admin/*`, `src/components/biometric/*` | `apps/admin-portal/` | Private Website B (separate domain/subdomain, `noindex`, RBAC) |
| `api/*` (+ NestJS/Express REST + WebSocket Gateway) | `apps/backend-api/` | Shared production backend serving both Website A & Website B |
| `biometric-layer/*` | `apps/biometric-device-bridge/` | Local privileged hardware bridge (bound to `127.0.0.1` + TLS/token) |
| `docs/*` | `docs/` | Shared architecture, roadmap, security, compliance, handover docs |
| `vercel.json`, `.github/workflows/ci.yml` (Phase 2) | `infrastructure/` | Deployment, CI/CD, Docker Compose (Postgres + Redis) |
| `src/lib/__tests__/*`, `biometric-layer/*.test.ts` | `tests/` + co-located | Unified unit, integration, contract, and Playwright E2E suites |

## 2. Missing Biometric Modality & Protocol Standards to Add in Phase 14
- **Dynamic Signature Adapter (`SignatureAdapter`):** Add as modality **#10** referencing **ISO/IEC 19794-7** (Signature/Sign Time Series Data) — stroke X/Y/pressure/timestamp metadata schema without claiming licensed matching engine accuracy.
- **Real-Time WebSocket Monitor Channel:** Attach authenticated `ws` / Socket.IO gateway inside `apps/backend-api/` broadcasting **redacted** TX/RX command lifecycle events to Website B (`/admin/biometric`).

## 3. Recommended Branching & CI Strategy (Phase 2)
- `main` — protected production branch (mirrors live Vercel/backend releases).
- `develop` — integration branch for sequential phase work.
- Feature branches per phase (e.g., `phase-02/foundation-ci`, `phase-08/database-backend`).
- `.github/workflows/ci.yml` — runs `npm ci`, `lint`, `tsc`, `vitest`, `build`, and `npm audit --omit=dev` (warning/gate) on every push & PR.
