// Profile fields members edit themselves, layered over the defaults in members.ts.
// Name, photo, status, office and Hawkeye career stay in code on purpose.
import type { Bag, Club } from "./clubs";
import { db } from "./db";
import { members, type Member } from "./members";

export const LIMITS = { nickname: 40, hometown: 60, bio: 700, signature: 30, signatures: 4 } as const;

export type Profile = {
  member_slug: string;
  nickname: string | null;
  hometown: string | null;
  bio: string | null;
  signatures: string[] | null;
};

export type HandicapEntry = { id: number; member_slug: string; value: number; recorded_on: string };

export const HANDICAP_MAX = 54;

/** "2026-12-06" -> "Dec 6 ’26" */
export function entryLabel(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const month = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  return `${month} ${d} ’${String(y).slice(2)}`;
}

export type EditableFields = Pick<Member, "nickname" | "hometown" | "bio" | "signatures">;

async function loadProfiles(): Promise<Profile[]> {
  if (!process.env.DATABASE_URL && !process.env.STORAGE_URL) return []; // e.g. the GitHub CI build
  return (await db()`SELECT member_slug, nickname, hometown, bio, signatures FROM profiles`) as Profile[];
}

export async function handicapEntries(slug?: string): Promise<HandicapEntry[]> {
  if (!process.env.DATABASE_URL && !process.env.STORAGE_URL) return [];
  const sql = db();
  return (await (slug
    ? sql`SELECT id, member_slug, value::float8 AS value, recorded_on::text AS recorded_on
          FROM handicap_entries WHERE member_slug = ${slug} ORDER BY recorded_on, id`
    : sql`SELECT id, member_slug, value::float8 AS value, recorded_on::text AS recorded_on
          FROM handicap_entries ORDER BY recorded_on, id`)) as HandicapEntry[];
}

/** Official event handicaps from members.ts first, then entered ones in date order. */
function withEntries(member: Member, entries: HandicapEntry[]): Member {
  const mine = entries.filter((e) => e.member_slug === member.slug);
  if (mine.length === 0) return member;
  return {
    ...member,
    handicap: [...member.handicap, ...mine.map((e) => ({ label: entryLabel(e.recorded_on), value: e.value }))],
  };
}

function apply(member: Member, p: Profile | undefined): Member {
  if (!p) return member;
  return {
    ...member,
    nickname: p.nickname ?? member.nickname,
    hometown: p.hometown ?? member.hometown,
    bio: p.bio ?? member.bio,
    signatures: p.signatures ?? member.signatures,
  };
}

const hasDb = () => !!(process.env.DATABASE_URL || process.env.STORAGE_URL);

/** A member's bags, newest first. */
export async function bagsFor(slug: string): Promise<Bag[]> {
  if (!hasDb()) return [];
  return (await db()`
    SELECT id, saved_on::text AS saved_on, clubs FROM bags WHERE member_slug = ${slug} ORDER BY saved_on DESC, id DESC
  `) as Bag[];
}

/** Each member's newest bag. */
async function currentBags(): Promise<(Bag & { member_slug: string })[]> {
  if (!hasDb()) return [];
  return (await db()`
    SELECT DISTINCT ON (member_slug) id, member_slug, saved_on::text AS saved_on, clubs
    FROM bags ORDER BY member_slug, saved_on DESC, id DESC
  `) as (Bag & { member_slug: string })[];
}

/** Saves a bag. A second save on the same day replaces that day's snapshot. */
export async function saveBag(slug: string, clubs: Club[], userId: number, today: string) {
  const sql = db();
  const json = JSON.stringify(clubs);
  const updated = await sql`
    UPDATE bags SET clubs = ${json}::jsonb, created_by = ${userId}, created_at = now()
    WHERE id = (SELECT id FROM bags WHERE member_slug = ${slug} AND saved_on = ${today} ORDER BY id DESC LIMIT 1)
    RETURNING id
  `;
  if (updated.length === 0) {
    await sql`INSERT INTO bags (member_slug, saved_on, clubs, created_by)
              VALUES (${slug}, ${today}, ${json}::jsonb, ${userId})`;
  }
}

/** Which member a saved bag belongs to, or undefined if there's no such bag. */
export async function bagOwner(id: number): Promise<string | undefined> {
  const [row] = (await db()`SELECT member_slug FROM bags WHERE id = ${id}`) as { member_slug: string }[];
  return row?.member_slug;
}

/** Replaces the clubs in one saved bag. Its date stays the same. */
export async function updateBag(id: number, clubs: Club[], userId: number) {
  await db()`UPDATE bags SET clubs = ${JSON.stringify(clubs)}::jsonb, created_by = ${userId} WHERE id = ${id}`;
}

export async function deleteBag(id: number) {
  await db()`DELETE FROM bags WHERE id = ${id}`;
}

/** All members with their edits applied. */
export async function membersWithProfiles(): Promise<Member[]> {
  const [profiles, entries, bags] = await Promise.all([loadProfiles(), handicapEntries(), currentBags()]);
  return members.map((m) => {
    const merged = withEntries(apply(m, profiles.find((p) => p.member_slug === m.slug)), entries);
    const bag = bags.find((b) => b.member_slug === m.slug);
    return bag && bag.clubs.length > 0 ? { ...merged, bag: { savedOn: bag.saved_on, clubs: bag.clubs } } : merged;
  });
}

export async function memberWithProfile(slug: string): Promise<Member | undefined> {
  const member = members.find((m) => m.slug === slug);
  if (!member) return undefined;
  const [p] = (await db()`
    SELECT member_slug, nickname, hometown, bio, signatures FROM profiles WHERE member_slug = ${slug}
  `) as Profile[];
  return apply(member, p);
}

export async function saveProfile(slug: string, fields: EditableFields, userId: number) {
  await db()`
    INSERT INTO profiles (member_slug, nickname, hometown, bio, signatures, updated_by)
    VALUES (${slug}, ${fields.nickname}, ${fields.hometown ?? null}, ${fields.bio}, ${fields.signatures}, ${userId})
    ON CONFLICT (member_slug) DO UPDATE SET
      nickname = EXCLUDED.nickname, hometown = EXCLUDED.hometown, bio = EXCLUDED.bio,
      signatures = EXCLUDED.signatures, updated_at = now(), updated_by = EXCLUDED.updated_by
  `;
}
