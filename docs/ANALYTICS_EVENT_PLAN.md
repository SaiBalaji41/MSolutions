# MSolutions — Analytics Event Plan (GA4)

Configured safely via `src/lib/analytics.ts` (remains inactive until `VITE_GA_MEASUREMENT_ID` is provided in hosting env vars; sends zero PII).

| Event Name | Trigger | Safe Parameters (No PII) |
| :--- | :--- | :--- |
| `product_viewed` | Product detail mount (wire post-GA activation) | `category`, `slug` |
| `calculator_started` | First interaction on `/solar-calculator` | `propertyType` |
| `calculator_completed` | Clicking Quote CTA from calculator | `kw` |
| `quote_request_started` | Advancing past Step 1 on `/request-quote` | `source` |
| `quote_request_submitted` | Confirmed `200 OK` server receipt | `propertyType`, `installationType` |
| `contact_form_submitted` | Confirmed `200 OK` receipt | `enquiryType` |
| `brochure_downloaded` | Clicking genuine PDF download link | `id` |
| `whatsapp_clicked` | Clicking verified WhatsApp CTA | `source` |
