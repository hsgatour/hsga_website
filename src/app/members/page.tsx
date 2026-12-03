import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { handicapAsOf, initials, members, type Member } from "@/lib/members";

export const metadata: Metadata = {
  title: "Members",
  description: "The members of the Hawkeye Swammer Golf Association.",
};

function MemberCard({ member }: { member: Member }) {
  return (
    <article className="reveal-on-scroll group flex flex-col border border-line bg-white/85 p-8 transition-shadow duration-500 hover:shadow-[0_30px_60px_-35px_rgba(148,112,29,0.55)]">
      <div className="flex items-start justify-between gap-4">
        {/* Monogram stands in until member photos are added */}
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink font-serif text-2xl text-gold-bright ring-1 ring-gold ring-offset-4 ring-offset-white"
          aria-hidden
        >
          {initials(member.name)}
        </div>
        <div className="text-right">
          <p className="eyebrow tracking-[0.2em]!">HCP</p>
          <p className="font-serif text-3xl text-ink">{member.handicap}</p>
        </div>
      </div>
      <h2 className="mt-6 font-serif text-3xl text-ink">{member.name}</h2>
      <p className="mt-1 font-serif text-lg italic text-gold-deep">{member.nickname}</p>
      <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">
        {member.status}
      </p>
      <p className="mt-5 flex-1 leading-relaxed text-ink-soft">{member.bio}</p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {member.signatures.map((s) => (
          <li
            key={s}
            className="border border-gold/40 px-3 py-1 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink-soft"
          >
            {s}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function MembersPage() {
  const founders = members.filter((m) => m.status === "Founding Member");
  const rookies = members.filter((m) => m.status !== "Founding Member");

  return (
    <>
      <PageHero eyebrow="The Membership" title="Members">
        <p>
          Membership is earned by having once swum for the Hawkeyes and by showing up to a Major.
          Handicaps are official GHIN figures as of {handicapAsOf}.
        </p>
      </PageHero>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <p className="eyebrow mb-8">Founding Members · Homecoming 2025</p>
        <div className="grid gap-6 md:grid-cols-2">
          {founders.map((m) => (
            <MemberCard key={m.slug} member={m} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-28">
        <p className="eyebrow mb-8">Rookie Class · Mistwood 2026</p>
        <div className="grid gap-6 md:grid-cols-2">
          {rookies.map((m) => (
            <MemberCard key={m.slug} member={m} />
          ))}
        </div>
      </section>
    </>
  );
}
