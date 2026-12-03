import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import tourLogo from "@/assets/hsga-tour.jpg";
import { events, getEvent } from "@/lib/events";
import { members } from "@/lib/members";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) return {};
  return {
    title: `${event.major} ${event.date.slice(0, 4)}`,
    description: event.summary,
  };
}

export default async function EventPage({ params }: Params) {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) notFound();

  const handicapOf = (name: string) => members.find((m) => m.name === name)?.handicap;

  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-[auto_1fr] md:items-center">
          <Image
            src={tourLogo}
            alt="HSGA Tour"
            width={180}
            height={180}
            className="reveal h-36 w-36 md:h-44 md:w-44"
          />
          <div>
            <p className="eyebrow reveal text-gold!">
              Edition {event.edition} · {event.dateLabel}
            </p>
            <h1 className="reveal reveal-delay-1 mt-4 font-serif text-5xl font-medium leading-tight md:text-6xl">
              {event.major}
            </h1>
            <p className="reveal reveal-delay-2 mt-2 font-serif text-2xl italic text-gold-bright">
              {event.title}
            </p>
          </div>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-gold to-transparent" aria-hidden />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <dl className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Venue", event.venue],
            ["Location", event.location],
            ["Format", event.format],
            ["Champion", event.champion ?? "To be engraved"],
          ].map(([label, value]) => (
            <div key={label} className="bg-white p-6">
              <dt className="eyebrow">{label}</dt>
              <dd className="mt-2 font-serif text-xl text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-16 grid gap-16 md:grid-cols-[1.3fr_1fr]">
          <div className="space-y-10">
            <div>
              <p className="eyebrow">The Story</p>
              <p className="mt-4 font-serif text-2xl leading-snug text-ink">{event.summary}</p>
            </div>
            <div>
              <p className="eyebrow">The Venue</p>
              <p className="mt-4 text-lg leading-relaxed text-ink-soft">{event.venueNote}</p>
            </div>
            <div>
              <p className="eyebrow">Traditions</p>
              <ul className="mt-4 space-y-5">
                {event.traditions.map((t) => (
                  <li key={t.name}>
                    <p className="font-serif text-xl text-ink">{t.name}</p>
                    <p className="mt-1 leading-relaxed text-ink-soft">{t.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Field, styled like a leaderboard until real scores are added */}
          <aside className="self-start border border-line bg-white/85">
            <div className="flex items-center justify-between bg-ink px-6 py-4">
              <p className="eyebrow text-gold!">The Field</p>
              <p className="eyebrow text-white/60!">HCP</p>
            </div>
            <ol>
              {event.field.map((name) => (
                <li
                  key={name}
                  className="flex items-center justify-between border-b border-line px-6 py-4 last:border-b-0"
                >
                  <span className="flex items-center gap-4">
                    <span className="font-serif text-xl text-ink">{name}</span>
                    {name === event.champion ? (
                      <span className="bg-ink px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-gold-bright">
                        Champion
                      </span>
                    ) : null}
                  </span>
                  <span className="font-serif text-lg text-muted">{handicapOf(name) ?? "—"}</span>
                </li>
              ))}
            </ol>
            <p className="border-t border-line px-6 py-3 text-xs text-muted">
              Listed in no particular order; final scores to be added. Handicaps as of April 2026.
            </p>
          </aside>
        </div>

        <p className="mt-20 text-center">
          <Link
            href="/events"
            className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep hover:text-ink"
          >
            ← All Majors
          </Link>
        </p>
      </section>
    </>
  );
}
