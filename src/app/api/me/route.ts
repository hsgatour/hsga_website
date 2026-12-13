import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { currentUser, LOGGED_IN_HINT } from "@/lib/auth";
import { members } from "@/lib/members";
import type { Me } from "@/lib/me";

function initialsOf(name: string) {
  const parts = name.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}

// GET /api/me → Me. Checks the real session, so the header never claims a login that has expired.
export async function GET() {
  const noStore = { "Cache-Control": "private, no-store" };
  const hasDb = !!(process.env.DATABASE_URL || process.env.STORAGE_URL);
  let user = null;
  try {
    user = hasDb ? await currentUser() : null;
  } catch (err) {
    // A database hiccup isn't a logout: leave the hint alone and let the header keep its state.
    console.error("me: session check failed", err);
    return NextResponse.json({ error: "Try again" }, { status: 503, headers: noStore });
  }

  if (!user) {
    // The session ended (expired, logged out elsewhere, password reset): drop the header hint too.
    const jar = await cookies();
    if (jar.get(LOGGED_IN_HINT)) jar.delete(LOGGED_IN_HINT);
    return NextResponse.json({ loggedIn: false } satisfies Me, { headers: noStore });
  }

  const member = members.find((m) => m.slug === user.member_slug);
  const name = member?.name ?? user.username;
  const me: Me = {
    loggedIn: true,
    name,
    firstName: name.split(" ")[0],
    initials: initialsOf(name),
    photo: member?.photo.src ?? null,
    isAdmin: user.is_admin,
  };
  return NextResponse.json(me, { headers: noStore });
}
