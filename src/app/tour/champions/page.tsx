import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { SectionHeading } from "@/components/PageHero";
import { championships } from "@/lib/events";
import { members } from "@/lib/members";

export const metadata: Metadata = {
  title: "Champions",
  description: "Roll of Black Jack-et champions.",
};

export default function ChampionsPage() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <SectionHeading eyebrow="Roll of Champions" title="The Black Jack-et" />
      <p className="-mt-4 mb-12 max-w-2xl text-lg leading-relaxed text-fg-soft">
        Acquired at the Iowa City Goodwill for six dollars. Worn by the champion for the rest of the
        day, until concluded by showering. Defended a Major later.
      </p>

      <ol className="grid gap-6 md:grid-cols-3">
        {championships.map((event) => {
          const member = members.find((m) => m.name === event.champion);
          return (
            <li key={event.slug} className="reveal-on-scroll">
              <Link
                href={`/tour/events/${event.slug}`}
                className="group block border border-line bg-surface transition-shadow duration-500 hover:shadow-[0_30px_60px_-35px_rgba(148,112,29,0.6)]"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-surface-2">
                  {member ? (
                    <Image
                      src={member.photo}
                      alt={member.name}
                      placeholder="blur"
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover object-top transition-transform duration-[1200ms] group-hover:scale-[1.04]"
                    />
                  ) : null}
                  <span className="absolute right-3 top-3">
                    <BlackJacketEmblem />
                  </span>
                  <span className="absolute bottom-0 left-0 bg-ink px-4 py-2 font-serif text-3xl text-gold-bright">
                    {event.year}
                  </span>
                </div>
                <div className="p-6">
                  <p className="font-serif text-2xl text-fg">{event.champion}</p>
                  <p className="mt-1 text-sm text-muted">
                    {event.name} · {event.venue}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
