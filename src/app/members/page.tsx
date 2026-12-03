import type { Metadata } from "next";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { MemberGrid, type WinsByName } from "@/components/MemberGrid";
import { PageHero } from "@/components/PageHero";
import { championships } from "@/lib/events";
import { members } from "@/lib/members";

export const metadata: Metadata = {
  title: "Members",
  description: "The members of the Hawkeye Swammer Golf Association.",
};

export default function MembersPage() {
  const wins: WinsByName = {};
  for (const e of championships) {
    if (!e.champion) continue;
    (wins[e.champion] ??= []).push({ slug: e.slug, name: e.name, year: e.year });
  }

  const founders = members.filter((m) => m.status === "Founding Member");
  const rookies = members.filter((m) => m.status !== "Founding Member");

  return (
    <>
      <PageHero eyebrow="The Membership" title="Members">
        <p>
          Former Hawkeye swimmers who traded the pool for the fairway. Select a player for their
          profile, Hawkeye career and handicap history.
        </p>
      </PageHero>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <p className="eyebrow mb-8">Founding Members · Homecoming 2025</p>
        <MemberGrid members={founders} wins={wins} />
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <p className="eyebrow mb-8">Rookie Class · Bachelor Major 2026</p>
        <MemberGrid members={rookies} wins={wins} />
      </section>

      {/* Legend */}
      <section className="mx-auto max-w-6xl px-6 pb-28">
        <div className="flex flex-col gap-5 border-t border-line pt-8 text-sm text-ink-soft sm:flex-row sm:gap-10">
          <p className="flex items-center gap-3">
            <BlackJacketEmblem size={30} />
            <span>
              <span className="font-semibold text-ink">Black Jack-et Champion</span> — has won a
              Black Jack-et Championship Major. A number marks multiple wins.
            </span>
          </p>
          <p className="flex items-center gap-3">
            <span className="bg-gold-bright px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-ink">
              Office
            </span>
            <span>Officer of the Association.</span>
          </p>
          <p className="flex items-center gap-3">
            <span className="font-serif text-2xl text-ink">HCP</span>
            <span>Current handicap index.</span>
          </p>
        </div>
      </section>
    </>
  );
}
