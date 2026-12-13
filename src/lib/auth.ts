// Member logins: bcrypt-hashed passwords, random session tokens in an httpOnly cookie
// (only their sha256 is stored), and a cut-off after repeated failed attempts.
import { createHash, randomBytes, randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

export type User = {
  id: number;
  username: string;
  member_slug: string | null;
  is_admin: boolean;
  must_change_password: boolean;
};

const COOKIE = "hsga_session";
// Readable by the browser so the header can show "My Profile" without making every page dynamic.
// It only says "someone logged in here"; the httpOnly session cookie is what grants access.
export const LOGGED_IN_HINT = "hsga_in";
const SESSION_DAYS = 60;
// 5 wrong passwords for one login within 12 hours shuts that login for 12 hours.
// The count and the lock live in the database, so every server instance sees them.
export const MAX_FAILS_PER_USER = 5;
export const ACCOUNT_LOCK_HOURS = 12;
// Separately, one address guessing across many logins is slowed down for 15 minutes.
const MAX_FAILS_PER_IP = 20;
const IP_LOCK_MINUTES = 15;

export const PASSWORD_MIN = 8;
// bcrypt ignores everything past 72 bytes, so refuse longer passwords rather than silently truncate.
export const PASSWORD_MAX = 72;

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export function normalizeUsername(raw: string) {
  return raw.trim().toLowerCase();
}

export function validUsername(username: string) {
  return /^[a-z0-9._-]{2,32}$/.test(username);
}

export function passwordProblem(password: string): string | null {
  if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
  if (Buffer.byteLength(password) > PASSWORD_MAX) return `Use at most ${PASSWORD_MAX} characters.`;
  return null;
}

export const hashPassword = (password: string) => bcrypt.hash(password, 12);

/** A readable one-time password such as "k7mq-x4tp-9hwe". */
export function temporaryPassword() {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const group = () => Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join("");
  return `${group()}-${group()}-${group()}`;
}

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
}

// Compared against when the username doesn't exist, so a miss takes as long as a wrong password.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= bcrypt.hash("not-a-real-password", 12));

export type LoginResult = { ok: true; user: User } | { ok: false; error: string };

/** "11 hours 40 minutes", "25 minutes", "1 minute". */
export function timeLeft(until: Date, now = new Date()) {
  const mins = Math.max(1, Math.ceil((until.getTime() - now.getTime()) / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const part = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  if (!h) return part(m, "minute");
  return m ? `${part(h, "hour")} ${part(m, "minute")}` : part(h, "hour");
}

const lockedMessage = (until: Date) =>
  `This account is locked after ${MAX_FAILS_PER_USER} wrong passwords. ` +
  `Try again in ${timeLeft(until)}, or ask an admin to reset your password.`;

/** When the login is locked until, or null if it isn't locked now. */
export async function accountLockedUntil(username: string): Promise<Date | null> {
  const [row] = (await db()`
    SELECT locked_until FROM login_lockouts WHERE username = ${username} AND locked_until > now()
  `) as { locked_until: string | Date }[];
  return row ? new Date(row.locked_until) : null;
}

/** Lifts a lock and forgets earlier wrong passwords for the login (admin reset or unlock). */
export async function clearLockout(username: string) {
  const sql = db();
  await sql`DELETE FROM login_lockouts WHERE username = ${username}`;
  await sql`DELETE FROM login_failures WHERE username = ${username}`;
}

export async function logIn(rawUsername: string, password: string): Promise<LoginResult> {
  const sql = db();
  const username = normalizeUsername(rawUsername);
  const ip = await clientIp();

  // A locked login is refused before the password is even checked, right or wrong,
  // and these attempts don't count or extend the lock.
  const lockedUntil = await accountLockedUntil(username);
  if (lockedUntil) return { ok: false, error: lockedMessage(lockedUntil) };

  if (ip) {
    const [{ by_ip }] = (await sql`
      SELECT count(*)::int AS by_ip FROM login_failures
      WHERE ip = ${ip} AND at > now() - make_interval(mins => ${IP_LOCK_MINUTES})
    `) as { by_ip: number }[];
    if (by_ip >= MAX_FAILS_PER_IP) {
      return { ok: false, error: `Too many attempts from this connection. Try again in ${IP_LOCK_MINUTES} minutes.` };
    }
  }

  const [row] = (await sql`
    SELECT id, username, member_slug, is_admin, must_change_password, password_hash
    FROM users WHERE username = ${username}
  `) as (User & { password_hash: string })[];
  const match = await bcrypt.compare(password, row?.password_hash ?? (await getDummyHash()));

  if (!row || !match) {
    await sql`INSERT INTO login_failures (username, ip) VALUES (${username}, ${ip})`;
    const [{ fails }] = (await sql`
      SELECT count(*)::int AS fails FROM login_failures
      WHERE username = ${username} AND at > now() - make_interval(hours => ${ACCOUNT_LOCK_HOURS})
    `) as { fails: number }[];

    if (fails >= MAX_FAILS_PER_USER) {
      // Start the lock. If another attempt locked it a moment ago, keep that lock as it is.
      await sql`
        INSERT INTO login_lockouts (username, locked_until)
        VALUES (${username}, now() + make_interval(hours => ${ACCOUNT_LOCK_HOURS}))
        ON CONFLICT (username) DO UPDATE
          SET locked_at = now(), locked_until = EXCLUDED.locked_until
          WHERE login_lockouts.locked_until <= now()
      `;
      // No attempts are recorded during the lock, so when it ends these 5 are older than
      // the 12-hour window and the count starts over.
      await sql`DELETE FROM login_failures WHERE at < now() - interval '1 day'`;
      await sql`DELETE FROM login_lockouts WHERE locked_until < now() - interval '30 days'`;
      const until = (await accountLockedUntil(username)) ?? new Date(Date.now() + ACCOUNT_LOCK_HOURS * 3600_000);
      return { ok: false, error: lockedMessage(until) };
    }

    await sql`DELETE FROM login_failures WHERE at < now() - interval '1 day'`;
    const left = MAX_FAILS_PER_USER - fails;
    return {
      ok: false,
      error: `Wrong password. ${left} ${left === 1 ? "try" : "tries"} left before this account is locked for ${ACCOUNT_LOCK_HOURS} hours.`,
    };
  }

  await sql`DELETE FROM login_failures WHERE username = ${username}`;
  await sql`DELETE FROM login_lockouts WHERE username = ${username}`;
  await sql`UPDATE users SET last_login_at = now() WHERE id = ${row.id}`;
  await startSession(row.id);
  return {
    ok: true,
    user: {
      id: row.id,
      username: row.username,
      member_slug: row.member_slug,
      is_admin: row.is_admin,
      must_change_password: row.must_change_password,
    },
  };
}

async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db()`INSERT INTO sessions (token_hash, user_id, expires_at)
             VALUES (${sha256(token)}, ${userId}, ${expires.toISOString()})`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
  (await cookies()).set(LOGGED_IN_HINT, "1", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function logOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db()`DELETE FROM sessions WHERE token_hash = ${sha256(token)}`;
  jar.delete(COOKIE);
  jar.delete(LOGGED_IN_HINT);
}

/** The logged-in user, or null. Cached per request. */
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [user] = (await db()`
    SELECT u.id, u.username, u.member_slug, u.is_admin, u.must_change_password
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${sha256(token)} AND s.expires_at > now()
  `) as User[];
  return user ?? null;
});

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!user.is_admin) redirect("/account");
  return user;
}

/** Sets a new password. Ends the user's sessions, except the current one when `keepCurrent` is set. */
export async function setPassword(userId: number, password: string, { mustChange = false, keepCurrent = false } = {}) {
  const sql = db();
  const [user] = (await sql`
    UPDATE users SET password_hash = ${await hashPassword(password)}, must_change_password = ${mustChange}
    WHERE id = ${userId} RETURNING username
  `) as { username: string }[];
  // A new password lifts any lockout, so an admin reset gets a locked-out member back in.
  if (user) await clearLockout(user.username);
  const token = keepCurrent ? (await cookies()).get(COOKIE)?.value : undefined;
  if (token) {
    await sql`DELETE FROM sessions WHERE user_id = ${userId} AND token_hash <> ${sha256(token)}`;
  } else {
    await sql`DELETE FROM sessions WHERE user_id = ${userId}`;
  }
}

export async function checkPassword(userId: number, password: string) {
  const [row] = (await db()`SELECT password_hash FROM users WHERE id = ${userId}`) as { password_hash: string }[];
  return !!row && (await bcrypt.compare(password, row.password_hash));
}
