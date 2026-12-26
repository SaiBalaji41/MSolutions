# MSolutions — Database Schema (`prisma/schema.prisma`)

Normalized PostgreSQL schema with foreign keys, unique constraints, enums, and query indexes:

1. **`AdminUser`** — `id`, `name`, `email` (unique), `passwordHash`, `role` (`SUPER_ADMIN | CONTENT_MANAGER | SALES_MANAGER`), `isActive`, `lastLoginAt`, timestamps.
2. **`Category`** — `id`, `name`, `slug` (unique), `description`, `image`, `sortOrder`, `status`, SEO fields.
3. **`Product`** — `id`, `name`, `slug` (unique), `manufacturer`, `modelNumber`, `categoryId` (`onDelete: Restrict`), `shortDescription`, `description`, `specifications/features/applications/images/documents` (JSON), `warranty`, `featured`, `status`, SEO fields.
4. **`Enquiry`** — `id`, `referenceNumber` (unique), `customerName`, `email`, `phone`, `company`, `enquiryType`, `productId`, `location`, `message`, `sourcePage`, `consent`, `status`, `internalNotes`, `assignedAdminId`.
5. **`Quotation`** — `id`, `referenceNumber` (unique), `enquiryId`, `systemType`, `estimatedCapacity`, `projectDetails` (JSON), `status`, `internalNotes`, `assignedAdminId` (no fabricated prices).
6. **`Project`**, **`Article`**, **`Resource`**, **`MediaAsset`**, **`SiteSetting`**, **`AuditLog`**.
