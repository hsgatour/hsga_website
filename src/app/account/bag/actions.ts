"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/Form";
import { requireUser } from "@/lib/auth";
import { parseClubs } from "@/lib/clubs";
import { members } from "@/lib/members";
import { bagOwner, deleteBag, saveBag, updateBag } from "@/lib/profiles";

function readClubs(form: FormData) {
  let input: unknown;
  try {
    input = JSON.parse(String(form.get("clubs") ?? "[]"));
  } catch {
    return { error: "Something went wrong reading the bag." };
  }
  return parseClubs(input);
}

function refresh() {
  revalidatePath("/members");
  revalidatePath("/account/bag");
}

export async function saveBagAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const slug = String(form.get("member") ?? "");
  if (!members.some((m) => m.slug === slug)) return { error: "Unknown member." };
  if (slug !== user.member_slug && !user.is_admin) return { error: "You can only edit your own bag." };

  const parsed = readClubs(form);
  if ("error" in parsed) return { error: parsed.error };

  // The Association plays in Iowa, so "today" is Iowa's today.
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
  await saveBag(slug, parsed.clubs, user.id, today);
  refresh();
  return { message: `Bag saved for ${today}. Saving again today updates the same snapshot.` };
}

/**
 * Finds the saved bag named in the form and checks the logged-in member may change it:
 * their own bags, or anyone's for an admin. The owner comes from the database, never the form.
 */
async function bagYouCanChange(form: FormData) {
  const user = await requireUser();
  const id = Number(form.get("bag"));
  if (!Number.isInteger(id) || id <= 0) return { error: "Something went wrong finding that bag." };
  const owner = await bagOwner(id);
  if (!owner) return { error: "That bag has already been deleted. Refresh the page." };
  if (owner !== user.member_slug && !user.is_admin) return { error: "You can only change your own bags." };
  return { user, id };
}

export async function updatePastBagAction(_: FormState, form: FormData): Promise<FormState> {
  const found = await bagYouCanChange(form);
  if ("error" in found) return { error: found.error };

  const parsed = readClubs(form);
  if ("error" in parsed) return { error: parsed.error };
  if (parsed.clubs.length === 0) return { error: "A saved bag needs at least one club. To remove it, delete it instead." };

  await updateBag(found.id, parsed.clubs, found.user.id);
  refresh();
  return { message: "Changes saved. The bag keeps its original date." };
}

export async function deletePastBagAction(_: FormState, form: FormData): Promise<FormState> {
  const found = await bagYouCanChange(form);
  if ("error" in found) return { error: found.error };

  await deleteBag(found.id);
  refresh();
  return { message: "Bag deleted." };
}
