# MSolutions — API Test Results

All testable server handler branches passed in `src/lib/__tests__/apiIntegration.test.ts` (4/4 test groups, 14+ assertions):

| Endpoint | Checks Verified | Status |
| :--- | :--- | :--- |
| `POST /api/enquiry` | `405` GET, `403` CSRF Origin, `400` bad JSON, `200` honeypot, `400` no consent, `503` unconfigured | `WORKING AND VERIFIED` |
| `POST /api/admin/login` | `405` GET, `403` CSRF Origin, `503` unconfigured | `WORKING AND VERIFIED` |
| `POST /api/admin/logout` | Clears `HttpOnly` cookie with `Max-Age=0` | `WORKING AND VERIFIED` |
| `GET /api/admin/session` | `401` missing/tampered cookie, `200` valid signed `SUPER_ADMIN` | `WORKING AND VERIFIED` |
| `GET /api/admin/enquiries` | `403` for `CONTENT_MANAGER` | `WORKING AND VERIFIED` |
| `POST /api/admin/products` | `403` for `SALES_MANAGER` | `WORKING AND VERIFIED` |
| `POST /api/admin/media` | `403` for `SALES_MANAGER` | `WORKING AND VERIFIED` |
| Live DB-backed CRUD | Pending PostgreSQL `DATABASE_URL` + migrations | `BLOCKED` |
