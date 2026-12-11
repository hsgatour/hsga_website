// The course vote for the next event: one open poll at a time, courses members nominate
// from the map, and one vote per member per poll (changeable while the poll is open).
import type { Course } from "./courses";
import { NOMINATIONS_PER_MEMBER } from "./courses";
import { db } from "./db";
import { members } from "./members";

export const hasDatabase = () => !!(process.env.DATABASE_URL ?? process.env.STORAGE_URL);

export type Poll = { id: number; title: string; is_open: boolean; created_at: string; closed_at: string | null };

export type Nomination = {
  id: number;
  osm_key: string;
  name: string;
  locality: string | null;
  lat: number;
  lon: number;
  holes: number | null;
  website: string | null;
  note: string | null;
  nominated_by: number | null;
  nominator: string | null;
  votes: number;
  voters: string[];
};

/** A login's display name: the member's name when linked to one, else the username. */
function displayName(username: string | null, slug: string | null) {
  if (!username) return null;
  return members.find((m) => m.slug === slug)?.name ?? username;
}

export async function openPoll(): Promise<Poll | null> {
  const [poll] = (await db()`
    SELECT id, title, is_open, created_at::text, closed_at::text FROM course_polls WHERE is_open`) as Poll[];
  return poll ?? null;
}

export async function lastClosedPoll(): Promise<Poll | null> {
  const [poll] = (await db()`
    SELECT id, title, is_open, created_at::text, closed_at::text FROM course_polls
    WHERE NOT is_open ORDER BY closed_at DESC NULLS LAST, id DESC LIMIT 1`) as Poll[];
  return poll ?? null;
}

/** A poll's nominations, most votes first (ties: earliest nominated first). */
export async function nominations(pollId: number): Promise<Nomination[]> {
  const sql = db();
  const rows = (await sql`
    SELECT n.id, n.osm_key, n.name, n.locality, n.lat, n.lon, n.holes, n.website, n.note, n.nominated_by,
           u.username AS nominator_username, u.member_slug AS nominator_slug
    FROM course_nominations n LEFT JOIN users u ON u.id = n.nominated_by
    WHERE n.poll_id = ${pollId}
    ORDER BY n.created_at, n.id`) as (Omit<Nomination, "nominator" | "votes" | "voters"> & {
    nominator_username: string | null;
    nominator_slug: string | null;
  })[];
  const votes = (await sql`
    SELECT v.nomination_id, u.username, u.member_slug
    FROM course_votes v JOIN users u ON u.id = v.user_id
    WHERE v.poll_id = ${pollId}
    ORDER BY v.voted_at`) as { nomination_id: number; username: string; member_slug: string | null }[];

  return rows
    .map(({ nominator_username, nominator_slug, ...n }) => {
      const mine = votes.filter((v) => v.nomination_id === n.id);
      return {
        ...n,
        nominator: displayName(nominator_username, nominator_slug),
        votes: mine.length,
        voters: mine.map((v) => displayName(v.username, v.member_slug) ?? v.username),
      };
    })
    .sort((a, b) => b.votes - a.votes);
}

/** The nomination this user voted for in a poll, if any. */
export async function myVote(pollId: number, userId: number): Promise<number | null> {
  const [row] = (await db()`
    SELECT nomination_id FROM course_votes WHERE poll_id = ${pollId} AND user_id = ${userId}`) as {
    nomination_id: number;
  }[];
  return row?.nomination_id ?? null;
}

type Result = { error: string } | { ok: true };

export async function nominate(course: Course, note: string | null, userId: number): Promise<Result> {
  const sql = db();
  const poll = await openPoll();
  if (!poll) return { error: "Voting is closed. An admin can start the next vote." };
  const [{ count }] = (await sql`
    SELECT count(*)::int AS count FROM course_nominations WHERE poll_id = ${poll.id} AND nominated_by = ${userId}`) as {
    count: number;
  }[];
  if (count >= NOMINATIONS_PER_MEMBER) {
    return { error: `You’ve nominated ${NOMINATIONS_PER_MEMBER} courses for this vote. Withdraw one to add another.` };
  }
  const inserted = await sql`
    INSERT INTO course_nominations (poll_id, osm_key, name, locality, lat, lon, holes, website, note, nominated_by)
    SELECT ${poll.id}, ${course.key}, ${course.name}, ${course.locality ?? null}, ${course.lat}, ${course.lon},
           ${course.holes ?? null}, ${course.website ?? null}, ${note}, ${userId}
    WHERE EXISTS (SELECT 1 FROM course_polls WHERE id = ${poll.id} AND is_open)
    ON CONFLICT (poll_id, osm_key) DO NOTHING
    RETURNING id`;
  if (inserted.length === 0) return { error: `${course.name} is already on the ballot.` };
  return { ok: true };
}

/** Removes a nomination (and its votes). Its nominator or an admin only, while the poll is open. */
export async function withdraw(nominationId: number, userId: number, isAdmin: boolean): Promise<Result> {
  const removed = await db()`
    DELETE FROM course_nominations n USING course_polls p
    WHERE n.id = ${nominationId} AND p.id = n.poll_id AND p.is_open
      AND (n.nominated_by = ${userId} OR ${isAdmin}::boolean)
    RETURNING n.id`;
  return removed.length ? { ok: true } : { error: "You can only withdraw your own nominations." };
}

/** Casts or moves the user's vote. Only counts while the nomination's poll is open. */
export async function vote(nominationId: number, userId: number): Promise<Result> {
  const cast = await db()`
    INSERT INTO course_votes (poll_id, user_id, nomination_id)
    SELECT n.poll_id, ${userId}, n.id
    FROM course_nominations n JOIN course_polls p ON p.id = n.poll_id AND p.is_open
    WHERE n.id = ${nominationId}
    ON CONFLICT (poll_id, user_id) DO UPDATE SET nomination_id = EXCLUDED.nomination_id, voted_at = now()
    RETURNING poll_id`;
  return cast.length ? { ok: true } : { error: "Voting on that course has closed." };
}

export async function unvote(userId: number): Promise<void> {
  await db()`
    DELETE FROM course_votes v USING course_polls p
    WHERE v.user_id = ${userId} AND p.id = v.poll_id AND p.is_open`;
}

export async function closePoll(): Promise<void> {
  await db()`UPDATE course_polls SET is_open = false, closed_at = now() WHERE is_open`;
}

export async function startPoll(title: string, userId: number): Promise<Result> {
  const started = await db()`
    INSERT INTO course_polls (title, created_by)
    SELECT ${title}, ${userId} WHERE NOT EXISTS (SELECT 1 FROM course_polls WHERE is_open)
    RETURNING id`;
  return started.length ? { ok: true } : { error: "A vote is already open. Close it first." };
}
