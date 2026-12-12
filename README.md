# MST-ATLC — MST AP & Telangana Leadership Council

Official web platform for the **MST AP & Telangana Leadership Council (MST-ATLC)** (*MST Leadership Connect – Get Together*), built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, and Supabase (with local SQLite fallback).

## Key Features

- **Public Bilingual Website (`EN | తెలుగు`)**: Mobile-first landing page (`/`), interactive geographical maps (`/maps`), searchable statewide district & mandal directory (`/directory`), and dedicated Expression of Interest portal (`/join-us`).
- **Interactive GeoJSON Maps & Dynamic Leader Sync**: D3-geo vector maps for all 61 districts across Andhra Pradesh (28) and Telangana (33), dynamically displaying approved district and mandal leaders on hover and in detail sheets.
- **Admin Dashboard (`/admin`)**: Role-based authenticated panel for managing content, retreat details, leadership matrix (add/delete district & place leaders), expression-of-interest submissions (including one-click **Accept & Sync to Website Map**), media, and administrators. See [ADMIN_README.md](./ADMIN_README.md) for the complete admin guide.

## Project Structure

```text
├── db/
│   ├── migrations/          # Local SQLite schema & incremental migrations
│   └── supabase/            # Supabase PostgreSQL schema & RLS policies
├── public/
│   └── images/              # Static brand assets (mst-logo.png)
├── scripts/
│   ├── check-i18n.mjs       # EN/TE dictionary key parity check
│   ├── generate-mandal-te.mjs
│   ├── seed-admin.mjs       # Local SQLite admin seeding
│   └── seed-supabase.mjs    # Supabase initial data seeding
└── src/
    ├── app/                 # Next.js App Router pages, metadata, and API routes
    ├── components/          # Public UI & Admin Panel components
    ├── data/                # Static content, GeoJSON boundaries, and Telugu data
    ├── lib/                 # Auth, DB, Supabase client, i18n, and geo helpers
    └── types/               # TypeScript declarations
```

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your values:

   - `SUPABASE_URL` — Supabase project URL (optional locally; falls back to SQLite if omitted)
   - `SUPABASE_SERVICE_ROLE_KEY` — Supabase `service_role` key (server-side only)
   - `AUTH_SECRET` — Strong random secret for signing admin session cookies
   - `NEXT_PUBLIC_SITE_URL` — Canonical deployment URL (e.g. `https://mst-atlc.vercel.app`)

3. **Run development server**

   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint across the codebase |
| `node scripts/check-i18n.mjs` | Verify 100% EN/TE translation key parity |

## Deployment (Vercel + Supabase)

1. Run `db/supabase/001_supabase_schema.sql` in the **Supabase SQL Editor**.
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`, and `NEXT_PUBLIC_SITE_URL` in **Vercel → Project Settings → Environment Variables**.
3. Connect the `FayazShaik16/mst-atlc` repository (`main` branch) in Vercel for automatic deployments on push.
