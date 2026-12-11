// Server-only calls to the free OpenStreetMap services behind the course finder.
// Their usage policies ask for an identifying User-Agent, modest traffic and caching.
// Place searches are cached for a day here; course lists are cached by the API route,
// and only when they hold courses, so a busy answer from the map service is never kept.
import { courseFromOsm, milesBetween, type Course, type Place } from "./courses";
import { site } from "./site";

const HEADERS = {
  "User-Agent": `hsga-website (${site.url})`,
  Referer: site.url,
  Accept: "application/json",
};
const DAY = 60 * 60 * 24;

// Public Overpass servers, tried in order until one gives a real answer.
const OVERPASS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

type OverpassAnswer = { elements?: Parameters<typeof courseFromOsm>[0][]; remark?: string };

/** Named golf courses within `miles` of a point, nearest first. */
export async function coursesNear(lat: number, lon: number, miles: number): Promise<Course[]> {
  const metres = Math.round(miles * 1609.344);
  const query = `[out:json][timeout:25];nwr["leisure"="golf_course"](around:${metres},${lat},${lon});out center tags;`;

  let lastError: unknown;
  for (const endpoint of OVERPASS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { ...HEADERS, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data: query }),
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`${endpoint} answered ${res.status}`);
      const json = (await res.json()) as OverpassAnswer;
      // A busy server still answers 200, with a "remark" and no elements. That is not
      // "no courses here", so move on to the next server.
      if (json.remark && !json.elements?.length) throw new Error(`${endpoint}: ${json.remark}`);
      const seen = new Set<string>();
      const courses: Course[] = [];
      for (const el of json.elements ?? []) {
        const c = courseFromOsm(el);
        if (!c) continue;
        // The same course is sometimes mapped twice (an area and a point); keep the first.
        const dupe = `${c.name.toLowerCase()}|${c.lat.toFixed(2)}|${c.lon.toFixed(2)}`;
        if (seen.has(dupe)) continue;
        seen.add(dupe);
        const d = milesBetween({ lat, lon }, c);
        if (d > miles) continue; // an area's centre can sit outside the circle its edge touches
        courses.push({ ...c, miles: Math.round(d * 10) / 10 });
      }
      return courses.sort((a, b) => (a.miles ?? 0) - (b.miles ?? 0));
    } catch (err) {
      console.warn("courses: overpass failed", err instanceof Error ? err.message : err);
      lastError = err;
    }
  }
  throw lastError;
}

/** Places matching a search ("Ames", "52240", "Brown Deer Golf Course"), best first. */
export async function searchPlaces(q: string): Promise<Place[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");
  url.searchParams.set("addressdetails", "0");
  const res = await fetch(url, { headers: HEADERS, next: { revalidate: DAY }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`nominatim answered ${res.status}`);
  const rows = (await res.json()) as { lat: string; lon: string; name?: string; display_name: string }[];
  return rows
    .map((r) => ({
      name: r.name || r.display_name.split(",")[0],
      label: r.display_name,
      lat: Number(r.lat),
      lon: Number(r.lon),
    }))
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
}
