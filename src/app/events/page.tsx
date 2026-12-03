import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import tourLogo from "@/assets/hsga-tour.jpg";
import { SectionHeading } from "@/components/PageHero";
import { eventsByDate } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description: "The HSGA Tour — schedule and results of the Black Jack-et Championship.",
};

export default function EventsPage() {
  return (
    <>
      {/* Tour hero — the one black room in the house, for the Tour mark */}
      <section className="relative overflow-hidden bg-ink">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,160,60,0.22),transparent_65%)]"
          aria-hidden
        />
        <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 pb-20 pt-14 text-center">
          <Image
            src={tourLogo}
            alt="HSGA Tour"
            width={420}
            height={420}
            priority
            className="reveal h-72 w-72 md:h-[26rem] md:w-[26rem]"
          />
          <p className="eyebrow reveal reveal-delay-1 text-gold!">Schedule &amp; Results</p>
          <p className="reveal reveal-delay-2 mt-5 max-w-xl text-lg leading-relaxed text-white/70">
            Every Major is handicap-adjusted individual stroke play. Every Major is for the Black
            Jack-et.
          </p>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-gold to-transparent" aria-hidden />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading eyebrow="The Majors" title="Schedule" />

        <div className="border-y border-line">
          {/* Upcoming placeholder */}
          <div className="reveal-on-scroll grid gap-4 border-b border-line py-8 md:grid-cols-[10rem_1fr_auto] md:items-center">
            <p className="eyebrow">Upcoming</p>
            <div>
              <p className="font-serif text-3xl text-ink">Edition III</p>
              <p className="mt-1 text-muted">Date and venue to be announced</p>
            </div>
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-muted">
              TBA
            </span>
          </div>

          {eventsByDate.map((event) => (
            <Link
              key={event.slug}
              href={`/events/${event.slug}`}
              className="reveal-on-scroll group grid gap-4 border-b border-line py-8 transition-colors duration-500 last:border-b-0 hover:bg-white/60 md:grid-cols-[10rem_1fr_auto] md:items-center md:px-4"
            >
              <p className="eyebrow">{event.dateLabel}</p>
              <div>
                <p className="font-serif text-3xl text-ink">
                  {event.major}
                  <span className="ml-3 align-middle text-base text-gold-deep">· {event.edition}</span>
                </p>
                <p className="mt-1 text-muted">
                  {event.venue} · {event.location}
                </p>
              </div>
              <div className="flex items-center gap-6 md:justify-end">
                <span className="text-right">
                  <span className="eyebrow block tracking-[0.2em]!">Champion</span>
                  <span className="font-serif text-xl text-ink">
                    {event.champion ?? "To be engraved"}
                  </span>
                </span>
                <span className="text-gold-deep transition-transform duration-500 group-hover:translate-x-1">
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
