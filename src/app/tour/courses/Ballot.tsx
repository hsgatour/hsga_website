"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton } from "@/components/forms/Form";
import { directionsUrl } from "@/lib/courses";
import type { Nomination } from "@/lib/courseVotes";
import { closePollAction, startPollAction, voteAction, withdrawAction } from "./actions";

const small =
  "inline-flex items-center justify-center rounded-full px-4 py-2 text-[0.68rem] font-bold uppercase tracking-[0.2em] transition-colors disabled:opacity-50";

export function Ballot({
  nominations,
  open,
  myVote,
  userId,
  isAdmin,
  canVote,
  showVoters,
}: {
  nominations: Nomination[];
  open: boolean;
  myVote: number | null;
  userId: number | null;
  isAdmin: boolean;
  canVote: boolean;
  showVoters: boolean;
}) {
  const [voteState, vote, voting] = useActionState(voteAction, undefined);
  const [withdrawState, withdraw, withdrawing] = useActionState(withdrawAction, undefined);
  const total = nominations.reduce((n, c) => n + c.votes, 0);
  const top = nominations[0]?.votes ?? 0;

  if (nominations.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line px-6 py-10 text-center text-muted">
        {open
          ? "No courses nominated yet. Find one on the map below and put it on the ballot."
          : "No courses were nominated."}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <FormMessage state={voteState ?? withdrawState} />
      <ol className="space-y-3">
        {nominations.map((n, i) => {
          const leading = n.votes > 0 && n.votes === top;
          const mine = myVote === n.id;
          return (
            <li
              key={n.id}
              className={`rounded-2xl border bg-surface p-5 md:p-6 ${mine ? "border-gold" : "border-line"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="eyebrow">
                    {leading ? (open ? "Leading" : "Winner") : `No. ${i + 1}`}
                    {n.holes ? ` · ${n.holes} holes` : ""}
                  </p>
                  <p className="mt-1 font-serif text-3xl leading-tight text-fg">{n.name}</p>
                  {n.locality ? <p className="text-muted">{n.locality}</p> : null}
                </div>
                <div className="text-right">
                  <p className="font-serif text-4xl leading-none text-fg">{n.votes}</p>
                  <p className="eyebrow mt-1 tracking-[0.2em]!">{n.votes === 1 ? "vote" : "votes"}</p>
                </div>
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                <div
                  className="h-full rounded-full bg-gold-bright transition-[width] duration-700"
                  style={{ width: total ? `${(n.votes / total) * 100}%` : "0%" }}
                />
              </div>

              {n.note ? (
                <blockquote className="mt-4 border-l-2 border-gold pl-4 italic text-fg-soft">“{n.note}”</blockquote>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm">
                {n.nominator ? <span className="text-muted">Nominated by {n.nominator}</span> : null}
                {showVoters && n.voters.length ? (
                  <span className="text-muted">Votes: {n.voters.join(", ")}</span>
                ) : null}
                {n.website ? (
                  <a href={n.website} target="_blank" rel="noopener noreferrer" className="text-gold-deep hover:text-fg">
                    Website ↗
                  </a>
                ) : null}
                <a href={directionsUrl(n)} target="_blank" rel="noopener noreferrer" className="text-gold-deep hover:text-fg">
                  Directions ↗
                </a>

                {open && canVote ? (
                  <span className="ml-auto flex gap-2">
                    {(n.nominated_by === userId || isAdmin) && userId !== null ? (
                      <form
                        action={withdraw}
                        onSubmit={(e) => {
                          if (!confirm(`Take ${n.name} off the ballot? Its votes go with it.`)) e.preventDefault();
                        }}
                      >
                        <input type="hidden" name="nomination" value={n.id} />
                        <button type="submit" disabled={withdrawing} className={`${small} text-muted hover:text-fg`}>
                          Withdraw
                        </button>
                      </form>
                    ) : null}
                    <form action={vote}>
                      <input type="hidden" name="nomination" value={n.id} />
                      {mine ? <input type="hidden" name="intent" value="unvote" /> : null}
                      <button
                        type="submit"
                        disabled={voting}
                        className={
                          mine
                            ? `${small} bg-ink text-gold-bright ring-1 ring-gold/60 hover:ring-gold-bright`
                            : `${small} bg-gold-bright text-ink ring-1 ring-gold-deep/30 hover:bg-gold`
                        }
                        title={mine ? "Click to take your vote back" : undefined}
                      >
                        {mine ? "Your vote ✓" : myVote ? "Move my vote here" : "Vote"}
                      </button>
                    </form>
                  </span>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Admin controls: close the open vote, or start the next one. */
export function PollAdmin({ open }: { open: boolean }) {
  const [closeState, close, closing] = useActionState(closePollAction, undefined);
  const [startState, start, starting] = useActionState(startPollAction, undefined);
  if (open) {
    return (
      <form
        action={close}
        onSubmit={(e) => {
          if (!confirm("Close voting? Members won’t be able to vote or nominate until you start a new vote."))
            e.preventDefault();
        }}
        className="space-y-3"
      >
        <FormMessage state={closeState} />
        <button
          type="submit"
          disabled={closing}
          className={`${small} border border-line text-fg-soft hover:border-gold hover:text-fg`}
        >
          {closing ? "One moment…" : "Close voting"}
        </button>
      </form>
    );
  }
  return (
    <form action={start} className="space-y-4">
      <Field label="Start a new vote" name="title" placeholder="e.g. The Spring Major 2027" maxLength={80} required />
      <FormMessage state={startState} />
      <SubmitButton pending={starting}>Open voting</SubmitButton>
    </form>
  );
}
