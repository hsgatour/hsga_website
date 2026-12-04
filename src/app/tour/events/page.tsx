import type { Metadata } from "next";
import Link from "next/link";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { SectionHeading } from "@/components/PageHero";
import { eventsNewestFirst, toRoman } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description: "Every HSGA Tour event — schedule and results.",
};

export default function EventsPage() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <SectionHeading eyebrow="Schedule & Results" title="Tour Events" />

      <div className="border-y border-line">
        <div className="reveal-on-scroll grid gap-4 border-b border-line py-8 md:grid-cols-[11rem_1fr_auto] md:items-center md:px-4">
          <p className="eyebrow">Tour Event {toRoman(eventsNewestFirst.length + 1)}</p>
          <div>
            <p className="font-serif text-3xl text-ink">Next Major</p>
            <p className="mt-1 text-muted">Date and venue to be announced by the Commissioner</p>
          </div>
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-muted">
            TBA
          </span>
        </div>

        {eventsNewestFirst.map((event) => (
          <Link
            key={event.slug}
            href={`/tour/events/${event.slug}`}
            className="reveal-on-scroll group grid gap-4 border-b border-line py-8 transition-colors duration-500 last:border-b-0 hover:bg-white/60 md:grid-cols-[11rem_1fr_auto] md:items-center md:px-4"
          >
            <div>
              <p className="eyebrow">Tour Event {toRoman(event.order)}</p>
              <p className="mt-1 text-sm text-muted">{event.year}</p>
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">
                {event.series}
              </p>
              <p className="mt-1 font-serif text-3xl text-ink">{event.name}</p>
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
                    <span className="font-serif text-xl text-ink">
                      {event.champion ?? "To be engraved"}
                    </span>
                  </span>
                </>
              ) : (
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-muted">
                  No jacket on the line
                </span>
              )}
              <span className="text-gold-deep transition-transform duration-500 group-hover:translate-x-1">
                →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
