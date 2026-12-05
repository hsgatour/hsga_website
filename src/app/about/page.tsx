import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { members } from "@/lib/members";
import { commissioner } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "How a Homecoming 2025 round at Riverside became the Hawkeye Swammer Golf Association.",
};

const timeline = [
  {
    when: "Before",
    title: "The Hawkeye years",
    body: "Long before anyone owned a driver, the members spent their mornings staring at the black line on the bottom of a pool as University of Iowa swimmers. The competitiveness never left; it just needed a new venue.",
    href: undefined,
  },
  {
    when: "Sept 2025",
    title: "The Homecoming Major",
    body: "Back in Iowa for Homecoming weekend, four former swimmers — Forrest White, Michal Brzus, Isaak Webb and RJ Hemmingsen — teed it up at Blue Top Ridge at Riverside on September 26 for the first Black Jack-et Championship. Handicap stroke play, a McDonald’s Champions Breakfast and a six-dollar Goodwill jacket on the line. Forrest White won it, wore it, and the Association was born.",
    href: "/tour/events/homecoming-major-2025",
  },
  {
    when: "April 2026",
    title: "The Bachelor Major",
    body: "Weston Credit’s bachelor weekend took the Tour to Mistwood outside Chicago. The field doubled to eight with the rookie class of Weston, Matt Kamin, Steve Fiolic and Jack Smith. Forrest hosted the first Champion Dinner, and RJ Hemmingsen took the Jacket.",
    href: "/tour/events/bachelor-major-2026",
  },
  {
    when: "2026",
    title: "Not a Golf Trip",
    body: "Weston got married, and the Association travelled to Michigan to celebrate. It was not a golf trip. Stoatin Brae was played anyway. No jacket was on the line.",
    href: "/tour/events/not-a-golf-trip-2026",
  },
  {
    when: "Aug 2026",
    title: "Steve’s Wedding Major",
    body: "Hours before his wedding, Steve Fiolic hosted the Fiolic Invitational at Quail Creek: nine holes, a field of twelve and two new members in Kelly Hackett and Sam Dumford. Michal Brzus won the Black Jacket.",
    href: "/tour/events/steves-wedding-major-2026",
  },
  {
    when: "Next",
    title: "The road ahead",
    body: "More Majors, more members, and a jacket that never gets washed. The Commissioner will announce the next stop.",
    href: undefined,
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
  const officers = [
    { role: commissioner.title, name: commissioner.name, href: "/tour#commissioner" },
    ...members
      .filter((m) => m.office)
      .map((m) => ({ role: `${m.office} of the Association`, name: m.name, href: "/members" })),
  ];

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
                className="absolute -left-[7px] top-2 h-3.5 w-3.5 rotate-45 border border-gold bg-surface"
                aria-hidden
              />
              <p className="eyebrow">{item.when}</p>
              <h3 className="mt-2 font-serif text-3xl text-fg">{item.title}</h3>
              <p className="mt-4 text-lg leading-relaxed text-fg-soft">{item.body}</p>
              {item.href ? (
                <Link
                  href={item.href}
                  className="mt-4 inline-block text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-gold-deep hover:text-fg"
                >
                  Event page →
                </Link>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <section className="reveal-on-scroll mx-auto max-w-4xl px-6 pb-24">
        <SectionHeading eyebrow="Leadership" title="Officers" />
        <dl className="divide-y divide-line border-y border-line">
          {officers.map((o) => (
            <div key={o.role} className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between">
              <dt className="eyebrow">{o.role}</dt>
              <dd className="font-serif text-2xl text-fg">
                <Link href={o.href} className="hover:text-gold-deep">
                  {o.name}
                </Link>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="reveal-on-scroll mx-auto max-w-6xl px-6 pb-28">
        <SectionHeading eyebrow="Traditions" title="How we do things" />
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
          {traditions.map((t) => (
            <div key={t.name} className="bg-surface/80 p-8 md:p-10">
              <h3 className="font-serif text-2xl text-fg">{t.name}</h3>
              <p className="mt-3 leading-relaxed text-fg-soft">{t.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
