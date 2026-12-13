// Runs before `next build`. Applies any new db/migrations/*.sql files in order,
// then creates the first admin account if there is none yet.
// Without a database URL (e.g. the GitHub CI build) it does nothing.
import { createHash } from "node:crypto";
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

// Admin recovery. ADMIN_BOOTSTRAP_PASSWORD (set in Vercel) creates the admin account on the
// first build, and whenever its value is changed the next build resets that account to it
// The admin chose this value, so it is not a temporary password and no change is asked for.
// Leaving it unchanged does nothing.
const bootstrap = process.env.ADMIN_BOOTSTRAP_PASSWORD;
if (bootstrap) {
  await sql`CREATE TABLE IF NOT EXISTS app_settings (key text PRIMARY KEY, value text NOT NULL)`;
  const fingerprint = createHash("sha256").update(`hsga-admin:${bootstrap}`).digest("hex");
  const [last] = await sql`SELECT value FROM app_settings WHERE key = 'admin_bootstrap'`;
  if (last?.value !== fingerprint) {
    const username = (process.env.ADMIN_BOOTSTRAP_USERNAME ?? "michal").toLowerCase();
    const memberSlug = process.env.ADMIN_BOOTSTRAP_MEMBER ?? "michal-brzus";
    const hash = await bcrypt.hash(bootstrap, 12);
    const [user] = await sql`
      INSERT INTO users (username, member_slug, password_hash, is_admin, must_change_password)
      VALUES (${username}, ${memberSlug}, ${hash}, true, false)
      ON CONFLICT (username) DO UPDATE
        SET password_hash = EXCLUDED.password_hash, is_admin = true, must_change_password = false
      RETURNING id`;
    await sql`DELETE FROM sessions WHERE user_id = ${user.id}`;
    await sql`DELETE FROM login_failures WHERE username = ${username}`;
    await sql`DELETE FROM login_lockouts WHERE username = ${username}`;
    await sql`INSERT INTO app_settings (key, value) VALUES ('admin_bootstrap', ${fingerprint})
              ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
    console.log(`migrate: admin "${username}" set from ADMIN_BOOTSTRAP_PASSWORD`);
  } else {
    // Databases set up before this rule still flag the admin's password as temporary.
    await sql`UPDATE users SET must_change_password = false
              WHERE username = ${(process.env.ADMIN_BOOTSTRAP_USERNAME ?? "michal").toLowerCase()}`;
  }
}
