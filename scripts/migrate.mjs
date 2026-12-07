// Runs before `next build`. Applies any new db/migrations/*.sql files in order,
// then creates the first admin account if there is none yet.
// Without a database URL (e.g. the GitHub CI build) it does nothing.
import { readdirSync, readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const url = process.env.DATABASE_URL ?? process.env.STORAGE_URL;
if (!url) {
  console.log("migrate: no DATABASE_URL, skipping");
  process.exit(0);
}
const sql = neon(url);

await sql`CREATE TABLE IF NOT EXISTS schema_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
)`;
const applied = new Set((await sql`SELECT name FROM schema_migrations`).map((r) => r.name));

for (const file of readdirSync("db/migrations").filter((f) => f.endsWith(".sql")).sort()) {
  if (applied.has(file)) continue;
  const text = readFileSync(`db/migrations/${file}`, "utf8");
  const statements = text
    .split(/;\s*$/m)
    .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
    .filter(Boolean);
  await sql.transaction([
    ...statements.map((s) => sql.query(s)),
    sql`INSERT INTO schema_migrations (name) VALUES (${file})`,
  ]);
  console.log(`migrate: applied ${file}`);
}

// First admin. Set ADMIN_BOOTSTRAP_PASSWORD in Vercel once; it is only used while
// no admin exists, and the account must pick a new password on first login.
const bootstrap = process.env.ADMIN_BOOTSTRAP_PASSWORD;
const [{ admins }] = await sql`SELECT count(*)::int AS admins FROM users WHERE is_admin`;
if (admins === 0 && bootstrap) {
  const username = (process.env.ADMIN_BOOTSTRAP_USERNAME ?? "michal").toLowerCase();
  const memberSlug = process.env.ADMIN_BOOTSTRAP_MEMBER ?? "michal-brzus";
  const hash = await bcrypt.hash(bootstrap, 12);
  await sql`INSERT INTO users (username, member_slug, password_hash, is_admin, must_change_password)
            VALUES (${username}, ${memberSlug}, ${hash}, true, true)
            ON CONFLICT (username) DO UPDATE SET is_admin = true`;
  console.log(`migrate: created admin account "${username}"`);
} else if (admins === 0) {
  console.log("migrate: no admin yet; set ADMIN_BOOTSTRAP_PASSWORD to create one");
}
