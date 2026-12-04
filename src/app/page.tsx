import Image from "next/image";
import Link from "next/link";
import seal from "@/assets/hsga-seal.png";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { SectionHeading } from "@/components/PageHero";
import { championships, eventsNewestFirst, toRoman } from "@/lib/events";
import { site } from "@/lib/site";

export default function Home() {
  const latest = eventsNewestFirst[0];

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
            href="/tour"
            className="rounded-full bg-gold-bright px-8 py-4 text-[0.75rem] font-bold uppercase tracking-[0.24em] text-ink shadow-[0_8px_22px_-8px_rgba(200,160,60,0.9)] transition-all duration-300 hover:-translate-y-px hover:bg-gold"
          >
            The HSGA Tour
          </Link>
          <Link
            href="/about"
            className="rounded-full border border-ink/20 px-8 py-4 text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-ink transition-colors duration-300 hover:border-gold hover:text-gold-deep"
          >
            Our Story
          </Link>
        </div>
      </section>

      {/* Latest event */}
      <section className="reveal-on-scroll mx-auto max-w-6xl px-6 pb-24">
        <Link
          href={`/tour/events/${latest.slug}`}
          className="group grid overflow-hidden border border-line bg-white shadow-[0_30px_60px_-40px_rgba(13,13,12,0.35)] md:grid-cols-[1.1fr_1fr]"
        >
          <div className="flex flex-col justify-center bg-ink p-10 text-white md:p-14">
            <p className="eyebrow text-gold!">Latest · Tour Event {toRoman(latest.order)}</p>
            <h2 className="mt-4 font-serif text-4xl font-medium md:text-5xl">{latest.name}</h2>
            <p className="mt-2 font-serif text-xl italic text-gold-bright">{latest.series}</p>
          </div>
          <div className="flex flex-col justify-center gap-6 p-10 md:p-14">
            <dl className="grid gap-6">
              <div>
                <dt className="eyebrow">Venue</dt>
                <dd className="mt-2 font-serif text-2xl text-ink">
                  {latest.venue}
                  <span className="block text-base text-muted">{latest.location}</span>
                </dd>
              </div>
              {latest.champion ? (
                <div>
                  <dt className="eyebrow">Champion</dt>
                  <dd className="mt-2 flex items-center gap-3 font-serif text-2xl text-ink">
                    <BlackJacketEmblem size={32} />
                    {latest.champion}
                  </dd>
                </div>
              ) : null}
            </dl>
            <span className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep transition-transform duration-500 group-hover:translate-x-1">
              Event details →
            </span>
          </div>
        </Link>
      </section>

      {/* The Black Jacket */}
      <section className="reveal-on-scroll mx-auto grid max-w-6xl gap-12 px-6 pb-28 md:grid-cols-2 md:items-center">
        <div>
          <SectionHeading eyebrow="The Prize" title="The Black Jack-et" />
          <div className="space-y-5 text-lg leading-relaxed text-ink-soft">
            <p>
              Augusta has its green one. We have ours: a black jacket acquired at the Iowa City
              Goodwill for the princely sum of six dollars.
            </p>
            <p>
              The champion is required to wear it proudly for the rest of the day — through
              dinner, drinks and any casino activities — until concluded by showering. At the next
              Major they host the Champion Dinner and defend it.
            </p>
          </div>
        </div>
        <div className="border border-gold/40 bg-white/70 p-6 backdrop-blur sm:p-10">
          <p className="eyebrow">Roll of Champions</p>
          <ul className="mt-6 divide-y divide-line">
            {championships.map((event) => (
              <li key={event.slug} className="flex items-center justify-between gap-3 py-5 sm:gap-6">
                <span className="flex min-w-0 items-center gap-3 sm:gap-4">
                  <BlackJacketEmblem size={34} />
                  <span className="min-w-0">
                    <span className="block font-serif text-xl break-words text-ink sm:text-2xl">
                      {event.champion}
                    </span>
                    <span className="text-sm text-muted">{event.name}</span>
                  </span>
                </span>
                <span className="shrink-0 font-serif text-2xl text-gold-deep sm:text-3xl">{event.year}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/tour/champions"
            className="mt-6 inline-block text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep hover:text-ink"
          >
            All champions →
          </Link>
        </div>
      </section>

    </>
  );
}
