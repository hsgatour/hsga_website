"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/forms/Form";
import type { EditableFields } from "@/lib/profiles";
import { saveProfileAction } from "./actions";

type Limits = { nickname: number; hometown: number; bio: number; signature: number; signatures: number };

export function ProfileForm({ slug, profile, limits }: { slug: string; profile: EditableFields; limits: Limits }) {
  const [state, action, pending] = useActionState(saveProfileAction, undefined);
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="member" value={slug} />
      <Field label="Nickname" name="nickname" defaultValue={profile.nickname} maxLength={limits.nickname} required />
      <Field label="Hometown" name="hometown" defaultValue={profile.hometown ?? ""} maxLength={limits.hometown} />
      <label className="block">
        <span className="eyebrow">Bio</span>
        <textarea
          name="bio"
          defaultValue={profile.bio}
          maxLength={limits.bio}
          rows={7}
          required
          className="mt-2 block w-full rounded-lg border border-line bg-surface px-4 py-3 text-base leading-relaxed text-fg outline-none transition-colors focus:border-gold"
        />
        <span className="mt-1.5 block text-sm text-muted">Up to {limits.bio} characters.</span>
      </label>
      <fieldset>
        <legend className="eyebrow">Signatures</legend>
        <p className="mt-1.5 text-sm text-muted">The little tags under your bio. Up to {limits.signatures}; leave extras empty.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {Array.from({ length: limits.signatures }, (_, i) => (
            <input
              key={i}
              name={`signature${i}`}
              defaultValue={profile.signatures[i] ?? ""}
              maxLength={limits.signature}
              aria-label={`Signature ${i + 1}`}
              className="block w-full rounded-lg border border-line bg-surface px-4 py-3 text-base text-fg outline-none transition-colors focus:border-gold"
            />
          ))}
        </div>
      </fieldset>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Save profile</SubmitButton>
    </form>
  );
}
