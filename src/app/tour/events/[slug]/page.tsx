import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { MembersProgram } from "@/components/MembersProgram";
import { events, getEvent, programUrl, toRoman, type EventImage } from "@/lib/events";
import { handicapAt, members } from "@/lib/members";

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
          <li key={img.image.src}>
            <a href={img.image.src} target="_blank" rel="noopener" className="block overflow-hidden border border-line bg-surface">
              <Image
                src={img.image}
                alt={img.alt}
                placeholder="blur"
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

/** The champion in the Black Jack-et: the photos that matter most, given pride of place. */
function ChampionPhotos({ champion, images }: { champion: string; images: EventImage[] }) {
  return (
    <div className="mt-16">
      <div className="mb-6 flex items-center gap-4">
        <BlackJacketEmblem size={40} />
        <div>
          <p className="eyebrow">In the Black Jack-et</p>
          <p className="mt-1 font-serif text-3xl text-fg md:text-4xl">{champion}</p>
        </div>
      </div>
      <ul className={`grid gap-4 ${images.length > 1 ? "grid-cols-2" : "max-w-md grid-cols-1"}`}>
        {images.map((img) => (
          <li key={img.image.src} className="reveal-on-scroll">
            <figure className="overflow-hidden border border-line bg-surface-2">
              <Image
                src={img.image}
                alt={img.alt}
                placeholder="blur"
                sizes={images.length > 1 ? "(min-width: 1152px) 560px, 50vw" : "448px"}
                className="aspect-[3/4] h-auto w-full object-cover"
              />
              {img.caption ? (
                <figcaption className="bg-ink px-4 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-bright">
                  {img.caption}
                </figcaption>
              ) : null}
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <div className="border border-dashed border-gold/50 bg-surface/50 p-8 text-center">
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
        <h1 className="reveal reveal-delay-1 mt-5 font-serif text-5xl font-medium leading-[1.05] text-fg md:text-7xl">
          {event.name}
        </h1>
        <div className="gold-rule reveal reveal-delay-2 mx-auto mt-8 max-w-xs" aria-hidden>
          <span className="text-[0.6rem]">◆</span>
        </div>
        <p className="reveal reveal-delay-2 mx-auto mt-8 max-w-2xl font-serif text-2xl leading-snug text-fg-soft">
          {event.summary}
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <dl className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label} className="bg-surface p-6">
              <dt className="eyebrow">{label}</dt>
              <dd className="mt-2 flex items-center gap-3 font-serif text-xl text-fg">
                {label === "Champion" && event.champion ? <BlackJacketEmblem size={30} /> : null}
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {event.champion && event.media?.champion?.length ? (
          <ChampionPhotos champion={event.champion} images={event.media.champion} />
        ) : null}

        {event.media?.program ? (
          <div className="mt-16">
            <MembersProgram src={programUrl(event.slug)} kind={event.media.program} title={event.name} />
          </div>
        ) : null}

        <div className="mt-16 grid gap-16 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="space-y-12">
            <div>
              <p className="eyebrow">The Venue</p>
              <p className="mt-4 text-lg leading-relaxed text-fg-soft">{event.venueNote}</p>
            </div>
            <div>
              <p className="eyebrow">Format</p>
              <p className="mt-4 text-lg text-fg-soft">
                {event.format}
                {event.blackJacket ? (
                  <>
                    {" "}·{" "}
                    <Link href="/tour/rules" className="underline decoration-gold underline-offset-4 hover:text-fg">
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
                    <p className="font-serif text-xl text-fg">{t.name}</p>
                    <p className="mt-1 leading-relaxed text-fg-soft">{t.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
            {event.media?.scorecards?.length ? (
              <PhotoGrid title="Official Scorecards" images={event.media.scorecards} />
            ) : event.blackJacket ? (
              <ComingSoon
                title="Official Scorecards"
                body="The championship scorecards and final leaderboard will be posted here."
              />
            ) : null}
          </div>

          <aside className="self-start border border-line bg-surface/85">
            <div className="flex items-center justify-between bg-ink px-6 py-4">
              <p className="eyebrow text-gold!">The Field</p>
              <p className="eyebrow text-white/60!">HCP</p>
            </div>
            {event.field.length > 0 ? (
              <ul>
                {event.field.map((name) => {
                  const m = member(name);
                  const guest = event.guests?.find((g) => g.name === name);
                  const photo = m?.photo ?? guest?.photo;
                  return (
                    <li
                      key={name}
                      className="flex items-center justify-between gap-4 border-b border-line px-6 py-3 last:border-b-0"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        {photo ? (
                          <Image
                            src={photo}
                            alt=""
                            sizes="44px"
                            className="h-11 w-11 shrink-0 rounded-full border border-gold/50 object-cover object-top"
                          />
                        ) : (
                          <span className="h-11 w-11 shrink-0 rounded-full border border-line bg-surface-2" aria-hidden />
                        )}
                        <span className="min-w-0">
                          <span className="flex items-center gap-2">
                            <span className="font-serif text-xl break-words text-fg">{name}</span>
                            {name === event.champion ? <BlackJacketEmblem size={24} /> : null}
                          </span>
                          {guest ? <span className="block text-xs text-muted">{guest.note}</span> : null}
                        </span>
                      </span>
                      <span className="shrink-0 font-serif text-lg text-muted">
                        {(m && handicapAt(m, event.slug)) ?? "—"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-6 py-8 text-muted">The field for this event will be added soon.</p>
            )}
            <p className="border-t border-line px-6 py-3 text-xs text-muted">
              Handicaps as recorded for this event. Scores to be added.
            </p>
          </aside>
        </div>

        <div className="mt-20 border-t border-line pt-16">
          {event.media?.gallery?.length ? (
            <PhotoCarousel images={event.media.gallery} />
          ) : (
            <ComingSoon title="Photos" body="Photos from the weekend are on their way." />
          )}
        </div>

        <p className="mt-20 text-center">
          <Link
            href="/tour/events"
            className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep hover:text-fg"
          >
            ← All Tour events
          </Link>
        </p>
      </section>
    </>
  );
}
