# MSolutions — Backup & Recovery

1. **Automated Daily Backups:** Enable point-in-time recovery (PITR) and automated daily snapshots on your managed PostgreSQL provider (Neon / Supabase / RDS).
2. **Manual Logical Dump:**
   ```bash
   pg_dump "$DATABASE_URL" --format=custom --file=msolutions-$(date +%F).dump
   ```
3. **Restore Test:** Restore into a staging database periodically with `pg_restore --clean --if-exists --dbname="$STAGING_DB_URL" <file>.dump`.
4. **Media Bucket Versioning:** Enable object versioning / lifecycle rules on your S3/R2 bucket to protect deleted datasheets and project photography.
5. **Incident Rotation:** If `SESSION_SECRET` is compromised, rotate it immediately to invalidate all active admin cookies simultaneously.
