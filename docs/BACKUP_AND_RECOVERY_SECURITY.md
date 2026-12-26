# MSolutions — Backup & Recovery Security

> **Status:** No live PostgreSQL database or object storage bucket is attached in this local workspace, so automated backups are **not yet active**.

## Production Checklist
1. Enable encrypted daily automated snapshots + PITR on managed PostgreSQL.
2. Restrict backup storage access via IAM least privilege; encrypt dumps at rest.
3. Run quarterly staging restore drills using `pg_restore`.
4. Enable object versioning on S3/R2 buckets storing customer PDFs and media.
5. Maintain an incident runbook for credential rotation (`SESSION_SECRET`, DB password, Resend key).
