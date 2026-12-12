# MST-ATLC Admin Panel Guide

Complete documentation for the **MST AP & Telangana Leadership Council (MST-ATLC)** private administration dashboard (`/admin`).

---

## 1. Access & Authentication

- **Admin Login URL:** `/admin/login`
- **Admin Dashboard URL:** `/admin`
- **Public Registration:** Disabled. Only authorized administrators can sign in.

### How Sign-In Works

1. When `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are configured, `/api/admin/auth/login` authenticates credentials against **Supabase Auth**, verifies that the user exists and is active (`is_active = true`) in the `admins` table, and issues an `HttpOnly`, `SameSite=Lax` signed session cookie (`mst_atlc_admin_session`).
2. Sessions are signed with `AUTH_SECRET` using **HMAC-SHA256** and expire automatically after **8 hours**.
3. Every `/admin/*` page and `/api/admin/*` endpoint verifies both the cryptographic signature and active DB status on the server before returning data.
4. Both English (`EN`) and Telugu (`తెలుగు`) interface modes are available in the admin header/sidebar without altering stored public content.

---

## 2. Roles & Permissions

Access is enforced server-side via `requireAdmin(capability)` in `src/lib/auth.ts`:

| Capability | `owner` | `content_admin` | `submission_admin` |
| --- | :---: | :---: | :---: |
| `view_dashboard` | Yes | Yes | Yes |
| `manage_content` | Yes | Yes | No |
| `publish_content` | Yes | Yes | No |
| `manage_retreat` | Yes | Yes | No |
| `manage_network` | Yes | Yes | No |
| `manage_regions` | Yes | Yes | No |
| `manage_media` | Yes | Yes | No |
| `manage_submissions` | Yes | No | Yes |
| `export_submissions` | Yes | No | No |
| `manage_admins` | Yes | No | No |
| `manage_settings` | Yes | No | No |

---

## 3. Admin Modules

### A. Dashboard (`/admin`)
- Displays live counts from the database:
  - Total interest submissions, new submissions, and pending follow-ups (`New` + `Under Review`)
  - Published vs. draft website sections
  - Confirmed vs. pending retreat items
  - Recent administrative activity from `audit_logs`

### B. Website Content (`/admin/content`)
- Manage editable website sections (`site_sections`) using a **Draft → Preview → Publish / Unpublish** workflow.
- Toggle section visibility (`is_visible`).
- Draft and unpublished sections never appear on the public website.

### C. Retreat Management (`/admin/retreat`)
- Manage retreat items (`retreat_items`) such as venue, date, schedule, and logistics.
- Every item has an explicit status:
  - **`confirmed`**: Shown as confirmed on the public website.
  - **`pending`**: Marked as pending/awaiting confirmation so unconfirmed dates or fees are never misrepresented.

### D. Interest Submissions (`/admin/submissions`)
- View, search, and filter submissions received from `/join-us` by status (`New`, `Under Review`, `Contacted`, `Closed`) and state (`Andhra Pradesh`, `Telangana`).
- Update follow-up status and private administrative notes.
- **Accept & Sync to Website Map**:
  1. Select a submission in the list to open the detail drawer.
  2. Choose **District Leader** or **Mandal Leader**.
  3. Click **Accept & Sync to Website Map** (`POST /api/admin/submissions/approve`).
  4. The system matches the submission's district (or mandal/city) to `geo_districts`, syncs the leader's name to the public interactive map (`/`, `/maps`, `/directory`), updates the submission status to `Contacted`, and records an audit entry.
- **Delete** individual submissions or **Export CSV** (owner only).

### E. Leadership Matrix (`/admin/leadership-matrix`)
- Manage all **61 districts** (28 in Andhra Pradesh, 33 in Telangana) and derived state/combined statistics.
- **Add & Delete Place Leaders**:
  1. Click **Place Leaders / Manage** on any district row or mobile card.
  2. Set, update, or remove the **District Leader** (displayed on map hover).
  3. Add a **Mandal / Place Leader** (select any mandal in that district or district-wide) or delete existing assigned leaders using the trash button.
- Toggle district visibility status between `approved` and `draft` (`publish_content` capability required to approve).
- If `geo_districts` in Supabase is empty, it automatically seeds all 61 verified districts from `GEO_DISTRICTS_SEED`.

### F. Leadership Network (`/admin/network`)
- Manage the conceptual leadership-network groups (`leadership_nodes`) while preserving the mandatory conceptual disclaimer.

### G. Regional Info (`/admin/regions`)
- Manage regional city highlights (`region_cities`) for Andhra Pradesh and Telangana.

### H. Gallery & Media (`/admin/media`)
- Upload images (`PNG`, `JPG`, `WebP`, `SVG`, max `4MB`) with required accessible `alt` text and usage permission confirmation.
- Assets cannot be moved to `published` status unless `has_permission` is confirmed.

### I. Administrators (`/admin/administrators`)
- `owner` only: Create new admin accounts (automatically provisioned in Supabase Auth + `admins`), change roles (`owner`, `content_admin`, `submission_admin`), activate/deactivate accounts, or delete other admins.
- Owners cannot deactivate or delete their own active session account.

### J. Settings (`/admin/settings`)
- `owner` only: Configure `eoi_enabled` (enable/disable `/join-us` submissions), verified contact details (`verified_email`, `verified_phone`, `verified_whatsapp`), and `retention_days`.

---

## 4. Admin API Reference

All endpoints below require a valid `mst_atlc_admin_session` cookie (except `/api/admin/auth/login` and `/api/admin/auth/reset`):

| Endpoint | Methods | Required Capability | Purpose |
| --- | --- | --- | --- |
| `/api/admin/auth/login` | `POST` | Public | Authenticate admin and set session cookie |
| `/api/admin/auth/logout` | `POST` | Authenticated | Clear session cookie |
| `/api/admin/auth/reset` | `POST` | Public | Request or confirm password reset |
| `/api/admin/dashboard` | `GET` | `view_dashboard` | Live metrics and recent `audit_logs` |
| `/api/admin/content` | `GET`, `POST`, `PATCH`, `DELETE` | `manage_content` / `publish_content` | Manage `site_sections` |
| `/api/admin/retreat` | `GET`, `POST`, `PATCH`, `DELETE` | `manage_retreat` | Manage `retreat_items` |
| `/api/admin/submissions` | `GET`, `PATCH`, `DELETE` | `manage_submissions` (`export_submissions` for CSV) | Inspect, update, export, or delete submissions |
| `/api/admin/submissions/approve` | `POST` | `manage_submissions` | Approve submission and sync leader to `geo_districts` |
| `/api/admin/leadership-matrix` | `GET`, `PATCH` | `manage_regions` (`publish_content` to approve) | Manage districts, counts, and place leaders |
| `/api/admin/network` | `GET`, `POST`, `PATCH`, `DELETE` | `manage_network` | Manage `leadership_nodes` |
| `/api/admin/regions` | `GET`, `POST`, `PATCH`, `DELETE` | `manage_regions` | Manage `region_cities` |
| `/api/admin/media` | `GET`, `POST`, `PATCH`, `DELETE` | `manage_media` | Manage `media_assets` |
| `/api/admin/administrators` | `GET`, `POST`, `PATCH`, `DELETE` | `manage_admins` | Manage `admins` accounts |
| `/api/admin/settings` | `GET`, `PATCH` | `manage_settings` | Manage `site_settings` |

---

## 5. Database & Audit Trail

- **Production (Vercel + Supabase):** All admin routes and `logAudit()` read/write directly to Supabase PostgreSQL (`db/supabase/001_supabase_schema.sql`).
- **Local Fallback:** When `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` is not set, routes fall back to local SQLite (`db/mst-atlc.sqlite`, initialized via `db/migrations/*.sql`).
- **Audit Logging:** Every create, update, publish, approval, and delete action is recorded in `audit_logs` with `actor_email`, `action`, `target`, and timestamp.

---

## 6. Troubleshooting

- **Unable to sign in (`Invalid credentials` or `Admin account not found`):** Ensure the user exists in both **Supabase Auth** and the `admins` table with `is_active = true`.
- **Map sync error on an older Supabase database:** Confirm `geo_districts` includes `approved_leader_name` (`TEXT`) and `approved_leaders_json` (`JSONB`). See `db/supabase/001_supabase_schema.sql`.
- **Changes not reflected on Vercel:** Verify `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `AUTH_SECRET` are set in Vercel Environment Variables and the production branch (`main`) is linked to `FayazShaik16/mst-atlc`.
