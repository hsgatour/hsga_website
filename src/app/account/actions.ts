"use server";

import { redirect } from "next/navigation";
import { checkPassword, logOut, passwordProblem, requireUser, setPassword } from "@/lib/auth";
import type { FormState } from "@/components/forms/Form";

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  if (!(await checkPassword(user.id, current))) return { error: "Your current password is wrong." };
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  if (next !== confirm) return { error: "The new passwords don’t match." };
  if (next === current) return { error: "Pick a password different from the current one." };

  await setPassword(user.id, next, { keepCurrent: true });
  return { message: "Password changed. You’re logged out everywhere else." };
}

export async function logoutAction() {
  await logOut();
  redirect("/login");
}
