"use client";

import { useActionState, useState } from "react";
import { BagList } from "@/components/BagList";
import { FormMessage } from "@/components/forms/Form";
import type { Bag } from "@/lib/clubs";
import { deletePastBagAction } from "./actions";
import { BagEditor } from "./BagEditor";

/** One saved bag under "Past bags": read-only by default, with Edit and Delete for its owner or an admin. */
export function PastBag({ bag, slug, label }: { bag: Bag; slug: string; label: string }) {
  const [editing, setEditing] = useState(false);
  const [state, deleteAction, deleting] = useActionState(deletePastBagAction, undefined);

  return (
    <details className="rounded-xl border border-line px-4 py-3">
      <summary className="cursor-pointer font-serif text-xl text-fg">
        {label} <span className="text-sm text-muted">· {bag.clubs.length} clubs</span>
      </summary>
      <div className="mt-3">
        {editing ? (
          <BagEditor slug={slug} bagId={bag.id} initial={bag.clubs} onClose={() => setEditing(false)} />
        ) : (
          <div className="space-y-4">
            <BagList clubs={bag.clubs} />
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => setEditing(true)} className="eyebrow underline-offset-4 hover:underline">
                Edit
              </button>
              <form
                action={deleteAction}
                onSubmit={(e) => {
                  if (!confirm(`Delete the bag from ${label}? This can’t be undone.`)) e.preventDefault();
                }}
              >
                <input type="hidden" name="bag" value={bag.id} />
                <button
                  type="submit"
                  disabled={deleting}
                  className="eyebrow text-red-600! underline-offset-4 hover:underline disabled:opacity-50"
                >
                  {deleting ? "Deleting…" : "Delete"}
                </button>
              </form>
            </div>
            <FormMessage state={state} />
          </div>
        )}
      </div>
    </details>
  );
}
