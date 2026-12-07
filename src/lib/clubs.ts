// Club types for the bag builder, in the order a bag is listed (longest club first).
// Safe to import from client components.

export const CLUB_TYPES = [
  { id: "driver", label: "Driver", short: "D" },
  { id: "mini-driver", label: "Mini driver", short: "MD" },
  { id: "3w", label: "3 wood", short: "3W" },
  { id: "5w", label: "5 wood", short: "5W" },
  { id: "7w", label: "7 wood", short: "7W" },
  { id: "9w", label: "9 wood", short: "9W" },
  { id: "3h", label: "3 hybrid", short: "3H" },
  { id: "4h", label: "4 hybrid", short: "4H" },
  { id: "5h", label: "5 hybrid", short: "5H" },
  { id: "2i", label: "2 iron", short: "2i" },
  { id: "3i", label: "3 iron", short: "3i" },
  { id: "4i", label: "4 iron", short: "4i" },
  { id: "5i", label: "5 iron", short: "5i" },
  { id: "6i", label: "6 iron", short: "6i" },
  { id: "7i", label: "7 iron", short: "7i" },
  { id: "8i", label: "8 iron", short: "8i" },
  { id: "9i", label: "9 iron", short: "9i" },
  { id: "pw", label: "Pitching wedge", short: "PW" },
  { id: "aw", label: "Approach wedge", short: "AW" },
  { id: "gw", label: "Gap wedge", short: "GW" },
  { id: "sw", label: "Sand wedge", short: "SW" },
  { id: "lw", label: "Lob wedge", short: "LW" },
  { id: "putter", label: "Putter", short: "P" },
] as const;

export type ClubType = (typeof CLUB_TYPES)[number]["id"];

/** Shaft, lie and grind are optional extras (grind only for wedges); older bags don't have them. */
export type Club = {
  type: ClubType;
  make: string;
  model: string;
  loft: string;
  shaft?: string;
  lie?: string;
  grind?: string;
};

const WEDGES = new Set<string>(["pw", "aw", "gw", "sw", "lw"]);
export const isWedge = (type: string) => WEDGES.has(type);

export type Bag = { id: number; saved_on: string; clubs: Club[] };

export const MAX_CLUBS = 14;
export const CLUB_LIMITS = { make: 30, model: 40, loft: 10, shaft: 40, lie: 12, grind: 20 } as const;

export const clubLabel = (type: string) => CLUB_TYPES.find((c) => c.id === type)?.label ?? type;

const order = (type: string) => CLUB_TYPES.findIndex((c) => c.id === type);
export const sortClubs = (clubs: Club[]) => [...clubs].sort((a, b) => order(a.type) - order(b.type));

/** Cleans and checks a submitted bag. Returns the clubs, or an error message. */
export function parseClubs(input: unknown): { clubs: Club[] } | { error: string } {
  if (!Array.isArray(input)) return { error: "Something went wrong reading the bag." };
  if (input.length > MAX_CLUBS) return { error: `The rules allow ${MAX_CLUBS} clubs. Take one out.` };
  const clubs: Club[] = [];
  for (const raw of input) {
    const type = String(raw?.type ?? "");
    if (!CLUB_TYPES.some((c) => c.id === type)) return { error: "Pick a club type for every row." };
    const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
    clubs.push({
      type: type as ClubType,
      make: clean(raw.make, CLUB_LIMITS.make),
      model: clean(raw.model, CLUB_LIMITS.model),
      loft: clean(raw.loft, CLUB_LIMITS.loft),
      shaft: clean(raw.shaft, CLUB_LIMITS.shaft),
      lie: clean(raw.lie, CLUB_LIMITS.lie),
      grind: isWedge(type) ? clean(raw.grind, CLUB_LIMITS.grind) : "",
    });
  }
  return { clubs: sortClubs(clubs) };
}

/** Adds a degree sign to bare numbers: "10.5" -> "10.5°", "1 up" stays as typed. */
export const degrees = (v: string | undefined) => (v && /^[+-]?\d+(\.\d+)?$/.test(v) ? `${v}°` : (v ?? ""));

/** The club type that follows `after` in the list and isn't in the bag yet (wrapping to the top). */
export function nextClubType(used: Set<string>, after?: string): ClubType {
  const start = after ? CLUB_TYPES.findIndex((c) => c.id === after) + 1 : 0;
  const ordered = [...CLUB_TYPES.slice(start), ...CLUB_TYPES.slice(0, start)];
  return (ordered.find((c) => !used.has(c.id)) ?? CLUB_TYPES[0]).id;
}
