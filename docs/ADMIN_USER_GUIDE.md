# Admin User Guide — MSolutions Portal

**Portal URLs:** `/admin/login` (sign-in) → `/admin` (dashboard)  
**Important Current Status:** The Admin Portal UI, role permissions (`rbac.ts`), and authentication security (`auth.ts`) are implemented, **but live login and editing are `BLOCKED` until PostgreSQL, `@prisma/client`, `SESSION_SECRET`, and the remaining `501` CRUD API endpoints are activated** (see [`PRODUCTION_DATABASE_SETUP.md`](file:///c:/Users/LENOVO/Desktop/msolutions/docs/PRODUCTION_DATABASE_SETUP.md)).

## 1. Admin Roles & What Each Role Can Do

| Role | Typical Person | Access |
| --- | --- | --- |
| **`SUPER_ADMIN`** | Business owner / IT lead | Full access: products, categories, enquiries, quotations, projects, articles, resources, media, administrators, audit logs, and site settings. |
| **`CONTENT_MANAGER`** | Marketing / content staff | Manage articles, resources, projects, media, and public website content. Cannot manage admin accounts or sensitive sales settings. |
| **`SALES_MANAGER`** | Sales team lead | View enquiries, update lead statuses, manage quotations, add follow-up notes, and export safe CSV files. |

*Every permission is enforced on the server — not merely hidden in the menu.*

## 2. How to Log In & Out (Once Activated)

1. Navigate to `https://<your-domain>/admin/login`.
2. Enter your authorized admin email and strong password (there are **no hardcoded default passwords**).
3. On successful login, an encrypted, `HttpOnly`, `SameSite=Lax`, `Secure` session cookie is issued (expires after **8 hours**).
4. Always click **Logout** on shared devices so the session cookie is cleared.

## 3. Managing Each Section (Post-Activation Workflow)

- **Dashboard (`/admin`):** Shows live database counts (`Total Products`, `Active Products`, `Total Enquiries`, `New Enquiries`, `Pending Quotations`, `Published Projects`, `Published Articles`), recent enquiries, and recent audit logs.
- **Products (`/admin/products`) & Categories (`/admin/categories`):** Create draft records first, fill verified manufacturer specs & real PDF datasheets, then switch status from `DRAFT` → `PUBLISHED`. Categories safely refuse deletion if products are still attached.
- **Enquiries (`/admin/enquiries`):** Review incoming leads from Contact, Product, Solution, Calculator, and Quote forms; assign to a sales owner; move status (`NEW` → `CONTACTED` → `QUALIFIED` → `PROPOSAL_SENT` → `CONVERTED` / `CLOSED`); add internal notes; export formula-safe CSV.
- **Quotations (`/admin/quotations`):** Review 4-step quotation details and track statuses (`NEW`, `UNDER_REVIEW`, `AWAITING_INFORMATION`, `PROPOSAL_PREPARED`, `SENT`, `ACCEPTED`, `REJECTED`, `CLOSED`).
- **Projects (`/admin/projects`), Articles (`/admin/articles`) & Resources (`/admin/resources`):** Draft and publish verified installations, educational SEO guides, and genuine brochures/datasheets.
- **Media Library (`/admin/media`):** Upload approved images/PDFs into S3/R2 storage (automatically checks extension, MIME type, and file size; always fill descriptive `altText`).
- **Administrators (`/admin/administrators`), Audit Logs (`/admin/audit-logs`) & Settings (`/admin/settings`):** `SUPER_ADMIN` only — deactivate departed staff immediately, review sensitive actions, and update verified business details.
