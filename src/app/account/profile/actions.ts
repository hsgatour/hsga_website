"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/Form";
import { requireUser } from "@/lib/auth";
import { members } from "@/lib/members";
import { LIMITS, saveProfile } from "@/lib/profiles";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").replace(/\s+/g, " ").trim();

export async function saveProfileAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const slug = String(form.get("member") ?? "");
  if (!members.some((m) => m.slug === slug)) return { error: "Unknown member." };
  if (slug !== user.member_slug && !user.is_admin) return { error: "You can only edit your own profile." };

  const nickname = text(form, "nickname");
  const hometown = text(form, "hometown");
  const bio = String(form.get("bio") ?? "").trim();
  const signatures = Array.from({ length: LIMITS.signatures }, (_, i) => text(form, `signature${i}`)).filter(Boolean);

  if (!nickname) return { error: "Every member needs a nickname." };
  if (nickname.length > LIMITS.nickname) return { error: `Keep the nickname under ${LIMITS.nickname} characters.` };
  if (hometown.length > LIMITS.hometown) return { error: `Keep the hometown under ${LIMITS.hometown} characters.` };
  if (!bio) return { error: "The bio can’t be empty." };
  if (bio.length > LIMITS.bio) return { error: `Keep the bio under ${LIMITS.bio} characters.` };
  if (signatures.some((s) => s.length > LIMITS.signature)) {
    return { error: `Keep each signature under ${LIMITS.signature} characters.` };
  }

  await saveProfile(slug, { nickname, hometown: hometown || undefined, bio, signatures }, user.id);
  revalidatePath("/members");
  return { message: "Saved. The members page is updated." };
}
