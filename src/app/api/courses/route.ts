import { NextResponse, type NextRequest } from "next/server";

// Never build this answer ahead of time; the Cache-Control header below does the caching.
export const dynamic = "force-dynamic";
import { DEFAULT_RADIUS, RADII, validLatLon } from "@/lib/courses";
import { coursesNear } from "@/lib/osm";

// GET /api/courses?lat=41.66&lon=-91.53&radius=25 → { courses: Course[] }
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  // Rounded to about 100 m so nearby searches share one cached answer.
  const lat = Math.round(Number(p.get("lat")) * 1000) / 1000;
  const lon = Math.round(Number(p.get("lon")) * 1000) / 1000;
  const asked = Number(p.get("radius") ?? DEFAULT_RADIUS);
  const radius = (RADII as readonly number[]).includes(asked) ? asked : DEFAULT_RADIUS;
  if (!p.get("lat") || !p.get("lon") || !validLatLon(lat, lon)) {
    return NextResponse.json({ error: "Pick a place on the map first." }, { status: 400 });
  }
  try {
    const courses = await coursesNear(lat, lon, radius);
    // Keep a list of courses for a day; keep an empty one only briefly, in case it was a hiccup.
    const cache = courses.length
      ? "public, s-maxage=86400, stale-while-revalidate=604800"
      : "public, s-maxage=300";
    return NextResponse.json({ courses }, { headers: { "Cache-Control": cache } });
  } catch (err) {
    console.error("courses: map search failed", err);
    return NextResponse.json(
      { error: "The course map is busy right now. Try again in a minute." },
      { status: 502 },
    );
  }
}
