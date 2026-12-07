import type { Metadata } from "next";
import { BlackJacketEmblem } from "@/components/BlackJacketEmblem";
import { MemberGrid, type WinsByName } from "@/components/MemberGrid";
import { PageHero } from "@/components/PageHero";
import { championships, events } from "@/lib/events";
import { members as defaultMembers } from "@/lib/members";
import { membersWithProfiles } from "@/lib/profiles";

export const metadata: Metadata = {
  title: "Members",
  description: "The members of the Hawkeye Swammer Golf Association.",
};

// Built once and rebuilt whenever a member saves their profile (see revalidatePath in the profile action).
export const dynamic = "force-static";

export default async function MembersPage() {
  const members = await membersWithProfiles().catch((err) => {
    console.error("members: could not load profile edits", err);
    return defaultMembers;
  });
  const wins: WinsByName = {};
  for (const e of championships) {
    if (!e.champion) continue;
    (wins[e.champion] ??= []).push({ slug: e.slug, name: e.name, year: e.year });
  }

  // One section per class, in the order members joined: founders first, then each rookie class.
  const classes = [...events]
    .sort((a, b) => a.order - b.order)
    .map((event, i) => ({
      event,
      label:
        i === 0
          ? `Founding Members · ${event.name.replace(/^The /, "")} ${event.year}`
          : `Rookie Class · ${event.name.replace(/^The /, "")} ${event.year}`,
      members: members.filter((m) => m.debut === event.slug),
    }))
    .filter((c) => c.members.length > 0);
  const honorary = members.filter((m) => m.status === "Honorary Member");

  return (
    <>
      <PageHero eyebrow="The Membership" title="Members">
        <p>
          Former Hawkeye swimmers, and the company they keep, who traded the pool for the fairway. Select a player for their
          profile, Hawkeye career and handicap history.
        </p>
      </PageHero>

      {classes.map((c) => (
        <section key={c.event.slug} className="mx-auto max-w-6xl px-6 pb-20">
          <p className="eyebrow mb-8">{c.label}</p>
          <MemberGrid members={c.members} wins={wins} />
        </section>
      ))}

      {honorary.length > 0 ? (
        <section className="mx-auto max-w-6xl px-6 pb-20">
          <p className="eyebrow mb-8">Honorary Members</p>
          <MemberGrid members={honorary} wins={wins} />
        </section>
      ) : null}

      {/* Legend */}
      <section className="mx-auto max-w-6xl px-6 pb-28">
        <div className="flex flex-col gap-5 border-t border-line pt-8 text-sm text-fg-soft sm:flex-row sm:gap-10">
          <p className="flex items-center gap-3">
            <BlackJacketEmblem size={30} />
            <span>
              <span className="font-semibold text-fg">Black Jack-et Champion</span> — has won a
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
            <span className="font-serif text-2xl text-fg">HCP</span>
            <span>Current handicap index.</span>
          </p>
        </div>
      </section>
    </>
  );
}
