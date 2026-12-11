import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/PageHero";
import { currentUser, type User } from "@/lib/auth";
import { NOMINATIONS_PER_MEMBER } from "@/lib/courses";
import {
  hasDatabase,
  lastClosedPoll,
  myVote,
  nominations,
  openPoll,
  type Nomination,
  type Poll,
} from "@/lib/courseVotes";
import { Ballot, PollAdmin } from "./Ballot";
import { CourseFinder } from "./CourseFinder";

export const metadata: Metadata = {
  title: "Courses",
  description: "Find golf courses near any town and vote on where the HSGA Tour plays next.",
};

// Votes change all the time and depend on who is looking.
export const dynamic = "force-dynamic";

type BallotData = { poll: Poll | null; nominations: Nomination[]; myVote: number | null; failed?: boolean };

async function loadBallot(user: User | null): Promise<BallotData> {
  if (!hasDatabase()) return { poll: null, nominations: [], myVote: null };
  try {
    const poll = (await openPoll()) ?? (await lastClosedPoll());
    if (!poll) return { poll: null, nominations: [], myVote: null };
    const [noms, vote] = await Promise.all([
      nominations(poll.id),
      user ? myVote(poll.id, user.id) : Promise.resolve(null),
    ]);
    return { poll, nominations: noms, myVote: vote };
  } catch (err) {
    console.error("courses: could not load the vote", err);
    return { poll: null, nominations: [], myVote: null, failed: true };
  }
}

export default async function CoursesPage() {
  const user = hasDatabase() ? await currentUser().catch(() => null) : null;
  const member = user && !user.must_change_password ? user : null;
  const { poll, nominations: noms, myVote: vote, failed } = await loadBallot(member);
  const open = !!poll?.is_open;
  const mineCount = member ? noms.filter((n) => n.nominated_by === member.id).length : 0;

  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={open ? "Vote · Next event" : poll ? "Results" : "The next event"}
            title={poll?.title ?? "Where do we play next?"}
          />
          <a
            href="#find"
            className="mb-10 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-gold-deep hover:text-fg"
          >
            Find a course ↓
          </a>
        </div>

        <p className="-mt-4 mb-8 max-w-2xl text-lg leading-relaxed text-fg-soft">
          {open
            ? `Members nominate up to ${NOMINATIONS_PER_MEMBER} courses each from the map below, then everyone gets one vote. You can move your vote until voting closes.`
            : poll
              ? "Voting is closed. An admin can open the vote for the next event."
              : "Search the map for courses near any town. Once voting opens, members can nominate courses and vote on where the Tour plays next."}
        </p>

        {failed ? (
          <p className="rounded-2xl border border-line px-6 py-8 text-center text-muted">
            The ballot couldn’t be loaded just now. Refresh the page to try again.
          </p>
        ) : poll ? (
          <Ballot
            nominations={noms}
            open={open}
            myVote={vote}
            userId={member?.id ?? null}
            isAdmin={!!member?.is_admin}
            canVote={!!member}
            showVoters={!!member}
          />
        ) : null}

        {!member && open ? (
          <p className="mt-6 text-muted">
            <Link href="/login" className="text-gold-deep underline-offset-4 hover:underline">
              Log in
            </Link>{" "}
            to nominate courses and vote.
          </p>
        ) : null}

        {member?.is_admin && hasDatabase() && !failed ? (
          <div className="mt-8 max-w-md rounded-2xl border border-line bg-surface p-6">
            <p className="eyebrow mb-4">Admin</p>
            <PollAdmin open={open} />
          </div>
        ) : null}
      </section>

      <section id="find" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20">
        <SectionHeading eyebrow="Course finder" title="Find a course" />
        <CourseFinder
          nominatedKeys={open ? noms.map((n) => n.osm_key) : []}
          canNominate={!!member && open && mineCount < NOMINATIONS_PER_MEMBER}
          loggedIn={!!member}
          pollOpen={open}
        />
      </section>
    </>
  );
}
