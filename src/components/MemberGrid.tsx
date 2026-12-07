"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HsgaEvent } from "@/lib/events";
import { currentHandicap, type Member } from "@/lib/members";
import { BlackJacketEmblem } from "./BlackJacketEmblem";
import { HandicapChart } from "./HandicapChart";
import { BagList } from "./BagList";

/** Championship wins keyed by member name; built on the server and passed in. */
export type WinsByName = Record<string, Pick<HsgaEvent, "slug" | "name" | "year">[]>;

function OfficeBadge({ office }: { office: string }) {
  return (
    <span className="bg-gold-bright px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-ink">
      {office}
    </span>
  );
}

function MemberCard({
  member,
  wins,
  onOpen,
}: {
  member: Member;
  wins: WinsByName[string];
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="reveal-on-scroll group relative flex flex-col overflow-hidden border border-line bg-surface text-left transition-all duration-500 hover:border-gold/60 hover:shadow-[0_30px_60px_-35px_rgba(148,112,29,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      aria-haspopup="dialog"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-2">
        <Image
          src={member.photo}
          alt={member.name}
          placeholder="blur"
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="h-full w-full object-cover object-top transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />
        {wins.length > 0 ? (
          <span className="absolute right-2 top-2 sm:right-3 sm:top-3">
            <BlackJacketEmblem
              wins={wins.length}
              size={34}
              title={`Black Jack-et champion: ${wins.map((w) => `${w.name} ${w.year}`).join(", ")}`}
            />
          </span>
        ) : null}
        <span className="absolute bottom-2 right-3 text-right text-white sm:bottom-3 sm:right-4">
          <span className="block text-[0.55rem] font-semibold uppercase tracking-[0.2em] text-white/70">
            HCP
          </span>
          <span className="font-serif text-2xl leading-none sm:text-3xl">{currentHandicap(member) ?? "—"}</span>
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-5">
        <span className="font-serif text-lg leading-tight break-words text-fg sm:text-2xl">
          {member.name}
        </span>
        <span className="mt-1 text-sm font-serif italic leading-snug text-gold-deep sm:text-base">
          {member.nickname}
        </span>
        {member.office ? (
          <span className="mt-auto pt-3">
            <OfficeBadge office={member.office} />
          </span>
        ) : null}
      </div>
    </button>
  );
}

function MemberProfile({ member, wins }: { member: Member; wins: WinsByName[string] }) {
  return (
    <div>
    {/* Top: framed roster photo beside the introduction */}
    <div className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="bg-surface-2 px-14 pb-8 pt-14 md:p-8 lg:p-10">
        {/* Shown at the photo's own 7:10 ratio so nothing is cropped; a thin gold mat frames it */}
        <div className="mx-auto max-w-xs bg-surface p-2 shadow-[0_24px_50px_-28px_rgba(13,13,12,0.6)] ring-1 ring-gold/50 md:max-w-none">
          <Image
            src={member.photo}
            alt={member.name}
            placeholder="blur"
            sizes="(min-width: 768px) 36vw, 70vw"
            className="h-auto w-full"
          />
        </div>
      </div>

      <div className="p-6 sm:p-8 md:p-10">
        <div className="flex flex-wrap items-center gap-2">
          {member.office ? <OfficeBadge office={member.office} /> : null}
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-muted">
            {member.status}
          </span>
        </div>
        <h2 className="mt-4 font-serif text-4xl leading-tight break-words text-fg md:text-5xl">{member.name}</h2>
        <p className="mt-1 font-serif text-xl italic text-gold-deep">{member.nickname}</p>

        <dl className="mt-6 grid grid-cols-2 gap-px border border-line bg-line">
          <div className="bg-surface p-4">
            <dt className="eyebrow">From</dt>
            <dd className="mt-1 font-serif text-lg text-fg">{member.hometown ?? "—"}</dd>
          </div>
          <div className="bg-surface p-4">
            <dt className="eyebrow">Current HCP</dt>
            <dd className="mt-1 font-serif text-lg text-fg">{currentHandicap(member) ?? "—"}</dd>
          </div>
        </dl>

        {wins.length > 0 ? (
          <div className="mt-6 flex items-center gap-4 border border-gold/50 bg-surface-2 p-4">
            <BlackJacketEmblem wins={wins.length} size={44} />
            <div>
              <p className="eyebrow">Black Jack-et Champion</p>
              <ul className="mt-1">
                {wins.map((w) => (
                  <li key={w.slug}>
                    <Link
                      href={`/tour/events/${w.slug}`}
                      className="font-serif text-lg text-fg underline decoration-gold/50 underline-offset-4 hover:decoration-gold"
                    >
                      {w.name} {w.year}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        <p className="mt-6 leading-relaxed text-fg-soft">{member.bio}</p>

        <ul className="mt-5 flex flex-wrap gap-2">
          {member.signatures.map((s) => (
            <li
              key={s}
              className="border border-gold/40 px-3 py-1 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-fg-soft"
            >
              {s}
            </li>
          ))}
        </ul>

      </div>
    </div>

    {/* Below: handicap history, bag and Hawkeye career across the full width */}
    <div className="space-y-8 border-t border-line p-6 sm:p-8 md:px-10 md:py-10">
        <div>
          {member.handicap.length > 0 ? (
            <HandicapChart points={member.handicap} name={member.name} />
          ) : (
            <p className="text-sm text-muted">No handicap recorded yet.</p>
          )}
        </div>

        {member.bag ? (
          <div className="border-t border-line pt-8">
            <p className="eyebrow">In the bag · {member.bag.clubs.length} clubs</p>
            <div className="mt-3">
              <BagList clubs={member.bag.clubs} />
            </div>
          </div>
        ) : null}

        {member.hawkeye ? (
          <div className="border-t border-line pt-8">
            <p className="eyebrow">Hawkeye Swimming & Diving</p>
            <p className="mt-2 text-fg-soft">
              {member.hawkeye.events} · {member.hawkeye.study} · through {member.hawkeye.lastSeason}
            </p>
            <p className="mt-1 text-sm text-muted">{member.hawkeye.highlights.join(" · ")}</p>
          </div>
        ) : null}
    </div>
    </div>
  );
}

export function MemberGrid({ members, wins }: { members: Member[]; wins: WinsByName }) {
  const [selected, setSelected] = useState<Member | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selected && dialog && !dialog.open) dialog.showModal();
  }, [selected]);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
        {members.map((m) => (
          <MemberCard key={m.slug} member={m} wins={wins[m.name] ?? []} onOpen={() => setSelected(m)} />
        ))}
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setSelected(null)}
        onClick={(e) => {
          // a click on the backdrop lands on the <dialog> itself
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto bg-surface p-0 text-fg shadow-2xl"
        aria-label={selected ? `${selected.name} profile` : "Member profile"}
      >
        {selected ? (
          <div>
            <div className="sticky top-0 z-10 flex h-0 justify-end">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="m-3 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-lg text-gold-bright shadow-lg transition-colors hover:bg-gold-deep hover:text-white"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <MemberProfile member={selected} wins={wins[selected.name] ?? []} />
          </div>
        ) : null}
      </dialog>
    </>
  );
}
