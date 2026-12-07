-- Member-edited profile fields. A null column means "use the value from src/lib/members.ts".
CREATE TABLE profiles (
  member_slug text PRIMARY KEY,
  nickname    text,
  hometown    text,
  bio         text,
  signatures  text[],
  updated_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  integer REFERENCES users(id) ON DELETE SET NULL
);
