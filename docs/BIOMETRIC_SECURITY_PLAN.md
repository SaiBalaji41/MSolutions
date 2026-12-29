# Biometric Security, Privacy & Compliance Plan

**Date:** 2026-12-29

## 1. Core Security Controls Implemented (`biometric-layer/security/biometricSecurity.ts`)
- **Encryption at Rest:** `AES-256-GCM` with unique random 12-byte IV per record, 16-byte authentication tag, and `keyVersion` for rotation (`BIOMETRIC_ENCRYPTION_KEY`, 32 bytes base64/hex — server-side only, never exposed to browsers).
- **Encryption in Transit:** Production ADMS/API traffic requires HTTPS/TLS; device bridge bound to `127.0.0.1` by default (never expose raw bridge publicly).
- **Replay Protection:** `NonceCache` with TTL window prevents replaying captured challenges or device requests.
- **Privacy-Preserving Logging:** Structured redactor strips `templateData`, `rawImage`, `password`, `pin`, `secret`, `token`, and `audioBuffer` before logging.
- **Consent & Erasure:** Explicit `ConsentRecord` required before enrollment; withdrawal triggers revocation & secure deletion audit record.
- **RBAC & Rate Limiting:** All `/api/biometric/*` routes enforce role permissions (`biometric:read`, `biometric:manage`, `biometric:audit`), correlation IDs, input validation, and request rate limits.
- **No Fake Auth:** Simulated/unavailable devices return explicit `HARDWARE_REQUIRED` / `UNSUPPORTED_PROTOCOL` / `SDK_REQUIRED` — never fake verification success.

## 2. Indian DPDP Act, 2023 Review Notes *(Pending Qualified Legal Counsel)*
- Biometric templates qualify as sensitive personal data requiring clear notice, free/informed/specific consent, purpose limitation, minimization (prefer on-device FIDO2/WebAuthn matching where possible), breach reporting readiness, and erasure upon consent withdrawal.
- Do not claim legal compliance without formal review by qualified legal counsel.
