"use client";

import { useActionState, useState } from "react";
import { FormMessage, SubmitButton } from "@/components/forms/Form";
import { CLUB_LIMITS, CLUB_TYPES, isWedge, MAX_CLUBS, nextClubType, sortClubs, type Club, type ClubType } from "@/lib/clubs";
import { saveBagAction, updatePastBagAction } from "./actions";

type Row = Club & { key: number };

const input =
  "block w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-base text-fg outline-none transition-colors focus:border-gold";

/**
 * Edits the current bag (saved as today's snapshot), or, with `bagId`, one saved bag in place
 * (it keeps its date). `onClose` adds a Cancel/Close button for the saved-bag case.
 */
export function BagEditor({
  slug,
  initial,
  bagId,
  onClose,
}: {
  slug: string;
  initial: Club[];
  bagId?: number;
  onClose?: () => void;
}) {
  const [rows, setRows] = useState<Row[]>(() => sortClubs(initial).map((c, i) => ({ ...c, key: i })));
  const [state, action, pending] = useActionState(bagId ? updatePastBagAction : saveBagAction, undefined);

  const update = (key: number, patch: Partial<Club>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const remove = (key: number) => setRows((rs) => rs.filter((r) => r.key !== key));
  const add = () => {
    // Suggest the next club after the last one added that isn't in the bag yet
    // (driver, then 3 wood → 5 wood, skipping a mini driver you don't carry).
    const type = nextClubType(new Set(rows.map((r) => r.type)), rows.at(-1)?.type);
    setRows((rs) => [
      ...rs,
      { key: Math.max(-1, ...rs.map((r) => r.key)) + 1, type, make: "", model: "", loft: "", shaft: "", lie: "", grind: "" },
    ]);
  };

  const clubs: Club[] = rows.map((r) => ({
    type: r.type,
    make: r.make,
    model: r.model,
    loft: r.loft,
    shaft: r.shaft,
    lie: r.lie,
    grind: r.grind,
  }));

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="member" value={slug} />
      {bagId ? <input type="hidden" name="bag" value={bagId} /> : null}
      <input type="hidden" name="clubs" value={JSON.stringify(clubs)} />

      <div className="flex items-baseline justify-between">
        <p className="eyebrow">Clubs</p>
        <p className={`font-serif text-2xl ${rows.length === MAX_CLUBS ? "text-gold-deep" : "text-fg"}`}>
          {rows.length} <span className="text-base text-muted">/ {MAX_CLUBS}</span>
        </p>
      </div>

      {rows.length === 0 ? <p className="text-sm text-muted">The bag is empty. Add your first club.</p> : null}

      <ul className="space-y-4">
        {rows.map((r, i) => (
          <li key={r.key} className="rounded-xl border border-line p-4">
            <div className="flex items-center gap-3">
              <select
                aria-label={`Club ${i + 1} type`}
                value={r.type}
                onChange={(e) => update(r.key, { type: e.target.value as ClubType })}
                className={`${input} font-semibold`}
              >
                {CLUB_TYPES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => remove(r.key)}
                className="eyebrow shrink-0 underline-offset-4 hover:underline"
                aria-label={`Remove club ${i + 1}`}
              >
                Remove
              </button>
            </div>
            <div className="mt-3 grid grid-cols-[1fr_1fr_5.5rem] gap-3">
              <input
                aria-label={`Club ${i + 1} make`}
                placeholder="Make"
                value={r.make}
                maxLength={CLUB_LIMITS.make}
                onChange={(e) => update(r.key, { make: e.target.value })}
                className={input}
              />
              <input
                aria-label={`Club ${i + 1} model`}
                placeholder="Model"
                value={r.model}
                maxLength={CLUB_LIMITS.model}
                onChange={(e) => update(r.key, { model: e.target.value })}
                className={input}
              />
              <input
                aria-label={`Club ${i + 1} loft`}
                placeholder="Loft"
                value={r.loft}
                maxLength={CLUB_LIMITS.loft}
                inputMode="decimal"
                onChange={(e) => update(r.key, { loft: e.target.value })}
                className={input}
              />
            </div>
            <div className={`mt-3 grid gap-3 ${isWedge(r.type) ? "grid-cols-[1fr_5.5rem_6.5rem]" : "grid-cols-[1fr_5.5rem]"}`}>
              <input
                aria-label={`Club ${i + 1} shaft`}
                placeholder="Shaft (optional)"
                value={r.shaft ?? ""}
                maxLength={CLUB_LIMITS.shaft}
                onChange={(e) => update(r.key, { shaft: e.target.value })}
                className={input}
              />
              <input
                aria-label={`Club ${i + 1} lie angle`}
                placeholder="Lie"
                value={r.lie ?? ""}
                maxLength={CLUB_LIMITS.lie}
                onChange={(e) => update(r.key, { lie: e.target.value })}
                className={input}
              />
              {isWedge(r.type) ? (
                <input
                  aria-label={`Club ${i + 1} grind`}
                  placeholder="Grind"
                  value={r.grind ?? ""}
                  maxLength={CLUB_LIMITS.grind}
                  onChange={(e) => update(r.key, { grind: e.target.value })}
                  className={input}
                />
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={add}
        disabled={rows.length >= MAX_CLUBS}
        className="w-full rounded-xl border border-dashed border-gold/60 py-3 text-[0.75rem] font-semibold uppercase tracking-[0.22em] text-fg-soft transition-colors hover:border-gold hover:text-fg disabled:opacity-50"
      >
        {rows.length >= MAX_CLUBS ? `${MAX_CLUBS} clubs: the bag is full` : "+ Add a club"}
      </button>

      <p className="text-sm text-muted">
        Everything but the club type is optional; shaft, lie and grind only show on your profile if you fill them in.{" "}
        {bagId ? "This bag keeps its original date." : "The bag is saved with today’s date."}
      </p>
      <FormMessage state={state} />
      <div className="flex flex-wrap items-center gap-5">
        <SubmitButton pending={pending}>{bagId ? "Save changes" : "Save bag"}</SubmitButton>
        {onClose ? (
          <button type="button" onClick={onClose} className="eyebrow underline-offset-4 hover:underline">
            {state?.message ? "Close" : "Cancel"}
          </button>
        ) : null}
      </div>
    </form>
  );
}
