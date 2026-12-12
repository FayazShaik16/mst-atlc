-- MST-ATLC Geographical & Leadership Matrix Schema (Migration 002)

CREATE TABLE IF NOT EXISTS geo_districts (
  id TEXT PRIMARY KEY,
  state TEXT NOT NULL CHECK(state IN ('AP', 'TS')),
  zone TEXT NOT NULL,
  zone_te TEXT NOT NULL,
  name TEXT NOT NULL,
  name_te TEXT NOT NULL,
  hq TEXT NOT NULL,
  mandals_json TEXT NOT NULL,
  leader_identified INTEGER NOT NULL DEFAULT 0,
  mandal_leaders_identified INTEGER NOT NULL DEFAULT 0,
  approval_status TEXT NOT NULL DEFAULT 'approved' CHECK(approval_status IN ('draft', 'approved')),
  is_visible INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL,
  updated_by TEXT
);
