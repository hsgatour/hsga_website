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
const MAX_FAILS_PER_USER = 5;
const MAX_FAILS_PER_IP = 20;
const LOCKOUT_MINUTES = 15;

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

export async function logIn(rawUsername: string, password: string): Promise<LoginResult> {
  const sql = db();
  const username = normalizeUsername(rawUsername);
  const ip = await clientIp();

  const [{ by_user, by_ip }] = (await sql`
    SELECT
      count(*) FILTER (WHERE username = ${username})::int AS by_user,
      count(*) FILTER (WHERE ip = ${ip})::int AS by_ip
    FROM login_failures
    WHERE at > now() - make_interval(mins => ${LOCKOUT_MINUTES})
  `) as { by_user: number; by_ip: number }[];
  if (by_user >= MAX_FAILS_PER_USER || (ip && by_ip >= MAX_FAILS_PER_IP)) {
    return { ok: false, error: `Too many attempts. Try again in ${LOCKOUT_MINUTES} minutes.` };
  }

  const [row] = (await sql`
    SELECT id, username, member_slug, is_admin, must_change_password, password_hash
    FROM users WHERE username = ${username}
  `) as (User & { password_hash: string })[];
  const match = await bcrypt.compare(password, row?.password_hash ?? (await getDummyHash()));

  if (!row || !match) {
    await sql`INSERT INTO login_failures (username, ip) VALUES (${username}, ${ip})`;
    await sql`DELETE FROM login_failures WHERE at < now() - interval '1 day'`;
    return { ok: false, error: "Wrong password." };
  }

  await sql`DELETE FROM login_failures WHERE username = ${username}`;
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
  await sql`UPDATE users SET password_hash = ${await hashPassword(password)}, must_change_password = ${mustChange}
            WHERE id = ${userId}`;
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
