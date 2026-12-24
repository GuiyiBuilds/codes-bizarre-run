CREATE TABLE IF NOT EXISTS shipsite_contact_messages (id TEXT PRIMARY KEY NOT NULL,email TEXT,message TEXT NOT NULL,created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS site_contact_created ON shipsite_contact_messages(created_at,id);
CREATE TABLE IF NOT EXISTS auth_oauth_states (state_hash TEXT PRIMARY KEY NOT NULL,browser_binding_hash TEXT NOT NULL,code_verifier TEXT NOT NULL,expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS oauth_expiry ON auth_oauth_states(expires_at);
CREATE TABLE IF NOT EXISTS auth_sessions (token_hash TEXT PRIMARY KEY NOT NULL,google_sub TEXT NOT NULL,expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS session_expiry ON auth_sessions(expires_at);
CREATE TABLE IF NOT EXISTS site_rate_limits (scope TEXT NOT NULL,subject_hash TEXT NOT NULL,window_start INTEGER NOT NULL,count INTEGER NOT NULL,expires_at INTEGER NOT NULL,PRIMARY KEY(scope,subject_hash,window_start));
CREATE INDEX IF NOT EXISTS limits_expiry ON site_rate_limits(expires_at);
CREATE TABLE IF NOT EXISTS site_internal_settings (key TEXT PRIMARY KEY NOT NULL,value TEXT NOT NULL);
