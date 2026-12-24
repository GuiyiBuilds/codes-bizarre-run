-- The site's first-party measurement record (owner-accounts.md "Events").
-- Additive only: table and indexes, no deletion trigger. Any cleanup of old
-- rows is a separately authorized job, never a side effect of an insert.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  path        TEXT,
  props       TEXT,
  occurred_at TEXT NOT NULL,
  sid         TEXT
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_name ON shipsite_events (name, occurred_at);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_path ON shipsite_events (path, occurred_at);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_sid ON shipsite_events (sid, occurred_at);
