-- Picking the course for the next event. Members nominate courses they found on the
-- /tour/courses map, then everyone gets one vote per poll (and can change it while it is open).
-- Course details are copied from OpenStreetMap when nominated, so the ballot never depends on the map service.

CREATE TABLE course_polls (
  id         serial PRIMARY KEY,
  title      text NOT NULL,
  is_open    boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  closed_at  timestamptz
);
-- At most one poll is open at a time.
CREATE UNIQUE INDEX course_polls_one_open ON course_polls(is_open) WHERE is_open;

CREATE TABLE course_nominations (
  id           serial PRIMARY KEY,
  poll_id      integer NOT NULL REFERENCES course_polls(id) ON DELETE CASCADE,
  osm_key      text NOT NULL,              -- OpenStreetMap element, e.g. "way/123456"
  name         text NOT NULL,
  locality     text,
  lat          double precision NOT NULL,
  lon          double precision NOT NULL,
  holes        integer,
  website      text,
  note         text,
  nominated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (poll_id, osm_key)
);

CREATE TABLE course_votes (
  poll_id       integer NOT NULL REFERENCES course_polls(id) ON DELETE CASCADE,
  user_id       integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nomination_id integer NOT NULL REFERENCES course_nominations(id) ON DELETE CASCADE,
  voted_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (poll_id, user_id)
);
CREATE INDEX course_votes_nomination ON course_votes(nomination_id);

INSERT INTO course_polls (title) VALUES ('The next HSGA event');
