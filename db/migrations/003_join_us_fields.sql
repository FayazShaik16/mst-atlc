-- MST-ATLC Join Us Extended Fields (Migration 003)

ALTER TABLE interest_submissions ADD COLUMN email TEXT DEFAULT '';
ALTER TABLE interest_submissions ADD COLUMN district TEXT DEFAULT '';
ALTER TABLE interest_submissions ADD COLUMN mandal TEXT DEFAULT '';
ALTER TABLE interest_submissions ADD COLUMN preferred_language TEXT DEFAULT 'en';
