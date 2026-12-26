# MSolutions — Lead Capture Architecture

## Shared Type (`src/types/leads.ts`)
`LeadRecord` unifies all enquiry entry points (`contact`, `product`, `solution`, `project`, `calculator`, `quotation`) with fields:
`id`, `name`, `email?`, `phone`, `company?`, `enquiryType`, `sourcePage`, `productId?`, `productName?`, `modelNumber?`, `quantity?`, `location { state?, city }`, `projectDetails?`, `message`, `consent`, `status`, `createdAt`.

## Pipeline Statuses
`New` → `Contacted` → `Qualified` → `Proposal Sent` → `Converted` → `Closed` (admin dashboard deferred to Phase 7).

## Backend Endpoint (`api/enquiry.ts`)
- Accepts `POST` JSON only (`405` otherwise).
- IP-scoped in-memory rate limiting (`10 req / 10 min`) — upgrade to Redis/KV for multi-instance production.
- Honeypot field (`website`) silently swallows automated spam.
- Strict server-side length/format sanitization, required `consent === true` enforcement.
- Forwards to `WEBHOOK_URL` and/or Resend email API when configured; returns `503 BACKEND_NOT_CONFIGURED` honestly otherwise.
- No persistent database is attached in Phase 6.
