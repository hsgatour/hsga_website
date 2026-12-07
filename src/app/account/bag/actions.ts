"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/Form";
import { requireUser } from "@/lib/auth";
import { parseClubs } from "@/lib/clubs";
import { members } from "@/lib/members";
import { saveBag } from "@/lib/profiles";

export async function saveBagAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const slug = String(form.get("member") ?? "");
  if (!members.some((m) => m.slug === slug)) return { error: "Unknown member." };
  if (slug !== user.member_slug && !user.is_admin) return { error: "You can only edit your own bag." };

  let input: unknown;
  try {
    input = JSON.parse(String(form.get("clubs") ?? "[]"));
  } catch {
    return { error: "Something went wrong reading the bag." };
  }
  const parsed = parseClubs(input);
  if ("error" in parsed) return { error: parsed.error };

  // The Association plays in Iowa, so "today" is Iowa's today.
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
  await saveBag(slug, parsed.clubs, user.id, today);
  revalidatePath("/members");
  revalidatePath("/account/bag");
  return { message: `Bag saved for ${today}. Saving again today updates the same snapshot.` };
}
