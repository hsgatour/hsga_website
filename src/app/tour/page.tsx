import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { CommissionerPortrait } from "@/components/CommissionerPortrait";
import { SectionHeading } from "@/components/PageHero";
import { championships, events, eventsNewestFirst, toRoman } from "@/lib/events";
import { members } from "@/lib/members";
import { commissioner } from "@/lib/site";

export const metadata: Metadata = {
  title: "The HSGA Tour",
  description: "The HSGA Tour — Majors, champions and the Black Jack-et Championship.",
};

export default function TourOverview() {
  const latest = eventsNewestFirst[0];
  const reigning = championships[0];
  const reigningMember = members.find((m) => m.name === reigning?.champion);
  const distinctChampions = new Set(championships.map((e) => e.champion)).size;

  const stats = [
    { label: "Tour events", value: events.length },
    { label: "Black Jack-et Majors", value: events.filter((e) => e.blackJacket).length },
    { label: "Different champions", value: distinctChampions },
    { label: "Members", value: members.length },
  ];

  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pt-16">
        <dl className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse bg-white px-6 py-8 text-center">
              <dt className="eyebrow mt-2">{s.label}</dt>
              <dd className="font-serif text-5xl text-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {reigning && reigningMember ? (
        <section className="reveal-on-scroll mx-auto max-w-6xl px-6 py-20">
          <div className="grid overflow-hidden border border-gold/40 bg-white shadow-[0_30px_60px_-40px_rgba(13,13,12,0.35)] md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="relative min-h-80">
              <Image
                src={reigningMember.photo}
                alt={reigningMember.name}
                placeholder="blur"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover object-top"
              />
            </div>
            <div className="flex flex-col justify-center p-10 md:p-14">
              <div className="flex items-center gap-3">
                <BlackJacketEmblem size={36} />
                <p className="eyebrow">Reigning Black Jack-et Champion</p>
              </div>
              <p className="mt-5 font-serif text-5xl text-ink">{reigning.champion}</p>
              <p className="mt-2 font-serif text-xl italic text-gold-deep">{reigningMember.nickname}</p>
              <p className="mt-6 max-w-lg leading-relaxed text-ink-soft">
                Won {reigning.name} at {reigning.venue}. Holds the Jacket — and the duty of hosting
                the Champion Dinner — until the next Major.
              </p>
              <Link
                href={`/tour/events/${reigning.slug}`}
                className="mt-8 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep hover:text-ink"
              >
                {reigning.name} →
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="reveal-on-scroll mx-auto max-w-6xl px-6 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Latest" title={latest.name} />
          <Link
            href="/tour/events"
            className="mb-10 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep hover:text-ink"
          >
            All events →
          </Link>
        </div>
        <Link
          href={`/tour/events/${latest.slug}`}
          className="group grid gap-6 border-y border-line py-8 md:grid-cols-3"
        >
          <span>
            <span className="eyebrow block">Tour Event {toRoman(latest.order)}</span>
            <span className="mt-2 block font-serif text-2xl text-ink">{latest.dateLabel}</span>
          </span>
          <span>
            <span className="eyebrow block">Venue</span>
            <span className="mt-2 block font-serif text-2xl text-ink">{latest.venue}</span>
            <span className="text-muted">{latest.location}</span>
          </span>
          <span>
            <span className="eyebrow block">{latest.blackJacket ? "Champion" : "Format"}</span>
            <span className="mt-2 block font-serif text-2xl text-ink">
              {latest.blackJacket ? latest.champion ?? "To be engraved" : latest.format}
            </span>
          </span>
        </Link>
      </section>

      <section className="reveal-on-scroll mx-auto max-w-6xl px-6 pb-28">
        <SectionHeading eyebrow="Tour Office" title="The Commissioner" />
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-center">
          <CommissionerPortrait className="ring-1 ring-gold/50" />
          <div>
            <p className="font-serif text-4xl text-ink">{commissioner.name}</p>
            <p className="eyebrow mt-2">{commissioner.title}</p>
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">{commissioner.bio}</p>
            <blockquote className="mt-8 border-l-2 border-gold pl-6 font-serif text-2xl italic text-ink">
              “{commissioner.quote}”
            </blockquote>
          </div>
        </div>
      </section>
    </>
  );
}
