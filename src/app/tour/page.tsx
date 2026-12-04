import type { Metadata } from "next";
import Link from "next/link";
import { CommissionerPortrait } from "@/components/CommissionerPortrait";
import { SectionHeading } from "@/components/PageHero";
import { championships, events, eventsNewestFirst, toRoman } from "@/lib/events";
import { commissioner } from "@/lib/site";

export const metadata: Metadata = {
  title: "The HSGA Tour",
  description: "The HSGA Tour — Majors, champions and the Black Jack-et Championship.",
};

export default function TourOverview() {
  const latest = eventsNewestFirst[0];
  const reigning = championships[0];
  const distinctChampions = new Set(championships.map((e) => e.champion)).size;

  const stats = [
    { label: "Tour events", value: events.length },
    { label: "Black Jack-et Majors", value: events.filter((e) => e.blackJacket).length },
    { label: "Different champions", value: distinctChampions },
  ];

  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pt-16">
        <dl className="grid grid-cols-3 gap-px border border-line bg-line md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse bg-white px-3 py-6 text-center sm:px-6 sm:py-8">
              <dt className="eyebrow mt-2 tracking-[0.16em]! sm:tracking-[0.28em]!">{s.label}</dt>
              <dd className="font-serif text-4xl text-ink sm:text-5xl">{s.value}</dd>
            </div>
          ))}
          {reigning ? (
            <div className="col-span-3 flex flex-col-reverse bg-ink px-6 py-6 text-center md:col-span-1 sm:py-8">
              <dt className="eyebrow mt-2 text-gold!">Reigning champion</dt>
              <dd className="font-serif text-3xl text-white">
                <Link href="/tour/champions" className="hover:text-gold-bright">
                  {reigning.champion}
                </Link>
              </dd>
            </div>
          ) : null}
        </dl>
      </section>


      <section className="reveal-on-scroll mx-auto max-w-6xl px-6 py-20">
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
          className="group grid gap-6 border-y border-line py-8 sm:grid-cols-3"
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

      <section id="commissioner" className="reveal-on-scroll mx-auto max-w-6xl scroll-mt-28 px-6 pb-28">
        <SectionHeading eyebrow="Tour Office" title="The Commissioner" />
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-center">
          <CommissionerPortrait className="mx-auto w-full max-w-sm ring-1 ring-gold/50 md:max-w-none" />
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
