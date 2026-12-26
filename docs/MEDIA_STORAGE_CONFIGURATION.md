# MSolutions — Media Storage Configuration

Object storage is **not configured** in this local environment. To enable live uploads for `/admin/media`:
1. Provision S3, Cloudflare R2, or Supabase Storage bucket.
2. Set `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, `STORAGE_PUBLIC_BASE_URL` server-side only.
3. Wire your S3 SDK presigned PUT generator inside `api/admin/media.ts` after `validateUploadMetadata()` passes.
4. Allowed formats: `.jpg`, `.jpeg`, `.png`, `.webp`, `.pdf` (max 10 MB, MIME-validated, sanitized filenames, executables blocked).
