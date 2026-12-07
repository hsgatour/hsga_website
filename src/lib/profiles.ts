// Profile fields members edit themselves, layered over the defaults in members.ts.
// Name, photo, status, office and Hawkeye career stay in code on purpose.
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

/** All members with their edits applied. */
export async function membersWithProfiles(): Promise<Member[]> {
  const [profiles, entries] = await Promise.all([loadProfiles(), handicapEntries()]);
  return members.map((m) => withEntries(apply(m, profiles.find((p) => p.member_slug === m.slug)), entries));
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
