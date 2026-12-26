# MSolutions — API Reference

| Endpoint | Method | Permission | Status |
| :--- | :--- | :--- | :--- |
| `/api/enquiry` | `POST` | Public (honeypot + rate limit + consent) | Ready (503 until env vars set) |
| `/api/admin/login` | `POST` | Public (rate limited) | Ready (503 until DB + secret set) |
| `/api/admin/logout` | `POST` | Session cookie | Ready |
| `/api/admin/session` | `GET` | `dashboard:read` | Ready |
| `/api/admin/dashboard` | `GET` | `dashboard:read` | Ready (Prisma count queries) |
| `/api/admin/enquiries` | `GET` / `GET?format=csv` | `enquiries:read` / `enquiries:export` | Read/CSV ready; `PATCH` returns `501` pending migrations |
| `/api/admin/products` | `GET`/`POST`/`PATCH`/`DELETE` | `products:read` / `products:manage` | RBAC guard active; `501` pending migrations |
| `/api/admin/categories` | `GET`/`POST`/`PATCH`/`DELETE` | `products:read` / `categories:manage` | RBAC guard active; `501` pending migrations |
| `/api/admin/quotations` | `GET`/`POST`/`PATCH` | `quotations:read` / `quotations:manage` | RBAC guard active; `501` pending migrations |
| `/api/admin/media` | `POST` | `media:manage` | Upload validator active; `503`/`501` pending storage SDK |
