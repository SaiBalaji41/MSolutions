# Product Requirements Document (PRD) Template

**Product / Website:** `[PROJECT_NAME]`  
**Client:** `[CLIENT_NAME]`  
**Author:** `[YOUR_NAME]` | **Version:** `v1.0` | **Date:** `[YYYY-MM-DD]`

---

## 1. Executive Summary
One paragraph describing **what** is being built, **for whom**, and **why now**.

## 2. Goals & Non-Goals
### Goals
- `[G1 — e.g., Establish modern brand authority aligned with client positioning]`
- `[G2 — e.g., Streamline qualified lead capture across mobile and desktop]`
- `[G3 — e.g., Make routine product/content updates manageable without code edits]`

### Non-Goals
- `[NG1 — e.g., Online checkout / order fulfillment unless separately contracted]`
- `[NG2 — e.g., Guaranteeing search engine rankings, traffic, or revenue numbers]`

## 3. Target Personas
| Persona | Context | Top Need | Key Action |
| --- | --- | --- | --- |
| `[Persona A — e.g., Homeowner]` | Mobile search, evaluating options | Clear explanation & transparent estimate | Calculator / Quick Enquiry |
| `[Persona B — e.g., Procurement Manager]` | Desktop research, comparing vendors | Verified specs, datasheets & trust | Compare / Request Quote |
| `[Persona C — e.g., Internal Admin]` | Updating catalog & tracking leads | Simple, secure dashboard | Edit Product / Update Lead |

## 4. Feature Epics & User Stories
### Epic 1: Core Brand & Marketing Experience
- *As a visitor, I want clear navigation and fast loading so I can immediately understand what `[CLIENT_NAME]` offers.*

### Epic 2: Product / Service Discovery
- *As a buyer, I want to search, filter, and compare offerings so I can shortlist the right option quickly.*

### Epic 3: Interactive Tool / Lead Capture
- *As a prospect, I want to submit an enquiry or quote request and receive honest confirmation only when the submission truly succeeded.*

### Epic 4: Admin Portal (Optional)
- *As an authorized staff member, I want role-based access to manage content and track incoming enquiries securely.*

## 5. Content & Data Integrity Rules
- Never publish fabricated specifications, warranties, ratings, customer testimonials, founding dates, or legal commitments.
- Clearly label demo/placeholder content during staging review.
- Keep `noindex` on staging, internal design reviews, admin routes, and unapproved legal drafts.

## 6. Dependencies & Risks
| Dependency / Risk | Impact | Owner | Mitigation |
| --- | :---: | --- | --- |
| Delayed client assets/copy | Launch delay | Client | Lock content deadline; use labelled placeholders on staging |
| Missing email/DB credentials | Forms/Admin inactive | Client + Dev | Return honest `503` error; verify live before launch |
| Scope creep during review | Budget/timeline slip | PM | Route extras through Change Request register |

## 7. Release Plan & Milestones
1. `M1` — Discovery, PRD/SRS approval & repository setup
2. `M2` — Brand identity & reusable design system
3. `M3` — Core pages, interactive workflows & animations
4. `M4` — Backend, DB, Admin, SEO, Security & QA
5. `M5` — Staging preview, client feedback & content freeze
6. `M6` — Production deployment, smoke tests & handover

## 8. Approval
| Stakeholder | Name | Status | Date |
| --- | --- | :---: | --- |
| Client | `[NAME]` | `[Pending / Approved]` | `[DATE]` |
| Delivery Lead | `[NAME]` | `[Pending / Approved]` | `[DATE]` |
