"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HsgaEvent } from "@/lib/events";
import { currentHandicap, type Member } from "@/lib/members";
import { BlackJacketEmblem } from "./BlackJacketEmblem";
import { HandicapChart } from "./HandicapChart";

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
      className="reveal-on-scroll group relative flex flex-col overflow-hidden border border-line bg-white text-left transition-all duration-500 hover:border-gold/60 hover:shadow-[0_30px_60px_-35px_rgba(148,112,29,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      aria-haspopup="dialog"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        <Image
          src={member.photo}
          alt={member.name}
          placeholder="blur"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover object-top transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />
        {member.office ? (
          <span className="absolute left-3 top-3">
            <OfficeBadge office={member.office} />
          </span>
        ) : null}
        {wins.length > 0 ? (
          <span className="absolute right-3 top-3">
            <BlackJacketEmblem
              wins={wins.length}
              title={`Black Jack-et champion: ${wins.map((w) => `${w.name} ${w.year}`).join(", ")}`}
            />
          </span>
        ) : null}
        <span className="absolute bottom-3 right-4 text-right text-white">
          <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-white/70">
            HCP
          </span>
          <span className="font-serif text-3xl leading-none">{currentHandicap(member)}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <span className="font-serif text-2xl leading-tight text-ink">{member.name}</span>
        <span className="mt-1 font-serif italic text-gold-deep">{member.nickname}</span>
        <span className="mt-auto pt-4 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-muted">
          {member.status}
        </span>
      </div>
    </button>
  );
}

function MemberProfile({ member, wins }: { member: Member; wins: WinsByName[string] }) {
  return (
    <div className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="relative min-h-80 bg-cream">
        <Image
          src={member.photo}
          alt={member.name}
          placeholder="blur"
          fill
          sizes="(min-width: 768px) 40vw, 100vw"
          className="object-cover object-top"
        />
      </div>

      <div className="p-8 md:p-10">
        <div className="flex flex-wrap items-center gap-2">
          {member.office ? <OfficeBadge office={member.office} /> : null}
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-muted">
            {member.status}
          </span>
        </div>
        <h2 className="mt-4 font-serif text-4xl leading-tight text-ink md:text-5xl">{member.name}</h2>
        <p className="mt-1 font-serif text-xl italic text-gold-deep">{member.nickname}</p>

        <dl className="mt-6 grid grid-cols-2 gap-px border border-line bg-line">
          <div className="bg-white p-4">
            <dt className="eyebrow">From</dt>
            <dd className="mt-1 font-serif text-lg text-ink">{member.hometown ?? "—"}</dd>
          </div>
          <div className="bg-white p-4">
            <dt className="eyebrow">Current HCP</dt>
            <dd className="mt-1 font-serif text-lg text-ink">{currentHandicap(member)}</dd>
          </div>
        </dl>

        {wins.length > 0 ? (
          <div className="mt-6 flex items-center gap-4 border border-gold/50 bg-cream p-4">
            <BlackJacketEmblem wins={wins.length} size={44} />
            <div>
              <p className="eyebrow">Black Jack-et Champion</p>
              <ul className="mt-1">
                {wins.map((w) => (
                  <li key={w.slug}>
                    <Link
                      href={`/tour/events/${w.slug}`}
                      className="font-serif text-lg text-ink underline decoration-gold/50 underline-offset-4 hover:decoration-gold"
                    >
                      {w.name} {w.year}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        <p className="mt-6 leading-relaxed text-ink-soft">{member.bio}</p>

        <ul className="mt-5 flex flex-wrap gap-2">
          {member.signatures.map((s) => (
            <li
              key={s}
              className="border border-gold/40 px-3 py-1 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              {s}
            </li>
          ))}
        </ul>

        <div className="mt-8 border-t border-line pt-6">
          <HandicapChart points={member.handicap} name={member.name} />
        </div>

        {member.hawkeye ? (
          <div className="mt-8 border-t border-line pt-6">
            <p className="eyebrow">Hawkeye Swimming & Diving</p>
            <p className="mt-2 text-sm text-muted">
              {member.hawkeye.events} · {member.hawkeye.study} · Final season{" "}
              {member.hawkeye.lastSeason}
            </p>
            <ul className="mt-3 space-y-1.5">
              {member.hawkeye.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-ink-soft">
                  <span className="text-gold" aria-hidden>
                    ◆
                  </span>
                  {h}
                </li>
              ))}
            </ul>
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
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
        className="m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto bg-white p-0 text-ink shadow-2xl"
        aria-label={selected ? `${selected.name} profile` : "Member profile"}
      >
        {selected ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-lg text-gold-bright transition-colors hover:bg-gold-deep hover:text-white"
              aria-label="Close"
            >
              ×
            </button>
            <MemberProfile member={selected} wins={wins[selected.name] ?? []} />
          </div>
        ) : null}
      </dialog>
    </>
  );
}
