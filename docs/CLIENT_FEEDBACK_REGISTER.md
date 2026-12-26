# Client Feedback Register — MSolutions

**Date:** 2026-12-26  
**Purpose:** Track all client review comments systematically while separating **original agreed scope** from **new/scope-expanding requests**. Do **not** implement scope-expanding or billable changes without explicit written approval.

## 1. Feedback Process

1. **Collect:** Log every piece of feedback (email, call notes, review walkthrough) with exact page URL and screenshot where helpful.
2. **Classify:** Tag category (`Design`, `Content`, `Functional Bug`, `Security/Compliance`, `New Feature`) and Scope (`In-Scope Fix` vs `Out-of-Scope / Change Request`).
3. **Prioritize:** `P0` (Launch blocker), `P1` (High — before public launch), `P2` (Medium — fast follow), `P3` (Nice-to-have / Phase 2 backlog).
4. **Approve:** Client approves proposed resolution (and any extra effort/timeline if out-of-scope) before implementation.
5. **Verify:** Re-test change on preview URL and update status to `Closed`.

## 2. Active Feedback & Pending Client Decisions Table

| ID | Page / Area | Category | Scope | Description | Priority | Status |
| --- | --- | --- | --- | --- | :---: | --- |
| `FB-001` | Global / `public/brand/` | Content / Design | In-Scope | Supply approved official MSolutions vector logo SVG/PNG or formally approve provisional mark. | `P1` | `PENDING CLIENT APPROVAL` |
| `FB-002` | Global / Contact / Footer | Content | In-Scope | Provide official phone, WhatsApp Business number, email, office address, hours, CIN/GST, social URLs, map coordinates. | `P0` | `PENDING CLIENT APPROVAL` |
| `FB-003` | `/products` | Content | In-Scope | Supply verified manufacturer catalogue data, specs, warranties, product photos, and real PDF datasheets. | `P1` | `PENDING CLIENT APPROVAL` |
| `FB-004` | `/projects` & Testimonials | Content | In-Scope | Supply real completed installation photos/details and permissioned testimonials (or approve hiding testimonials). | `P1` | `PENDING CLIENT APPROVAL` |
| `FB-005` | `/solutions` | Content | In-Scope | Confirm all 7 listed solution types match actual MSolutions service offerings. | `P1` | `PENDING CLIENT APPROVAL` |
| `FB-006` | `/solar-calculator` | Content | In-Scope | Review & approve default state irradiation assumptions, tariffs, loss factors, and disclaimers. | `P1` | `PENDING CLIENT APPROVAL` |
| `FB-007` | `/privacy-policy`, `/terms-and-conditions` | Legal | In-Scope | Legal counsel review & sign-off before removing `noindex`. | `P0` | `PENDING CLIENT APPROVAL` |
| `FB-008` | Domain / DNS | Infrastructure | In-Scope | Confirm official production domain (currently provisional `msolutions.energy`) and registrar access. | `P0` | `PENDING CLIENT APPROVAL` |
| `FB-009` | _(Add client items here)_ | _Design / Bug / Feature_ | _In-Scope / Out-of-Scope_ | _Log new walkthrough feedback here._ | — | `Open` |

## 3. Out-of-Scope / Change Request Policy

Requests outside the original deliverable (e.g., e-commerce checkout/payments, ERP sync, multilingual translation, custom 3D GLB modelling, WhatsApp Business API automation, mobile app) must be logged as **Out-of-Scope**, estimated separately, and approved in writing before work begins.
