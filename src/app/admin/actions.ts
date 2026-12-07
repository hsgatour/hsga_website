"use server";

import { revalidatePath } from "next/cache";
import {
  hashPassword,
  normalizeUsername,
  requireAdmin,
  setPassword,
  temporaryPassword,
  validUsername,
} from "@/lib/auth";
import { db } from "@/lib/db";
import { members } from "@/lib/members";

export type IssuedState = { error?: string; username?: string; password?: string } | undefined;

export async function createUserAction(_: IssuedState, form: FormData): Promise<IssuedState> {
  await requireAdmin();
  const username = normalizeUsername(String(form.get("username") ?? ""));
  const memberSlug = String(form.get("member") ?? "") || null;
  const isAdmin = form.get("admin") === "on";

  if (!validUsername(username)) {
    return { error: "Usernames are 2–32 characters: letters, numbers, dots, dashes or underscores." };
  }
  if (memberSlug && !members.some((m) => m.slug === memberSlug)) return { error: "Unknown member." };

  const sql = db();
  const taken = (await sql`
    SELECT username, member_slug FROM users WHERE username = ${username} OR member_slug = ${memberSlug}
  `) as { username: string; member_slug: string | null }[];
  if (taken.some((t) => t.username === username)) return { error: `“${username}” is already taken.` };
  if (taken.length) return { error: `That member already has a login (“${taken[0].username}”).` };

  const password = temporaryPassword();
  await sql`INSERT INTO users (username, member_slug, password_hash, is_admin, must_change_password)
            VALUES (${username}, ${memberSlug}, ${await hashPassword(password)}, ${isAdmin}, true)`;
  revalidatePath("/admin");
  return { username, password };
}

export async function resetPasswordAction(_: IssuedState, form: FormData): Promise<IssuedState> {
  await requireAdmin();
  const id = Number(form.get("id"));
  const [row] = (await db()`SELECT username FROM users WHERE id = ${id}`) as { username: string }[];
  if (!row) return { error: "No such login." };
  const password = temporaryPassword();
  await setPassword(id, password, { mustChange: true });
  revalidatePath("/admin");
  return { username: row.username, password };
}

export async function deleteUserAction(form: FormData) {
  const admin = await requireAdmin();
  const id = Number(form.get("id"));
  if (id === admin.id) return; // never lock yourself out
  await db()`DELETE FROM users WHERE id = ${id}`;
  revalidatePath("/admin");
}

export async function setAdminAction(form: FormData) {
  const admin = await requireAdmin();
  const id = Number(form.get("id"));
  if (id === admin.id) return; // can't remove your own admin rights
  await db()`UPDATE users SET is_admin = ${form.get("admin") === "true"} WHERE id = ${id}`;
  revalidatePath("/admin");
}
