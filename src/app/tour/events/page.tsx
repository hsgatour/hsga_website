import type { Metadata } from "next";
import Link from "next/link";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { SectionHeading } from "@/components/PageHero";
import { events, majors, otherEvents, toRoman, type HsgaEvent } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description: "Every HSGA Tour event — the Majors and everything else.",
};

const ROW = "grid gap-4 border-b border-line py-8 md:grid-cols-[11rem_1fr_auto] md:items-center md:px-4";

function EventRow({ event }: { event: HsgaEvent }) {
  return (
    <Link
      href={`/tour/events/${event.slug}`}
      className={`reveal-on-scroll group transition-colors duration-500 last:border-b-0 hover:bg-white/60 ${ROW}`}
    >
      <div>
        <p className="eyebrow">Tour Event {toRoman(event.order)}</p>
        <p className="mt-1 text-sm text-muted">{event.year}</p>
      </div>
      <div className="min-w-0">
        <p className="font-serif text-3xl text-ink">{event.name}</p>
        <p className="mt-1 text-muted">
          {event.venue} · {event.location}
        </p>
      </div>
      <div className="flex min-w-0 items-center gap-4 md:justify-end">
        {event.blackJacket ? (
          <>
            <BlackJacketEmblem size={34} />
            <span>
              <span className="eyebrow block tracking-[0.2em]!">Champion</span>
              <span className="font-serif text-xl text-ink">{event.champion ?? "To be engraved"}</span>
            </span>
          </>
        ) : (
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-muted">
            No jacket on the line
          </span>
        )}
        <span className="text-gold-deep transition-transform duration-500 group-hover:translate-x-1">→</span>
      </div>
    </Link>
  );
}

export default function EventsPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pt-20">
        <SectionHeading eyebrow="The Black Jack-et Championship" title="The Majors" />
        <p className="-mt-4 mb-10 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Handicap-adjusted stroke play under the{" "}
          <Link href="/tour/rules" className="underline decoration-gold underline-offset-4 hover:text-ink">
            Major Rules
          </Link>
          , with the Black Jack-et on the line.
        </p>
        <div className="border-y border-line">
          <div className={`reveal-on-scroll ${ROW}`}>
            <p className="eyebrow">Tour Event {toRoman(events.length + 1)}</p>
            <div>
              <p className="font-serif text-3xl text-ink">Next Major</p>
              <p className="mt-1 text-muted">Date and venue to be announced by the Commissioner</p>
            </div>
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-muted">TBA</span>
          </div>
          {majors.map((event) => (
            <EventRow key={event.slug} event={event} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24 pt-20">
        <SectionHeading eyebrow="Off the Major schedule" title="Other Tour Events" />
        <div className="border-y border-line">
          {otherEvents.map((event) => (
            <EventRow key={event.slug} event={event} />
          ))}
        </div>
      </section>
    </>
  );
}
