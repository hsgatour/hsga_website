// Server-only calls to the free OpenStreetMap services behind the course finder.
// Their usage policies ask for an identifying User-Agent, modest traffic and caching.
// Place searches are cached for a day here; course lists are cached by the API route,
// and only when they hold courses, so a busy answer from the map service is never kept.
import type { Course, Place } from "./courses";
import { overpassCourses } from "./overpass";
import { site } from "./site";

const HEADERS = {
  "User-Agent": `hsga-website (${site.url})`,
  Referer: site.url,
  Accept: "application/json",
};
const DAY = 60 * 60 * 24;

/** Named golf courses within `miles` of a point, nearest first. Fallback for the browser's own call. */
export function coursesNear(lat: number, lon: number, miles: number): Promise<Course[]> {
  return overpassCourses(lat, lon, miles, {
    headers: HEADERS,
    timeout: 25_000,
    onFail: (reason) => console.warn("courses: overpass", reason),
  });
}

/** Places matching a search ("Ames", "52240", "Brown Deer Golf Course"), best first. */
export async function searchPlaces(q: string): Promise<Place[]> {
  const exact = await nominatim(q);
  if (exact.length) return exact;
  // Nominatim needs the spelling right. Photon, also built on OpenStreetMap, forgives typos
  // such as "Cadar Falls", so it gets a turn when Nominatim finds nothing.
  try {
    return await photon(q);
  } catch (err) {
    console.warn("places: photon failed", err instanceof Error ? err.message : err);
    return [];
  }
}

async function nominatim(q: string): Promise<Place[]> {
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

type PhotonFeature = {
  geometry?: { coordinates?: [number, number] };
  properties?: { name?: string; city?: string; county?: string; state?: string; country?: string; postcode?: string };
};

async function photon(q: string): Promise<Place[]> {
  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "5");
  url.searchParams.set("lang", "en");
  // Lean toward Iowa when a name fits several places.
  url.searchParams.set("lat", "41.9");
  url.searchParams.set("lon", "-93.4");
  const res = await fetch(url, { headers: HEADERS, next: { revalidate: DAY }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`photon answered ${res.status}`);
  const json = (await res.json()) as { features?: PhotonFeature[] };
  const places: Place[] = [];
  for (const f of json.features ?? []) {
    const [lon, lat] = f.geometry?.coordinates ?? [];
    const p = f.properties ?? {};
    const name = p.name ?? p.city ?? p.postcode;
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const label = [name, p.city !== name ? p.city : undefined, p.county, p.state, p.country].filter(Boolean).join(", ");
    places.push({ name, label, lat: lat as number, lon: lon as number });
  }
  return places;
}
