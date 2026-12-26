# MSolutions — Privacy & Data Protection (DPDP Readiness)

> **Disclaimer:** Engineering notes only — **not** legal advice or a claim of compliance. Obtain qualified legal counsel review against India's Digital Personal Data Protection (DPDP) Act, 2023 and applicable rules/commencement notifications before processing live personal data.

## Inventory of Collected Data
- **Contact / Quotation / Product Enquiries:** Name, phone, optional email/company, city/state, project notes, explicit consent timestamp.
- **Solar Calculator:** Runs completely client-side in browser memory (nothing stored server-side unless user explicitly submits a quote).
- **Recently Viewed Products:** Stored strictly client-side in `localStorage` (up to 4 slugs, no third-party cookies).
- **Analytics:** Disabled by default unless `VITE_GA_MEASUREMENT_ID` is set; never receives PII.

## Data Minimization & Deletion
- Optional fields remain optional.
- Define retention timelines and user erasure workflows inside `PrivacyPolicyPage.tsx` after counsel approval.
