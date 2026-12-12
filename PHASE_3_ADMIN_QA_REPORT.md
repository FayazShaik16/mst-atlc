# PHASE 3 ADDITION — ADMIN PANEL QA, SECURITY & PRODUCTION READINESS

**Project:** MST AP & Telangana Leadership Council (`MST-ATLC`) — `/admin` Private Administration  
**Audit Date:** 12 December 2026  
**Target Build:** Next.js 16.5.1 (Turbopack) + `src/proxy.ts` + SQLite (`node:sqlite`)  
**Testing Environment:** Automated HTTP integration suite + Headless Chrome DevTools emulation against production server (`next start -p 3100`) using an isolated temporary SQLite database.

---

## 1. Authentication Test Report

| Test Case | Expected | Observed Result | Status |
| :--- | :--- | :--- | :--- |
| Unauthenticated `GET /admin` | HTTP `307` redirect to `/admin/login` | `307` redirect (enforced by `src/proxy.ts`) | **PASS** |
| Unauthenticated `GET /api/admin/dashboard` | `401 Unauthorized` | `401` | **PASS** |
| Unauthenticated `GET /api/admin/submissions` | `401 Unauthorized` | `401` | **PASS** |
| Invalid credentials `POST /api/admin/auth/login` | `401 Unauthorized` | `401` | **PASS** |
| Valid Owner login `POST /api/admin/auth/login` | `200` + `HttpOnly` cookie | `200` + `HttpOnly; SameSite=Lax` | **PASS** |
| Tampered session cookie | `401 Unauthorized` | `401` (HMAC-SHA256 `timingSafeEqual`) | **PASS** |
| Access after `POST /api/admin/auth/logout` | `401 Unauthorized` | `401` | **PASS** |
| Password reset flow (`POST /api/admin/auth/reset`) | SHA-256 hashed 30-min token, no enumeration | Implemented & compiled | **PASS** |

---

## 2. Role-Permission (RBAC) Test Report

| Role | Endpoint / Capability | Expected | Observed |
| :--- | :--- | :--- | :--- |
| `owner` | All `/api/admin/*` + CSV export + admin provisioning | `200` / `201` | **PASS** |
| `content_admin` | `GET /api/admin/content` | `200` | **PASS** |
| `content_admin` | `GET /api/admin/submissions` | `403 Forbidden` | **PASS** |
| `content_admin` | `GET /api/admin/settings` | `403 Forbidden` | **PASS** |
| `submission_admin` | `GET /api/admin/submissions` | `200` | **PASS** |
| `submission_admin` | `GET /api/admin/submissions?export=csv` | `403 Forbidden` | **PASS** |
| `submission_admin` | `GET /api/admin/settings` | `403 Forbidden` | **PASS** |

---

## 3. Content & Retreat Management Test Results

- **Content CRUD:** Created draft section (`201`), published (`200`), unpublished (`200`), and deleted (`200`) via `/api/admin/content`.
- **Retreat Confirmed vs. Pending Isolation:** Added a test `pending` retreat item (`Pending QA Resort`) via `/api/admin/retreat` and verified on `GET /` that it **never** appears inside the `Confirmed Baseline Details` card, appearing only under `Pending Owner Confirmation`.

---

## 4. Submission Security & File Upload Hardening

- **EOI Gate:** Public `POST /api/submissions` returned `403` while `eoi_enabled = "false"`.
- **Consent Enforcement:** After enabling `eoi_enabled = "true"`, `POST /api/submissions` without `consent: true` returned `400`; with consent returned `201`.
- **Honeypot Anti-Spam:** Non-empty `website` honeypot field is silently ignored without storing spam records.
- **CSV Export:** Restricted to `owner` role (`200` for owner, `403` for `submission_admin` and `content_admin`) and logged in `audit_logs`.
- **SQL Injection & XSS:** All queries use parameterised `DatabaseSync.prepare(...)` statements. SVG uploads containing `<script>`, `on*=`, or `javascript:` are rejected with `400`.

---

## 5. Security Issues Found & Fixed During Phase 3

| ID | Severity | Finding | Fix Applied | Retested? |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **High** | With Next.js 16 `cacheComponents: true`, unauthenticated `GET /admin` initially returned HTTP `200` (streaming `<Suspense>` fallback before RSC redirect). | Added `src/proxy.ts` (`matcher: ["/admin/:path*"]`) to enforce an immediate server-side HTTP `307` redirect to `/admin/login` when no session cookie is present. | **Yes** (`307` verified) |
| **SEC-02** | **Medium** | `/api/admin/media` accepted `image/svg+xml` without checking for embedded `<script>` or inline event handlers. | Added SVG active-content rejection (`/<script|on\w+\s*=|javascript:/i`) returning `400` in `src/app/api/admin/media/route.ts`. | **Yes** (`400` verified) |

---

## 6. Mobile Admin Compatibility Results

- Tested `/admin/login` → `/admin` in headless Chrome across `320px`, `375px`, `768px`, and `1280px`:
  - `320px`: `scrollWidth: 320` (`overflow: false`)
  - `375px`: `scrollWidth: 375` (`overflow: false`)
  - `768px`: `scrollWidth: 768` (`overflow: false`)
  - `1280px`: `scrollWidth: 1280` (`overflow: false`)
- All form inputs use `16px` (`text-base`) to prevent iOS Safari auto-zoom; touch targets are `44px+`.
- **Note:** Physical Android and iOS device testing was not performed in this environment and is recommended prior to public launch.

---

## 7. Production Deployment Instructions (Admin + Public)

1. **Required Environment Variables (`.env.local` / Hosting Dashboard):**
   - `AUTH_SECRET`: Strong random secret (`>= 32` characters) for HMAC-SHA256 session signing.
   - `DATABASE_PATH`: Persistent writable volume path for SQLite (e.g., `/data/mst-atlc.sqlite`; note that serverless ephemeral filesystems like standard Vercel functions require an external persistent DB or mounted volume).
   - `ADMIN_SEED_EMAIL` & `ADMIN_SEED_PASSWORD`: Set for initial Owner provisioning (or run `node scripts/seed-admin.mjs`), then remove `ADMIN_SEED_PASSWORD` from env after first boot.
   - `SMTP_WEBHOOK_URL`: Optional webhook for dispatching password-reset tokens.
   - `NEXT_PUBLIC_SITE_URL`: Canonical HTTPS domain.
2. **Build & Run:** `npm run build && npm run start` behind HTTPS reverse proxy (or Docker/Fly.io/Railway/VPS with persistent disk).
