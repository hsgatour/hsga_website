import type { Metadata } from "next";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { SectionHeading } from "@/components/PageHero";
import { majorRules, otherEventRules, standardRules, undecided } from "@/lib/rules";

export const metadata: Metadata = {
  title: "Rules",
  description: "Competition rules of the HSGA Tour: the Rules of Golf and the Major Rules.",
};

export default function RulesPage() {
  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pt-20">
        <SectionHeading eyebrow="All Tour play" title="Standard Rules" />
        <p className="-mt-4 text-lg leading-relaxed text-ink-soft">{standardRules.intro}</p>
        <a
          href={standardRules.link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-gold-deep hover:text-ink"
        >
          {standardRules.link.label} ↗
        </a>
        <dl className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2">
          {standardRules.rules.map((r) => (
            <div key={r.title} className="bg-white/85 p-6">
              <dt className="font-serif text-xl text-ink">{r.title}</dt>
              <dd className="mt-2 leading-relaxed text-ink-soft">{r.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-4xl px-6 pt-24">
        <div className="flex items-center gap-4">
          <BlackJacketEmblem size={44} />
          <div>
            <p className="eyebrow">The Black Jack-et Championship</p>
            <h2 className="mt-1 font-serif text-4xl font-medium text-ink md:text-5xl">Major Rules</h2>
          </div>
        </div>
        <p className="mt-6 text-lg leading-relaxed text-ink-soft">
          In addition to the Standard Rules, every Major is played under these conditions.
        </p>
        <ol className="mt-10 border-t border-line">
          {majorRules.map((r, i) => (
            <li key={r.title} className="reveal-on-scroll grid gap-2 border-b border-line py-6 sm:grid-cols-[4rem_12rem_1fr] sm:gap-6">
              <span className="font-serif text-3xl text-gold-deep">{i + 1}</span>
              <span className="font-serif text-2xl text-ink">{r.title}</span>
              <span className="leading-relaxed text-ink-soft">{r.body}</span>
            </li>
          ))}
        </ol>

        <div className="mt-12 border border-dashed border-gold/60 bg-white/60 p-6 sm:p-8">
          <p className="eyebrow">Pending the Commissioner’s ruling</p>
          <ul className="mt-4 space-y-3">
            {undecided.map((q) => (
              <li key={q} className="flex gap-3 text-ink-soft">
                <span className="text-gold" aria-hidden>
                  ◆
                </span>
                {q}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-28 pt-24">
        <SectionHeading eyebrow="Off the Major schedule" title="Other Tour Events" />
        <p className="-mt-4 text-lg leading-relaxed text-ink-soft">{otherEventRules}</p>
      </section>
    </>
  );
}
