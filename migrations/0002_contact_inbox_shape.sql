CREATE TABLE IF NOT EXISTS shipsite_contact_messages_v2 (
  id TEXT PRIMARY KEY NOT NULL,
  path TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
INSERT OR IGNORE INTO shipsite_contact_messages_v2 (id, path, payload, created_at)
  SELECT id, '/contact/', json_object('email', IFNULL(email, ''), 'message', message),
    CASE WHEN typeof(created_at) = 'integer' THEN datetime(created_at, 'unixepoch') ELSE created_at END
  FROM shipsite_contact_messages;
DROP TABLE IF EXISTS shipsite_contact_messages;
ALTER TABLE shipsite_contact_messages_v2 RENAME TO shipsite_contact_messages;
CREATE INDEX IF NOT EXISTS site_contact_created ON shipsite_contact_messages(created_at, id);
