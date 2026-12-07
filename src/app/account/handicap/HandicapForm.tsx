"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/forms/Form";
import { addHandicapAction } from "./actions";

export function HandicapForm({ slug, today, max }: { slug: string; today: string; max: number }) {
  const [state, action, pending] = useActionState(addHandicapAction, undefined);
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="member" value={slug} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Handicap index" name="value" inputMode="decimal" placeholder="e.g. 12.4" pattern="\d{1,2}(\.\d)?" required />
        <Field label="As of" name="date" type="date" defaultValue={today} min="2025-01-01" max={today} required />
      </div>
      <p className="text-sm text-muted">Your current GHIN index, 0 to {max}. Add a new one whenever it changes.</p>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Add handicap</SubmitButton>
    </form>
  );
}
