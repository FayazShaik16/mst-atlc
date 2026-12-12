# PHASE 1 ADDITION — MST-ATLC ADMIN PANEL
## Private Administration UX Architecture, Wireframes & Security Design

**Route:** `/admin` (Private, Authenticated Area)  
**Design Language:** Restrained Light SaaS Dashboard (distinct from the public Aeline cloud hero, while sharing MST-ATLC's clean typography and colour DNA)  
**Scope Gate:** UX Architecture & Design Specification Only — **No backend or live admin code in this phase. Pending owner approval.**

---

## 1. Admin Component Design System

### 1.1 Colour Palette (Restrained Light SaaS)
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--admin-bg` | `#F8FAFC` | Main dashboard canvas |
| `--admin-surface` | `#FFFFFF` | Cards, data tables, editor panels, sidebars |
| `--admin-surface-alt` | `#F1F3F5` | Subtle table headers, secondary chips, input fills |
| `--admin-border` | `rgba(17, 17, 17, 0.08)` | Hairline borders (`1px solid`) |
| `--admin-primary` | `#087FC1` / `#0569A0` | Active nav items, primary links, focus rings (`#0569A0` for small text) |
| `--admin-lime` | `#D5FF63` | Positive/Published/Confirmed status pills & primary action highlights (`#111111` text) |
| `--admin-charcoal` | `#171717` / `#111111` | Headings, primary data values, high-contrast confirmation actions |
| `--admin-muted` | `#595959` | Helper text, timestamps, metadata (`>= 5.2:1` WCAG AA contrast) |
| `--admin-warning` | `#FEF3C7` / `#92400E` | *Pending Confirmation* & *Draft* status badges |
| `--admin-danger` | `#FEE2E2` / `#991B1B` | Destructive actions & revoke confirmation dialogs |

### 1.2 Typography & Spacing
- **Font:** `Plus Jakarta Sans` (`400`, `500`, `600`) + `Inter` fallback.
- **Layout Geometry:** `16px` (`rounded-2xl`) outer cards, `12px` (`rounded-xl`) inputs and table rows, `9999px` (`rounded-full`) status pills and action buttons.
- **Touch & Input Standards (Android & iOS):** Minimum `44×44px` tap targets; `16px` (`1rem`) minimum input font size to prevent iOS Safari focus zoom; `env(safe-area-inset-*)` padding on mobile drawers and sticky action bars.

---

## 2. Admin Sitemap (`/admin`)

```text
/admin/login                    — Private Sign-In (No public registration link)
/admin                          — 1. Dashboard (Overview & Recent Activity)
/admin/content                  — 2. Website Content Management (Draft / Preview / Publish)
/admin/retreat                  — 3. Retreat Management (Confirmed vs. Pending Locks)
/admin/submissions              — 4. Interest Submission Management (Protected PII)
/admin/network                  — 5. Leadership Network Management (Conceptual Model + Disclaimer)
/admin/regions                  — 6. Regional Information Management (AP & TG Cities)
/admin/media                    — 7. Gallery & Media Management (Official Logo & Approved Photos)
/admin/administrators           — 8. Administrator & Permission Management (Owner-Controlled)
/admin/settings                 — 9. Settings (SEO, Language Toggle, Retention & Privacy Policy)
```

---

## 3. Admin User Journeys

### 3.1 Journey A: Initiative Owner (Super Admin)
1. Signs in at `/admin/login` (invited account only).
2. Reviews **Dashboard** metrics (pending enquiries, retreat confirmation status, draft vs. published sections).
3. Opens **Retreat Management** → updates *Exact Dates* or *Venue Property* from `Pending` to `Confirmed` only when finalised → previews → publishes.
4. Opens **Administrators & Permissions** → invites or revokes an editor/reviewer role.

### 3.2 Journey B: Authorised Content Editor
1. Signs in → navigates to **Website Content Management** (or **Regional Info / Media**).
2. Edits copy (e.g., Vision or Activities) → saves as **Draft** → opens **Live Preview** → submits or publishes (based on permission).

### 3.3 Journey C: Submissions Reviewer (Mobile-First Quick Triage)
1. Opens `/admin/submissions` on Android/iOS → filters by `Pending Follow-up` or city (e.g., `Visakhapatnam`).
2. Taps a submission card → inspects participant details & consent timestamp → updates status (`New` → `Reviewed` → `Follow-up Scheduled`) and adds private admin notes.

---

## 4. Desktop Admin Wireframe (`1024px` – `1440px`)

```text
+-------------------------------------------------------------------------------+
| [MST] MST-ATLC Admin   [Search / Quick Jump]    [Preview Public] [Owner v]    |
+--------------------+----------------------------------------------------------+
| SIDEBAR (240px)    |  DASHBOARD OVERVIEW                                      |
|                    |  [Note: Design placeholders shown until backend live]    |
| * Dashboard        |                                                          |
|   Content          |  +------------+ +------------+ +------------+ +--------+ |
|   Retreat          |  | Total EOIs | | Pending    | | Published  | | Drafts | |
|   Submissions [12] |  | -- (Live)  | | -- (Live)  | | 12 / 12    | | 0      | |
|   Network          |  +------------+ +------------+ +------------+ +--------+ |
|   Regions          |                                                          |
|   Gallery & Media  |  +------------------------+ +--------------------------+ |
|   Administrators   |  | Retreat Info Status    | | Recent Admin Activity    | |
|   Settings         |  | - Venue: Confirmed     | | - Placeholder log entry  | |
|                    |  | - Dates: Pending       | | - Placeholder log entry  | |
|                    |  | - Resort: Pending      | |                          | |
| [Sign Out]         |  +------------------------+ +--------------------------+ |
+--------------------+----------------------------------------------------------+
```

---

## 5. Mobile Admin Wireframe (`320px` – `430px`)

> **Mobile Rule:** No squeezed horizontal data tables. Tables transform into tappable stacked summary cards; sidebar collapses into a slide-over drawer (`44×44px` trigger); sticky bottom action bars respect `env(safe-area-inset-bottom)`.

```text
+---------------------------------------+
| [=]  MST-ATLC Admin        [Preview]  | <- 56px Sticky Top Bar
+---------------------------------------+
|  DASHBOARD                            |
|  +---------------+ +---------------+  |
|  | Total EOIs    | | Pending       |  | <- 2-col KPI cards
|  | -- (Demo)     | | -- (Demo)     |  |
|  +---------------+ +---------------+  |
|  +---------------+ +---------------+  |
|  | Published     | | Drafts        |  |
|  | 12 sections   | | 0 pending     |  |
|  +---------------+ +---------------+  |
|                                       |
|  RETREAT STATUS                       |
|  +---------------------------------+  |
|  | Visakhapatnam      [Confirmed]  |  |
|  | Dates / Property   [Pending]    |  |
|  +---------------------------------+  |
|                                       |
|  RECENT ACTIVITY                      |
|  +---------------------------------+  |
|  | Action summary + timestamp      |  |
|  +---------------------------------+  |
+---------------------------------------+
```

---

## 6. Content Management & Retreat Management Wireframes

### 6.1 Website Content Management (`/admin/content`)
```text
+-------------------------------------------------------------------------------+
| Content Management                         [Status: Published] [Save Draft]   |
+-----------------------+-------------------------------------------------------+
| SECTION LIST          | EDITOR: Hero / Vision / About / Activities / Journey  |
| > Hero Section        |                                                       |
|   Trust Strip         | Section Headline (16px input)                         |
|   Our Vision          | [___________________________________________________] |
|   About MST-ATLC      |                                                       |
|   Activities          | Supporting Description                                |
|   Future Journey      | [___________________________________________________] |
|   Contact & Footer    |                                                       |
|                       | [ Preview Changes ]            [ Publish to Live ]    |
+-----------------------+-------------------------------------------------------+
```
- **Guardrail:** Every publish action opens an accessible confirmation dialog showing what changed; *Draft* state never overwrites live public copy until explicitly published.

### 6.2 Retreat Management (`/admin/retreat`)
- Each field (*Event Title*, *Description*, *Venue*, *Date*, *Duration*, *Schedule*, *Cost*, *Registration Deadline*) has an explicit **Status Toggle**:
  - `Confirmed` (Lime `#D5FF63` badge) → Visible on public `#retreat` Confirmed Card.
  - `Pending Confirmation` (Amber badge) → **Automatically locked** into the public Pending Card; cannot be rendered as confirmed facts.

---

## 7. Interest Submission Management Wireframe (`/admin/submissions`)

```text
+-------------------------------------------------------------------------------+
| Interest Submissions (Private — Never Exposed Publicly)                       |
| [ Search name / city... ]   [Status: All v]   [State: AP & TG v]   [Export*]  |
+---------------------------------------+---------------------------------------+
| SUBMISSION LIST (Cards on Mobile)     | SUBMISSION DETAIL DRAWER              |
| +-----------------------------------+ | Name: [Participant Name Placeholder]  |
| | [Name] • Visakhapatnam    [New]   | | City / State: Visakhapatnam, AP       |
| | Submitted: 12 Dec 2026            | | Rank (Opt): Avengers                  |
| +-----------------------------------+ | Consent: Recorded (Timestamp)         |
| +-----------------------------------+ |                                       |
| | [Name] • Hyderabad   [Reviewed]   | | Follow-up Status: [Pending v]         |
| | Submitted: 11 Dec 2026            | | Admin Notes (Private):                |
| +-----------------------------------+ | [___________________________________] |
|                                       | [ Save Note & Status ]                |
+---------------------------------------+---------------------------------------+
```
*\*Export restricted to Owner / Super Admin role only and logged in audit trail.*

---

## 8. Other Modules Specification

1. **Leadership Network Management (`/admin/network`):** Edit conceptual node titles/descriptions (*Community Head*, *Core Council*, *Regional*, *Special*, *Wider Community*). The mandatory PRD disclaimer field is **non-removable** and locked on the public site.
2. **Regional Information Management (`/admin/regions`):** Manage AP & Telangana city markers and notes with a built-in reminder not to imply appointed coordinators.
3. **Gallery & Media Management (`/admin/media`):** Upload official **MST Blockchain logo** (single source of truth), manage approved community photos with mandatory **permission confirmation checkbox** and **alt-text** before publishing.
4. **Administrator & Permission Management (`/admin/administrators`):** Owner-only invite list, role assignment, and instant revoke button with confirmation modal.
5. **Settings (`/admin/settings`):** Language toggle readiness (`EN` / `EN + తెలుగు`), `NEXT_PUBLIC_SITE_URL` / SEO metadata, verified contact channels, and data retention/deletion policy window.

---

## 9. Security & Permissions Model

### 9.1 Core Security Rules
1. **No Public Registration:** `/admin` has **zero** sign-up or self-registration routes. Accounts are provisioned/invited strictly by the Initiative Owner.
2. **Default-Deny Route Protection:** Unauthenticated requests to `/admin/*` or `/api/admin/*` immediately redirect to `/admin/login` (pages) or return `401 Unauthorized` (API), exposing zero private data or schema hints.
3. **Audit Logging:** Content publishes, retreat status changes, submission exports, and role changes record `{ actor, action, timestamp }`.

### 9.2 Role-Based Access Control (RBAC) Matrix (For Owner Approval)
| Capability | Initiative Owner (Super Admin) | Content Editor | Submissions Reviewer |
| :--- | :---: | :---: | :---: |
| View Dashboard | Yes | Yes (No PII counts if restricted) | Yes |
| Edit & Save Draft Content / Retreat | Yes | Yes | No |
| Publish Content / Confirm Retreat Facts | Yes | Configurable (Owner approval) | No |
| View & Triage EOI Submissions / Notes | Yes | No | Yes |
| Export Submissions | Yes | No | No (Owner-only) |
| Manage Media & Gallery | Yes | Yes | No |
| Manage Admins, Roles & Settings | Yes | No | No |

---

**Approval Gate:** Please review this `/admin` UX architecture, wireframes, and RBAC permissions model. No backend or admin implementation will begin until you approve this design.
