# MSolutions — Privacy & Data Handling (DPDP Readiness Notes)

> **Notice:** Technical engineering documentation only — obtain review from qualified Indian legal counsel for full compliance under the Digital Personal Data Protection (DPDP) Act and applicable rules.

- **Consent Collection:** All lead/enquiry/quotation forms require an explicit unchecked-by-default consent checkbox before submission (`consent: true` validated client- and server-side).
- **Data Minimization:** Optional fields (email, company, kWh, tariff, roof area) are never forced. Analytics (`src/lib/analytics.ts`) never transmits names, emails, phone numbers, or street addresses.
- **Security Controls:** Server-side input sanitization, honeypot spam trap, HTTP security headers (`vercel.json`), strict environment isolation (no secret keys in client bundle), zero personal data written to public logs.
- **Retention & Deletion (Pending Policy Approval):** Once persistent storage is added in Phase 7, establish defined retention periods and a verified user request channel for data access/correction/erasure.
- **Legal Pages:** `/privacy-policy` and `/terms-and-conditions` remain marked `noindex` draft templates awaiting counsel sign-off.
