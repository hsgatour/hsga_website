-- Handicap indexes members enter themselves. They extend the official per-event
-- numbers kept in src/lib/members.ts and feed the chart on the members page.
CREATE TABLE handicap_entries (
  id          serial PRIMARY KEY,
  member_slug text NOT NULL,
  value       numeric(3,1) NOT NULL CHECK (value >= 0 AND value <= 54),
  recorded_on date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  created_by  integer REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX handicap_entries_member ON handicap_entries(member_slug, recorded_on);
