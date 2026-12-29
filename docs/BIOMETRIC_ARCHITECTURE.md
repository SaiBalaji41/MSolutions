# Universal Biometric Integration Architecture

**Date:** 2026-12-29  
**Project:** MSolutions Repository (`biometric-layer/` + `/admin/biometric` UI + `prisma/schema.prisma`)

## 1. Existing Repository Audit
- **Frontend:** React `18.3.1`, Vite `6.4.6`, TypeScript `5.6.2` (`strict: true`), Tailwind CSS `3.4.17`.
- **Backend:** Vercel Serverless Functions (`api/*.ts` — currently **12 functions**, matching Vercel Hobby's 12-function cap, so the biometric REST API lives inside `biometric-layer/api/biometricRouter.ts` for deployment as a local device bridge / dedicated Node service rather than breaching the 12-function Hobby cap!).
- **Database:** `prisma/schema.prisma` (11 existing MSolutions solar models — extended cleanly with 4 biometric models without modifying existing models).
- **Auth & RBAC:** `api/_lib/auth.ts` (`scrypt` + HMAC-SHA256 `HttpOnly` cookies) and `api/_lib/rbac.ts` (3 roles).
- **Existing Biometric Foundation:** `biometric-layer/` already implements ZKTeco/eSSL ADMS HTTP Push (`cdata`, `getrequest`, `devicecmd`, `querydata`) + TCP Port 4370 binary packet codec/client + `VirtualBiometricDevice` simulator (8/8 tests passing).

## 2. Layered System Architecture

```mermaid
flowchart TB
  UI["/admin/biometric Dashboard (React)"] -->|"Authenticated HTTPS"| API["Biometric REST API Router (15 endpoints)"]
  API --> Sec["Security & Privacy Layer (AES-256-GCM, Consent, Replay, RBAC, Audit)"]
  API --> Engine["Bidirectional Communication Engine"]
  Engine --> Hub["Universal Modality Hub (9 Independent Adapters)"]
  Hub --> FP["Fingerprint / Face / Iris / Retina / Voice / Palm / Hand Geometry / Multimodal"]
  Hub --> FIDO["FIDO2 / CTAP2 / WebAuthn Hardware Key"]
  Engine --> Proto["Protocol Layer (opcodes, transports, parsers, validators, responses)"]
  Proto --> ADMS["ADMS HTTP Push"]
  Proto --> TCP["TCP 4370 Binary"]
  Proto --> CTAP["CTAP2 / CTAPHID Framing"]
  Proto --> APDU["ISO 7816-4 APDU Codec"]
  Engine --> DB["BiometricStore / PostgreSQL (Encrypted Templates Only)"]
```

## 3. Browser Hardware Access Constraint
Browsers cannot open arbitrary raw TCP `4370`, USB CCID, or proprietary vendor SDK handles directly.
- **Direct browser access:** Only **WebAuthn / FIDO2** (platform authenticators / security keys), optional WebHID/WebUSB/WebSerial where permitted with user gesture and HTTPS.
- **All physical biometric terminals (ZKTeco, eSSL, Suprema, Iris/Palm readers, USB CCID):** Communicate via the **authenticated local device bridge / Node service** (`biometric-layer/api/biometricRouter.ts` + `AdmsPushServer` + `ZkTcpClient`), never exposed raw to the public internet without TLS, device authentication, and RBAC.
