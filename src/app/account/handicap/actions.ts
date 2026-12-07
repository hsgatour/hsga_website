"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/Form";
import { requireUser, type User } from "@/lib/auth";
import { db } from "@/lib/db";
import { members } from "@/lib/members";
import { HANDICAP_MAX } from "@/lib/profiles";

function canEdit(user: User, slug: string) {
  return members.some((m) => m.slug === slug) && (slug === user.member_slug || user.is_admin);
}

export async function addHandicapAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const slug = String(form.get("member") ?? "");
  if (!canEdit(user, slug)) return { error: "You can only edit your own handicap." };

  const raw = String(form.get("value") ?? "").trim();
  const value = Number(raw);
  if (!/^\d{1,2}(\.\d)?$/.test(raw) || value > HANDICAP_MAX) {
    return { error: `Enter an index between 0 and ${HANDICAP_MAX}, with at most one decimal (e.g. 12.4).` };
  }
  const date = String(form.get("date") ?? "");
  const today = new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today || date < "2025-01-01") {
    return { error: "Pick a date between 2025 and today." };
  }

  await db()`INSERT INTO handicap_entries (member_slug, value, recorded_on, created_by)
             VALUES (${slug}, ${value}, ${date}, ${user.id})`;
  revalidatePath("/members");
  revalidatePath("/account/handicap");
  return { message: `Added ${value}. Your chart on the members page is updated.` };
}

export async function deleteHandicapAction(form: FormData) {
  const user = await requireUser();
  const id = Number(form.get("id"));
  const [row] = (await db()`SELECT member_slug FROM handicap_entries WHERE id = ${id}`) as { member_slug: string }[];
  if (!row || !canEdit(user, row.member_slug)) return;
  await db()`DELETE FROM handicap_entries WHERE id = ${id}`;
  revalidatePath("/members");
  revalidatePath("/account/handicap");
}
