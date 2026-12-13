-- Account lockout: after 5 wrong passwords for a login, that login is shut for 12 hours.
-- Keyed on the username text (not users.id) so a name with no account behaves the same way.
-- An admin password reset, or the Unlock button on /admin, removes the row early.

CREATE TABLE login_lockouts (
  username     text PRIMARY KEY,
  locked_at    timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz NOT NULL
);
