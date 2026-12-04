import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { ProgramViewer } from "@/components/ProgramViewer";
import { events, getEvent, toRoman, type EventImage } from "@/lib/events";
import { currentHandicap, members } from "@/lib/members";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) return {};
  return { title: `${event.name} ${event.year}`, description: event.summary };
}

function PhotoGrid({ title, images }: { title: string; images: EventImage[] }) {
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((img) => (
          <li key={img.src}>
            <a href={img.src} target="_blank" rel="noopener" className="block overflow-hidden border border-line bg-white">
              <Image
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                sizes="(min-width: 640px) 33vw, 50vw"
                className="aspect-[4/3] h-auto w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <div className="border border-dashed border-gold/50 bg-white/50 p-8 text-center">
      <p className="eyebrow">{title}</p>
      <p className="mt-2 text-muted">{body}</p>
    </div>
  );
}

export default async function EventPage({ params }: Params) {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) notFound();

  const member = (name: string) => members.find((m) => m.name === name);

  const facts: [string, string][] = [
    ["Date", event.dateLabel],
    ["Venue", event.venue],
    ["Location", event.location],
    event.blackJacket
      ? ["Champion", event.champion ?? "To be engraved"]
      : ["Format", event.format],
  ];

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-12 pt-16 text-center">
        <p className="eyebrow reveal">
          Tour Event {toRoman(event.order)} · {event.blackJacket ? "Major" : event.series}
        </p>
        <h1 className="reveal reveal-delay-1 mt-5 font-serif text-5xl font-medium leading-[1.05] text-ink md:text-7xl">
          {event.name}
        </h1>
        <div className="gold-rule reveal reveal-delay-2 mx-auto mt-8 max-w-xs" aria-hidden>
          <span className="text-[0.6rem]">◆</span>
        </div>
        <p className="reveal reveal-delay-2 mx-auto mt-8 max-w-2xl font-serif text-2xl leading-snug text-ink-soft">
          {event.summary}
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <dl className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label} className="bg-white p-6">
              <dt className="eyebrow">{label}</dt>
              <dd className="mt-2 flex items-center gap-3 font-serif text-xl text-ink">
                {label === "Champion" && event.champion ? <BlackJacketEmblem size={30} /> : null}
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {event.media?.program ? (
          <div className="mt-16">
            <ProgramViewer src={event.media.program} title={event.name} />
          </div>
        ) : null}

        <div className="mt-16 grid gap-16 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="space-y-12">
            <div>
              <p className="eyebrow">The Venue</p>
              <p className="mt-4 text-lg leading-relaxed text-ink-soft">{event.venueNote}</p>
            </div>
            <div>
              <p className="eyebrow">Format</p>
              <p className="mt-4 text-lg text-ink-soft">
                {event.format}
                {event.blackJacket ? (
                  <>
                    {" "}·{" "}
                    <Link href="/tour/rules" className="underline decoration-gold underline-offset-4 hover:text-ink">
                      Major Rules
                    </Link>
                  </>
                ) : null}
              </p>
            </div>
            <div>
              <p className="eyebrow">Traditions & Moments</p>
              <ul className="mt-4 space-y-5">
                {event.traditions.map((t) => (
                  <li key={t.name}>
                    <p className="font-serif text-xl text-ink">{t.name}</p>
                    <p className="mt-1 leading-relaxed text-ink-soft">{t.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
            {event.media?.scorecards?.length ? (
              <PhotoGrid title="Scorecards" images={event.media.scorecards} />
            ) : (
              <ComingSoon title="Scorecards" body="Final scores and the full leaderboard will be posted here." />
            )}
            {event.media?.gallery?.length ? (
              <PhotoGrid title="Gallery" images={event.media.gallery} />
            ) : (
              <ComingSoon title="Gallery" body="Photos from the weekend are on their way." />
            )}
          </div>

          <aside className="self-start border border-line bg-white/85">
            <div className="flex items-center justify-between bg-ink px-6 py-4">
              <p className="eyebrow text-gold!">The Field</p>
              <p className="eyebrow text-white/60!">HCP</p>
            </div>
            {event.field.length > 0 ? (
              <ul>
                {event.field.map((name) => {
                  const m = member(name);
                  return (
                    <li
                      key={name}
                      className="flex items-center justify-between gap-4 border-b border-line px-6 py-4 last:border-b-0"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="font-serif text-xl break-words text-ink">{name}</span>
                        {name === event.champion ? <BlackJacketEmblem size={26} /> : null}
                      </span>
                      <span className="shrink-0 font-serif text-lg text-muted">
                        {m ? currentHandicap(m) : "—"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-6 py-8 text-muted">The field for this event will be added soon.</p>
            )}
            <p className="border-t border-line px-6 py-3 text-xs text-muted">
              Current handicaps shown. Scores to be added.
            </p>
          </aside>
        </div>

        <p className="mt-20 text-center">
          <Link
            href="/tour/events"
            className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep hover:text-ink"
          >
            ← All Tour events
          </Link>
        </p>
      </section>
    </>
  );
}
