-- MST-ATLC Supabase PostgreSQL Schema
-- Run this once in your Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'content_admin', 'submission_admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS site_sections (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  draft_json JSONB NOT NULL,
  published_json JSONB,
  status TEXT NOT NULL CHECK (status IN ('published', 'draft', 'unpublished')),
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT
);

CREATE TABLE IF NOT EXISTS retreat_items (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'pending')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interest_submissions (
  id UUID PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  district TEXT DEFAULT '',
  mandal TEXT DEFAULT '',
  preferred_language TEXT DEFAULT 'en',
  mst_rank TEXT DEFAULT '',
  contribution_areas TEXT DEFAULT '',
  motivation TEXT DEFAULT '',
  consent_accepted BOOLEAN NOT NULL,
  consent_timestamp TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('New', 'Under Review', 'Contacted', 'Closed')),
  admin_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leadership_nodes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  role_type TEXT NOT NULL,
  description TEXT NOT NULL,
  items_json JSONB NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS region_cities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('Andhra Pradesh', 'Telangana')),
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  note TEXT NOT NULL,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS geo_districts (
  id TEXT PRIMARY KEY,
  state TEXT NOT NULL CHECK (state IN ('AP', 'TS')),
  zone TEXT NOT NULL,
  zone_te TEXT NOT NULL,
  name TEXT NOT NULL,
  name_te TEXT NOT NULL,
  hq TEXT NOT NULL,
  mandals_json JSONB NOT NULL,
  leader_identified BOOLEAN NOT NULL DEFAULT FALSE,
  mandal_leaders_identified INTEGER NOT NULL DEFAULT 0,
  approved_leader_name TEXT DEFAULT '',
  approved_leaders_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  approval_status TEXT NOT NULL DEFAULT 'approved' CHECK (approval_status IN ('draft', 'approved')),
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT
);

CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('logo', 'gallery', 'banner')),
  file_url TEXT NOT NULL,
  has_permission BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published')),
  uploaded_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on all tables so public anon keys cannot read private PII/admin data
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE retreat_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE interest_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE leadership_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE region_cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE geo_districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Grant full access to server-side service_role (bypasses RLS securely on server only)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
