# MSolutions — Authentication Security

- **Password Hashing:** `crypto.scryptSync(password, randomSalt16Bytes, 64)` stored as `salt:hex`. Verified using `crypto.timingSafeEqual`.
- **Sessions:** HMAC-SHA256 signed cookies (`ms_admin_session`) with `HttpOnly`, `SameSite=Lax`, `Secure` (production), and 8-hour expiration.
- **No Default Passwords:** `prisma/seed.ts` fails loudly unless `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` (min 12 chars) are explicitly supplied via environment variables.
- **Brute-Force Protection:** Rate limiting on `/api/admin/login` (8 attempts / 15 min per IP; move to Redis/KV before scaling horizontally).
- **Pending:** Self-service password reset flow (out of scope until verified SMTP/Resend email credentials are active) and multi-factor authentication (recommended for `SUPER_ADMIN`).
