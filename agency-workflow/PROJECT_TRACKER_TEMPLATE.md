# Project Tracker Template (Phases, Tasks, Bugs, Risks & Feedback)

**Project:** `[PROJECT_NAME]` | **Client:** `[CLIENT_NAME]` | **Updated:** `[YYYY-MM-DD]`

> Allowed honest status labels: `WORKING AND VERIFIED` · `IMPLEMENTED BUT UNVERIFIED` · `PARTIALLY IMPLEMENTED` · `NOT IMPLEMENTED` · `BLOCKED` · `PENDING CLIENT APPROVAL`

---

## 1. Phase Tracker
| Phase | Title | Owner | Target Date | Status | Verified Gate / Notes |
| :---: | --- | --- | :---: | :---: | --- |
| 1 | Foundation & Architecture (incl. Git!) | `[NAME]` | `[DATE]` | `[STATUS]` | `[lint/tsc/test/build]` |
| 2 | Brand Identity & Design System | `[NAME]` | `[DATE]` | `[STATUS]` | `[Tokens + /design-system]` |
| 3 | Homepage | `[NAME]` | `[DATE]` | `[STATUS]` | `[Screenshots + build]` |
| 4 | Inner Pages | `[NAME]` | `[DATE]` | `[STATUS]` | `[All routes wired]` |
| 5 | Product / Service Catalogue | `[NAME]` | `[DATE]` | `[STATUS]` | `[Filter/sort/compare tests]` |
| 6 | Interactive Tools & Lead Capture | `[NAME]` | `[DATE]` | `[STATUS]` | `[Unit tests + 503 guard]` |
| 7 | Backend, DB & Auth | `[NAME]` | `[DATE]` | `[STATUS]` | `[ORM installed + migrations]` |
| 8 | Admin Dashboard | `[NAME]` | `[DATE]` | `[STATUS]` | `[Live RBAC CRUD verified]` |
| 9–13 | SEO, Motion, Responsive, Security, QA & Perf | `[NAME]` | `[DATE]` | `[STATUS]` | `[npm audit + WebP + tests]` |
| 14 | Deployment & Live Smoke Tests | `[NAME]` | `[DATE]` | `[STATUS]` | `[Live URL + smoke pass]` |
| 15 | Audit, Handover & Portfolio | `[NAME]` | `[DATE]` | `[STATUS]` | `[Sign-off + docs]` |

## 2. Task Tracker
| Task ID | Phase | Description | Assignee | Priority | Status | Evidence / Link |
| --- | :---: | --- | --- | :---: | :---: | --- |
| `T-001` | 1 | Initialize Git repo & push approved remote | `[NAME]` | `P0` | `[STATUS]` | `[COMMIT / PR]` |
| `T-002` | `[X]` | `[TASK]` | `[NAME]` | `[P0-P3]` | `[STATUS]` | `[PR / TEST]` |

## 3. Bug Register
| Bug ID | Area / File | Description | Severity | Status | Retest Evidence |
| --- | --- | --- | :---: | :---: | --- |
| `BUG-01` | `[FILE]` | `[SYMPTOM + ROOT CAUSE]` | `[P0-P3]` | `[Open / Fixed]` | `[TEST / SCREENSHOT]` |

## 4. Risk Register
| Risk ID | Risk Description | Likelihood | Impact | Mitigation Plan | Owner |
| --- | --- | :---: | :---: | --- | --- |
| `R-01` | Delayed client content/photos/legal docs | `High` | `High` | Label placeholders on staging; hold launch until signed off | PM / Client |
| `R-02` | Unresolved npm security advisory | `Med` | `High` | Run `npm audit --omit=dev` each sprint & before release | Dev |
| `R-03` | Scope creep during client review | `Med` | `Med` | Track out-of-scope requests separately via Change Requests | PM |

## 5. Client Feedback Register
| ID | Page / URL | Category | Scope | Feedback | Priority | Status |
| --- | --- | --- | :---: | --- | :---: | :---: |
| `FB-01` | `[URL]` | `[Design/Content/Bug/Feature]` | `[In-Scope / Change Req]` | `[DETAIL]` | `[P0-P3]` | `[PENDING / DONE]` |

## 6. Final Sign-Off Milestones
- [ ] PRD / SRS & Sitemap approved
- [ ] Staging preview approved
- [ ] Client content & legal pages approved
- [ ] Production smoke test passed
- [ ] Training, handover docs & credential transfer completed
