-- Member logins: one account per person, sessions held server-side,
-- and a log of failed attempts so password guessing gets cut off.

CREATE TABLE users (
  id                   serial PRIMARY KEY,
  username             text NOT NULL UNIQUE,
  member_slug          text UNIQUE,            -- links to src/lib/members.ts; null for non-members
  password_hash        text NOT NULL,
  is_admin             boolean NOT NULL DEFAULT false,
  must_change_password boolean NOT NULL DEFAULT true,
  created_at           timestamptz NOT NULL DEFAULT now(),
  last_login_at        timestamptz
);

CREATE TABLE sessions (
  token_hash text PRIMARY KEY,                 -- sha256 of the cookie value; the raw token is never stored
  user_id    integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_id ON sessions(user_id);

CREATE TABLE login_failures (
  id       serial PRIMARY KEY,
  username text NOT NULL,
  ip       text,
  at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX login_failures_username_at ON login_failures(username, at);
CREATE INDEX login_failures_ip_at ON login_failures(ip, at);
