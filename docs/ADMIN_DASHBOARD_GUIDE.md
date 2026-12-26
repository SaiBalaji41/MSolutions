# MSolutions — Admin Dashboard Guide

- **Login Route:** `/admin/login` (strict `noindex, nofollow`).
- **Protected Routes:** `/admin`, `/admin/products`, `/admin/categories`, `/admin/enquiries`, `/admin/quotations`, `/admin/projects`, `/admin/articles`, `/admin/resources`, `/admin/media`, `/admin/administrators`, `/admin/audit-logs`, `/admin/settings`.
- **Auth Verification:** `AdminLayout.tsx` verifies `GET /api/admin/session` on load. Redirects unauthenticated visitors to `/admin/login`. When `DATABASE_URL` / `SESSION_SECRET` are unset, displays an explicit configuration blocker rather than showing fake stats.
- **No Fake Metrics:** Dashboard counters render strictly from `GET /api/admin/dashboard` Prisma queries.
