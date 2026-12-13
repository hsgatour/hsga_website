"use server";

import { revalidatePath } from "next/cache";
import {
  clearLockout,
  hashPassword,
  requireAdmin,
  setPassword,
  temporaryPassword,
} from "@/lib/auth";
import { db } from "@/lib/db";
import { members } from "@/lib/members";

export type IssuedState = { error?: string; username?: string; password?: string } | undefined;

export async function createUserAction(_: IssuedState, form: FormData): Promise<IssuedState> {
  await requireAdmin();
  const memberSlug = String(form.get("member") ?? "");
  const member = members.find((m) => m.slug === memberSlug);
  if (!member) return { error: "Pick a member." };
  const username = memberSlug; // internal only; people log in by picking their name
  const isAdmin = form.get("admin") === "on";


  const sql = db();
  const taken = (await sql`
    SELECT username, member_slug FROM users WHERE username = ${username} OR member_slug = ${memberSlug}
  `) as { username: string; member_slug: string | null }[];
  if (taken.length) return { error: `${member.name} already has a login.` };

  const password = temporaryPassword();
  await sql`INSERT INTO users (username, member_slug, password_hash, is_admin, must_change_password)
            VALUES (${username}, ${memberSlug}, ${await hashPassword(password)}, ${isAdmin}, true)`;
  revalidatePath("/admin");
  return { username: member.name, password };
}

export async function resetPasswordAction(_: IssuedState, form: FormData): Promise<IssuedState> {
  await requireAdmin();
  const id = Number(form.get("id"));
  const [row] = (await db()`SELECT username, member_slug FROM users WHERE id = ${id}`) as {
    username: string;
    member_slug: string | null;
  }[];
  if (!row) return { error: "No such login." };
  const password = temporaryPassword();
  await setPassword(id, password, { mustChange: true });
  revalidatePath("/admin");
  return { username: members.find((m) => m.slug === row.member_slug)?.name ?? row.username, password };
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

export async function unlockAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const [row] = (await db()`SELECT username FROM users WHERE id = ${id}`) as { username: string }[];
  if (row) await clearLockout(row.username);
  revalidatePath("/admin");
}
