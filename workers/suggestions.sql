-- Private editorial queue. Separate from the reader map and from all published records.
CREATE TABLE IF NOT EXISTS suggestions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  source TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL CHECK (language IN ('es', 'en')),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','declined')),
  reviewed_at INTEGER,
  UNIQUE (name COLLATE NOCASE, country COLLATE NOCASE, source)
);
CREATE INDEX IF NOT EXISTS suggestions_recent ON suggestions(created_at);
CREATE INDEX IF NOT EXISTS suggestions_queue ON suggestions(status, created_at);
