import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, SectionHeading } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "About",
  description: "How a Homecoming 2025 round at Riverside became the Hawkeye Swammer Golf Association.",
};

const timeline = [
  {
    year: "Before",
    title: "The Hawkeye years",
    body: "Long before anyone owned a driver, the founding members spent their mornings staring at a black line on the bottom of a pool as University of Iowa swimmers. The competitiveness never left; it just needed a new venue.",
  },
  {
    year: "Sept 2025",
    title: "Homecoming 2025 — the first Major",
    body: "Back in Iowa City for Homecoming weekend, four former swimmers — Forrest White, Michal Brzus, Isaak Webb and RJ Hemmingsen — teed it up at Riverside Casino & Golf Resort on September 26 for the inaugural Black Jack-et Championship. Handicap-adjusted stroke play, a McDonald’s Champions Breakfast, and a $6 Goodwill jacket on the line. Forrest White won it, wore it, and the Association was born.",
  },
  {
    year: "April 2026",
    title: "The Swammer Major at Mistwood",
    body: "The Tour went on the road. The field doubled to eight with a rookie class of Weston Credit, Matt Kamin, Stjepan Fjolic and Jack Smith, and the defending champion hosted the first Champion Dinner before play at Mistwood Golf Club outside Chicago.",
  },
  {
    year: "Next",
    title: "The HSGA Tour",
    body: "A schedule of Majors, a growing membership and a jacket that never gets washed. The next stop will be announced here.",
  },
];

const traditions = [
  {
    name: "The Black Jack-et",
    body: "Awarded to the champion, to be worn for the remainder of the day until concluded by showering.",
  },
  {
    name: "The Champion Dinner",
    body: "The defending champion chooses the venue the night before the Major. Precedent says McDonald’s.",
  },
  {
    name: "The Format",
    body: "Handicap-adjusted individual stroke play, official GHIN handicaps, and the Rules of Golf — loosely interpreted at the turn.",
  },
  {
    name: "Hydration",
    body: "Mandatory hydration breaks. The Association takes no position on which beverages count.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="Our Story" title="Born at Homecoming">
        <p>
          The Hawkeye Swammer Golf Association is a private club of former University of Iowa
          swimmers who traded the pool for the fairway — with the same appetite for competition and
          considerably less discipline.
        </p>
      </PageHero>

      <section className="mx-auto max-w-4xl px-6 pb-24">
        <SectionHeading eyebrow="History" title="From one round to a Tour" />
        <ol className="relative border-l border-gold/50">
          {timeline.map((item) => (
            <li key={item.title} className="reveal-on-scroll relative pb-14 pl-10 last:pb-0">
              <span
                className="absolute -left-[7px] top-2 h-3.5 w-3.5 rotate-45 border border-gold bg-white"
                aria-hidden
              />
              <p className="eyebrow">{item.year}</p>
              <h3 className="mt-2 font-serif text-3xl text-ink">{item.title}</h3>
              <p className="mt-4 text-lg leading-relaxed text-ink-soft">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="reveal-on-scroll mx-auto max-w-6xl px-6 pb-28">
        <SectionHeading eyebrow="Traditions" title="How we do things" />
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
          {traditions.map((t) => (
            <div key={t.name} className="bg-white/80 p-8 md:p-10">
              <h3 className="font-serif text-2xl text-ink">{t.name}</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{t.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-12 text-center">
          <Link
            href="/events"
            className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep hover:text-ink"
          >
            See the Majors →
          </Link>
        </p>
      </section>
    </>
  );
}
