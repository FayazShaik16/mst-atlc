-- MST-ATLC Approved Leader Sync (Migration 004)

ALTER TABLE geo_districts ADD COLUMN approved_leader_name TEXT DEFAULT '';
ALTER TABLE geo_districts ADD COLUMN approved_leaders_json TEXT DEFAULT '[]';
