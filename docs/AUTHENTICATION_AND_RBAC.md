# MSolutions — Authentication & RBAC

- **Password Storage:** Pure-Node `crypto.scrypt` with 16-byte random per-user salt (`salt:derivedHex`). Verified with `crypto.timingSafeEqual`.
- **Sessions:** Stateless HMAC-SHA256 signed cookies (`ms_admin_session`), `HttpOnly`, `SameSite=Lax`, `Secure` in production, 8-hour TTL.
- **Brute-Force Protection:** Rate limit on `/api/admin/login` (8 attempts / 15 min per IP; swap in-memory `Map` for Redis/KV on multi-instance serverless).
- **Roles (`api/_lib/rbac.ts`):**
  - `SUPER_ADMIN`: All permissions including `admins:manage`, `audit:read`, `settings:manage`.
  - `CONTENT_MANAGER`: `dashboard:read`, `products:read/manage`, `categories:manage`, `content:manage`, `media:manage`.
  - `SALES_MANAGER`: `dashboard:read`, `products:read`, `enquiries:read/write/export`, `quotations:read/manage`.
- Every protected `/api/admin/*` route enforces `requireAdminSession(req, res, permission)` server-side.
