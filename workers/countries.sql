-- One presence flag per country or territory. No person, time, page or total.
CREATE TABLE IF NOT EXISTS countries (
  code TEXT PRIMARY KEY CHECK (code GLOB '[A-Z][A-Z]')
) WITHOUT ROWID;

-- Lovable Analytics, Countries, last 90 days checked 26 December 2026.
INSERT OR IGNORE INTO countries (code) VALUES ('CH'), ('CL'), ('US');
