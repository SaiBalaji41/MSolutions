# MSolutions — Database Setup & Migrations

1. Provision a PostgreSQL database (Supabase, Neon, RDS, or Railway) and set `DATABASE_URL` in `.env.local`.
2. Install Prisma CLI/Client in the server environment:
   ```bash
   npm install -D prisma tsx
   npm install @prisma/client
   ```
3. Generate client and run initial migration:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init_msolutions
   ```
4. Bootstrap the first `SUPER_ADMIN` safely (never uses hardcoded default credentials):
   ```bash
   BOOTSTRAP_ADMIN_NAME="Your Name" \
   BOOTSTRAP_ADMIN_EMAIL="admin@your-domain.com" \
   BOOTSTRAP_ADMIN_PASSWORD="<12+ char strong password>" \
   npx tsx prisma/seed.ts
   ```
   Optional non-production categories: append `DEMO_SEED=true` (never seeds customer records).
5. **Recovery:** Before any destructive schema migration, take a logical dump (`pg_dump`). On failed deployment, revert via `npx prisma migrate resolve --rolled-back <migration_name>`.
