import Image from "next/image";
import Link from "next/link";
import seal from "@/assets/hsga-seal.png";
import { SectionHeading } from "@/components/PageHero";
import { eventsByDate } from "@/lib/events";
import { members } from "@/lib/members";
import { site } from "@/lib/site";

export default function Home() {
  const latest = eventsByDate[0];
  const champions = eventsByDate.filter((e) => e.status === "completed");

  return (
    <>
      {/* Hero — pure white, the seal front and centre */}
      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-24 pt-16 text-center md:pt-24">
        <Image
          src={seal}
          alt="Hawkeye Swammer Golf Association seal"
          width={260}
          height={260}
          priority
          className="reveal h-52 w-52 md:h-64 md:w-64"
        />
        <p className="eyebrow reveal reveal-delay-1 mt-10">Est. {site.founded} · Iowa City</p>
        <h1 className="reveal reveal-delay-1 mt-5 font-serif text-5xl font-medium leading-[1.02] text-ink md:text-7xl lg:text-8xl">
          Hawkeye Swammer
          <br />
          <span className="italic text-gold-deep">Golf Association</span>
        </h1>
        <p className="reveal reveal-delay-2 mt-8 max-w-xl text-lg leading-relaxed text-ink-soft">
          {site.tagline}
        </p>
        <div className="reveal reveal-delay-2 mt-10 flex flex-wrap justify-center gap-4">
          <Link
            href="/events"
            className="bg-ink px-8 py-4 text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-white transition-colors duration-300 hover:bg-gold-deep"
          >
            The HSGA Tour
          </Link>
          <Link
            href="/about"
            className="border border-ink/20 px-8 py-4 text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-ink transition-colors duration-300 hover:border-gold hover:text-gold-deep"
          >
            Our Story
          </Link>
        </div>
      </section>

      {/* Latest major */}
      <section className="reveal-on-scroll mx-auto max-w-6xl px-6 pb-24">
        <Link
          href={`/events/${latest.slug}`}
          className="group grid overflow-hidden border border-line bg-white shadow-[0_30px_60px_-40px_rgba(13,13,12,0.35)] md:grid-cols-[1.1fr_1fr]"
        >
          <div className="flex flex-col justify-center bg-ink p-10 text-white md:p-14">
            <p className="eyebrow text-gold!">Latest Major · Edition {latest.edition}</p>
            <h2 className="mt-4 font-serif text-4xl font-medium md:text-5xl">{latest.title}</h2>
            <p className="mt-2 font-serif text-xl italic text-gold-bright">{latest.major}</p>
          </div>
          <div className="flex flex-col justify-center gap-6 p-10 md:p-14">
            <dl className="grid grid-cols-2 gap-6">
              <div>
                <dt className="eyebrow">Date</dt>
                <dd className="mt-2 font-serif text-2xl text-ink">{latest.dateLabel}</dd>
              </div>
              <div>
                <dt className="eyebrow">Field</dt>
                <dd className="mt-2 font-serif text-2xl text-ink">{latest.field.length} players</dd>
              </div>
              <div className="col-span-2">
                <dt className="eyebrow">Venue</dt>
                <dd className="mt-2 font-serif text-2xl text-ink">
                  {latest.venue}
                  <span className="block text-base not-italic text-muted">{latest.location}</span>
                </dd>
              </div>
            </dl>
            <span className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep transition-transform duration-500 group-hover:translate-x-1">
              Event details →
            </span>
          </div>
        </Link>
      </section>

      {/* The Black Jacket */}
      <section className="reveal-on-scroll mx-auto grid max-w-6xl gap-12 px-6 pb-24 md:grid-cols-2 md:items-center">
        <div>
          <SectionHeading eyebrow="The Prize" title="The Black Jack-et" />
          <div className="space-y-5 text-lg leading-relaxed text-ink-soft">
            <p>
              Augusta has its green one. We have ours: a black jacket acquired at the Iowa City
              Goodwill for the princely sum of six dollars.
            </p>
            <p>
              The champion is required to wear it proudly for the rest of the day — through
              dinner, drinks and any casino activities — until concluded by showering. A year later
              they host the Champion Dinner and defend it.
            </p>
          </div>
        </div>
        <div className="border border-gold/40 bg-white/70 p-10 backdrop-blur">
          <p className="eyebrow">Roll of Champions</p>
          <ul className="mt-6 divide-y divide-line">
            {champions.map((event) => (
              <li key={event.slug} className="flex items-baseline justify-between gap-6 py-5">
                <span>
                  <span className="block font-serif text-2xl text-ink">
                    {event.champion ?? "To be engraved"}
                  </span>
                  <span className="text-sm text-muted">
                    {event.major} · {event.venue}
                  </span>
                </span>
                <span className="font-serif text-3xl text-gold-deep">{event.date.slice(0, 4)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Members teaser */}
      <section className="reveal-on-scroll mx-auto max-w-6xl px-6 pb-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="The Membership" title={`${members.length} Swammers, one jacket`} />
          <Link
            href="/members"
            className="mb-10 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep hover:text-ink"
          >
            Meet the members →
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
          {members.map((m) => (
            <li key={m.slug} className="bg-white/80 p-6">
              <p className="font-serif text-xl text-ink">{m.name}</p>
              <p className="mt-1 text-sm italic text-muted">{m.nickname}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
