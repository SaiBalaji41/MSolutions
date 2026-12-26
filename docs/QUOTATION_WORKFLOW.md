# MSolutions — Smart Quotation Workflow (`/request-quote`)

1. **Step 1 — Customer Details:** Full Name (required), Phone (required, validated), Email (optional, validated), Company (optional).
2. **Step 2 — Project Details:** State, City/District (required), Property Type, Installation Location Type (`rooftop-rcc`, `metal-shed`, `ground-mount`, `other`), Rooftop Availability.
3. **Step 3 — Energy Requirements:** Monthly Electricity Bill (optional), Monthly kWh (optional), Preferred Capacity kW (optional), Solar Installation Type, Additional Requirements.
4. **Step 4 — Final Review:** Complete read-only summary with **Edit** jump links back to Steps 1–3, required Consent checkbox, honeypot anti-spam trap, duplicate-submission lock while submitting.

## Prefill Entry Points
- From `/solar-calculator` (**Request a Detailed Quote**): carries `state`, `city`, `propertyType`, `bill`, `kwh`, `kw`, `installationType`, `source=solar-calculator`.
- From `/products/:slug` (**Request a Quote**): carries `productId`, `product`, `model`, `source=product-detail`.

## Confirmation & Failure Handling
- Shows confirmation screen with server reference ID **only** upon genuine HTTP `200 { ok: true }` response.
- If `/api/enquiry` is unconfigured (`503 BACKEND_NOT_CONFIGURED`) or unreachable, preserves all entered form values and displays an honest warning that the request was **not** delivered.
