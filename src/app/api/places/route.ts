import { NextResponse, type NextRequest } from "next/server";
import { searchPlaces } from "@/lib/osm";

// GET /api/places?q=Ames → { places: Place[] }
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().replace(/\s+/g, " ").toLowerCase().slice(0, 120);
  if (q.length < 2) return NextResponse.json({ error: "Type a town, ZIP code or course." }, { status: 400 });
  try {
    const places = await searchPlaces(q);
    return NextResponse.json(
      { places },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } },
    );
  } catch (err) {
    console.error("places: search failed", err);
    return NextResponse.json({ error: "Search isn’t answering right now. Try again in a minute." }, { status: 502 });
  }
}
