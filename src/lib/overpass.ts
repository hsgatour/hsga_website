// Golf courses from the free Overpass API (OpenStreetMap data). Safe to import on the client.
//
// The course finder calls this from the visitor's browser first. Public Overpass servers limit
// how often one address may ask, and a hosting provider's shared addresses run out of turns
// quickly, so asking from the browser is far more reliable. The /api/courses route uses the same
// code as a fallback.
import { courseFromOsm, milesBetween, type Course } from "./courses";

/** Public Overpass servers, tried in order. All of them allow calls from a browser. */
export const OVERPASS_SERVERS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

type OverpassAnswer = { elements?: Parameters<typeof courseFromOsm>[0][]; remark?: string };

export type OverpassOptions = {
  servers?: string[];
  headers?: Record<string, string>;
  /** Milliseconds to wait for each server. */
  timeout?: number;
  /** Called with a short reason each time a server fails, for logging. */
  onFail?: (reason: string) => void;
};

/**
 * Named golf courses within `miles` of a point, nearest first.
 *
 * A server that is busy can still answer "200 OK" with a remark and no elements, and a mirror can
 * be missing data, so an empty answer is checked against one more server before it is believed.
 * Throws only when no server gives a usable answer.
 */
export async function overpassCourses(
  lat: number,
  lon: number,
  miles: number,
  { servers = OVERPASS_SERVERS, headers = {}, timeout = 20_000, onFail }: OverpassOptions = {},
): Promise<Course[]> {
  const metres = Math.round(miles * 1609.344);
  const query = `[out:json][timeout:25];nwr["leisure"="golf_course"](around:${metres},${lat},${lon});out center tags;`;

  let emptyAnswers = 0;
  let lastError: unknown = new Error("No course server answered.");
  for (const server of servers) {
    try {
      const res = await fetch(server, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data: query }),
        cache: "no-store",
        signal: AbortSignal.timeout(timeout),
      });
      if (!res.ok) throw new Error(`${server} answered ${res.status}`);
      const json = (await res.json()) as OverpassAnswer;
      if (json.remark && !json.elements?.length) throw new Error(`${server}: ${json.remark}`);

      const courses = toCourses(json.elements ?? [], lat, lon, miles);
      if (courses.length) return courses;
      // Nothing here, says this server. Ask one more before believing it.
      if (++emptyAnswers >= 2) return [];
      onFail?.(`${server}: no courses, checking another server`);
    } catch (err) {
      lastError = err;
      onFail?.(err instanceof Error ? err.message : String(err));
    }
  }
  if (emptyAnswers) return [];
  throw lastError;
}

function toCourses(elements: NonNullable<OverpassAnswer["elements"]>, lat: number, lon: number, miles: number) {
  const seen = new Set<string>();
  const courses: Course[] = [];
  for (const el of elements) {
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
}
