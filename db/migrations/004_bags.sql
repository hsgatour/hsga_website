-- What's in each member's bag. Every save is a dated snapshot, so old bags stay viewable.
-- clubs is a JSON array of { type, make, model, loft }, at most 14.
CREATE TABLE bags (
  id          serial PRIMARY KEY,
  member_slug text NOT NULL,
  saved_on    date NOT NULL DEFAULT current_date,
  clubs       jsonb NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  created_by  integer REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX bags_member ON bags(member_slug, saved_on);
