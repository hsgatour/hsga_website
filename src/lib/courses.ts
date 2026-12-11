// Golf courses for the /tour/courses finder. Data comes from OpenStreetMap: place search from
// Nominatim (with Photon for misspellings) and courses from the Overpass API. All are free and need no
// API key. Place search runs through src/app/api/places; courses are fetched from the browser first
// (see overpass.ts), with src/app/api/courses as the fallback. Safe to import on the client.

export type Course = {
  /** OpenStreetMap element, e.g. "way/123456". Stable, so it identifies a course across searches. */
  key: string;
  name: string;
  lat: number;
  lon: number;
  /** Town or city, when the map has it. */
  locality?: string;
  address?: string;
  holes?: number;
  par?: number;
  website?: string;
  phone?: string;
  /** "Public", "Private", "Members only"… when the map says. */
  access?: string;
  openingHours?: string;
  operator?: string;
  /** Miles from the search centre; filled in by the API. */
  miles?: number;
};

export type Place = { name: string; label: string; lat: number; lon: number };

/** Radius choices, in miles. */
export const RADII = [5, 10, 25, 50, 100] as const;
export const DEFAULT_RADIUS = 25;

/** Iowa City, home of the Hawkeyes: where the map opens. */
export const HOME: Place = { name: "Iowa City", label: "Iowa City, Iowa", lat: 41.6611, lon: -91.5302 };

export const NOTE_MAX = 280;
export const NOMINATIONS_PER_MEMBER = 3;

const EARTH_MILES = 3958.8;
const rad = (d: number) => (d * Math.PI) / 180;

export function milesBetween(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * EARTH_MILES * Math.asin(Math.sqrt(h));
}

export const validLatLon = (lat: number, lon: number) =>
  Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

/** Only plain web links are shown or stored. */
export function safeUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length > 300) return undefined;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(raw) ? `https://${raw}` : "";
  try {
    const url = new URL(withScheme);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** Google Maps directions to a point (opens the app on phones). */
export const directionsUrl = (c: { lat: number; lon: number }) =>
  `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lon}`;

const ACCESS: Record<string, string> = {
  yes: "Public",
  public: "Public",
  permissive: "Public",
  customers: "Public (green fee)",
  private: "Private",
  members: "Members only",
  no: "Private",
};

const int = (v: string | undefined) => {
  const n = v ? parseInt(v, 10) : NaN;
  return Number.isFinite(n) && n > 0 && n < 100 ? n : undefined;
};

type OsmElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

/** Turns one Overpass element into a Course, or null when it has no name or position. */
export function courseFromOsm(el: OsmElement): Course | null {
  const t = el.tags ?? {};
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  const name = t.name?.trim();
  if (!name || lat === undefined || lon === undefined) return null;

  const street = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
  const locality = t["addr:city"] ?? t["addr:town"] ?? t["addr:village"] ?? t["is_in:city"];
  const state = t["addr:state"];
  const address = [street, [locality, state].filter(Boolean).join(", "), t["addr:postcode"]]
    .filter(Boolean)
    .join(", ");

  return {
    key: `${el.type}/${el.id}`,
    name,
    lat,
    lon,
    locality: locality ? [locality, state].filter(Boolean).join(", ") : undefined,
    address: address || undefined,
    holes: int(t.holes ?? t["golf:holes"]),
    par: int(t.par ?? t["golf:par"]),
    website: safeUrl(t.website ?? t["contact:website"] ?? t.url),
    phone: t.phone ?? t["contact:phone"],
    access: ACCESS[(t.access ?? "").toLowerCase()] ?? (t.fee === "yes" ? "Public (green fee)" : undefined),
    openingHours: t.opening_hours,
    operator: t.operator,
  };
}

/** Cleans and checks a course sent back from the browser before it is stored as a nomination. */
export function parseCourse(input: unknown): Course | { error: string } {
  if (!input || typeof input !== "object") return { error: "Something went wrong reading that course." };
  const c = input as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);
  const key = str(c.key, 40);
  const name = str(c.name, 120);
  const lat = Number(c.lat);
  const lon = Number(c.lon);
  if (!key || !/^(node|way|relation)\/\d+$/.test(key)) return { error: "That course isn’t one from the map." };
  if (!name) return { error: "That course has no name." };
  if (!validLatLon(lat, lon)) return { error: "That course has no position." };
  const holes = Number(c.holes);
  return {
    key,
    name,
    lat,
    lon,
    locality: str(c.locality, 120),
    holes: Number.isInteger(holes) && holes > 0 && holes < 100 ? holes : undefined,
    website: safeUrl(c.website),
  };
}
