CREATE TABLE researcher_session (
  token_hash text PRIMARY KEY CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  researcher_id uuid NOT NULL REFERENCES researcher(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE INDEX researcher_session_expiry_idx ON researcher_session(expires_at);
