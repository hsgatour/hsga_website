"use client";

import { useActionState } from "react";
import { Field, SubmitButton } from "@/components/forms/Form";
import { createUserAction, deleteUserAction, resetPasswordAction, type IssuedState } from "./actions";

/** Shows a freshly issued temporary password once, ready to send to the member. */
function Issued({ state }: { state: IssuedState }) {
  if (state?.error) {
    return (
      <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-fg">
        {state.error}
      </p>
    );
  }
  if (!state?.password) return null;
  return (
    <div role="status" className="rounded-lg border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-fg">
      Send this to <strong>{state.username}</strong>. It’s shown only once, and they’ll pick their own after logging in:
      <code className="mt-2 block select-all rounded bg-surface px-3 py-2 font-mono text-base">{state.password}</code>
    </div>
  );
}

export function CreateUserForm({ members }: { members: { slug: string; name: string }[] }) {
  const [state, action, pending] = useActionState(createUserAction, undefined);
  return (
    <form action={action} className="space-y-6">
      <Field label="Username" name="username" autoCapitalize="none" spellCheck={false} placeholder="e.g. steve" required />
      <label className="block">
        <span className="eyebrow">Member</span>
        <select
          name="member"
          defaultValue=""
          className="mt-2 block w-full rounded-lg border border-line bg-surface px-4 py-3 text-base text-fg outline-none focus:border-gold"
        >
          <option value="">Not linked to a member</option>
          {members.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-3 text-sm text-fg-soft">
        <input type="checkbox" name="admin" className="h-4 w-4 accent-[var(--gold)]" /> Admin (can manage logins)
      </label>
      <Issued state={state} />
      <SubmitButton pending={pending}>Create login</SubmitButton>
    </form>
  );
}

export function ResetPasswordButton({ id }: { id: number }) {
  const [state, action, pending] = useActionState(resetPasswordAction, undefined);
  return (
    <div className="space-y-3">
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <button type="submit" disabled={pending} className="eyebrow underline-offset-4 hover:underline disabled:opacity-50">
          {pending ? "Resetting…" : "Reset password"}
        </button>
      </form>
      <Issued state={state} />
    </div>
  );
}

export function DeleteUserButton({ id, username }: { id: number; username: string }) {
  return (
    <form
      action={deleteUserAction}
      onSubmit={(e) => {
        if (!confirm(`Delete the login “${username}”? Their profile data goes with it.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="eyebrow text-red-600! underline-offset-4 hover:underline">
        Delete
      </button>
    </form>
  );
}
