"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/forms/Form";
import { loginAction } from "./actions";

export function LoginForm({ people }: { people: { username: string; name: string }[] }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="space-y-6">
      <label className="block">
        <span className="eyebrow">Member</span>
        <select
          name="username"
          defaultValue=""
          required
          className="mt-2 block w-full rounded-lg border border-line bg-surface px-4 py-3 text-base text-fg outline-none transition-colors focus:border-gold"
        >
          <option value="" disabled>
            Who are you?
          </option>
          {people.map((p) => (
            <option key={p.username} value={p.username}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Log in</SubmitButton>
    </form>
  );
}
