"use server";

import { redirect } from "next/navigation";
import { logIn } from "@/lib/auth";
import type { FormState } from "@/components/forms/Form";

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");
  if (!username || !password) return { error: "Pick your name and enter your password." };

  const result = await logIn(username, password);
  if (!result.ok) return { error: result.error };
  redirect("/account");
}
