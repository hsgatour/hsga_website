export type EventStatus = "completed" | "upcoming";

export type HsgaEvent = {
  slug: string;
  title: string;
  major: string;
  edition: string;
  /** ISO date, used for sorting. */
  date: string;
  dateLabel: string;
  venue: string;
  location: string;
  format: string;
  status: EventStatus;
  /** Name of the winner; undefined when the result has not been recorded yet. */
  champion?: string;
  field: string[];
  summary: string;
  venueNote: string;
  traditions: { name: string; detail: string }[];
};

export const events: HsgaEvent[] = [
  {
    slug: "mistwood-2026",
    title: "The Black Jack-et Championship",
    major: "The Swammer Major",
    edition: "II",
    date: "2026-04-18",
    dateLabel: "April 18, 2026",
    venue: "Mistwood Golf Club",
    location: "Romeoville, Illinois",
    format: "Handicap-adjusted individual stroke play",
    status: "completed",
    champion: undefined,
    field: [
      "Forrest White",
      "Michal Brzus",
      "Isaak Webb",
      "RJ Hemmingsen",
      "Weston Credit",
      "Matt Kamin",
      "Stjepan Fjolic",
      "Jack Smith",
    ],
    summary:
      "The Tour left Iowa for the first time. The field doubled to eight, four rookies joined, and defending champion Forrest White put the Black Jacket on the line in the Chicago spring.",
    venueNote:
      "A Ray Hearn renovation with twenty St Andrews–style sod-wall bunkers and five tee placements per hole, playing beyond 7,000 yards — a little Scotland in the Midwest.",
    traditions: [
      {
        name: "The Champion Dinner",
        detail:
          "Hosted by the defending champion the night before. Forrest chose McDonald’s: Double Cheeseburgers, 20-piece McNuggets and bottomless Coke.",
      },
      {
        name: "The Rookie Class",
        detail: "Weston Credit, Matt Kamin, Stjepan Fjolic and Jack Smith made their Tour debuts.",
      },
    ],
  },
  {
    slug: "homecoming-2025",
    title: "The Black Jack-et Championship",
    major: "The Homecoming Major",
    edition: "I",
    date: "2025-09-26",
    dateLabel: "September 26, 2025",
    venue: "Riverside Casino & Golf Resort",
    location: "Riverside, Iowa",
    format: "Handicap-adjusted individual stroke play",
    status: "completed",
    champion: "Forrest White",
    field: ["Forrest White", "Michal Brzus", "Isaak Webb", "RJ Hemmingsen"],
    summary:
      "Where it all began. Four Hawkeye swimmers came home for Homecoming weekend, played for a $6 jacket, and founded an Association.",
    venueNote:
      "Consistently ranked among Iowa’s top ten public courses, Riverside stretches past 7,400 yards with views over two rivers, man-made lakes and rolling terrain.",
    traditions: [
      {
        name: "The Champions Breakfast",
        detail:
          "The conquest began with Egg McMuffins, hash browns and bottomless coffee — the first of the Association’s McDonald’s traditions.",
      },
      {
        name: "The first Black Jacket",
        detail:
          "Forrest White claimed it — and with it the obligation to wear it for the rest of the day, casino included, until concluded by showering.",
      },
    ],
  },
];

export function getEvent(slug: string): HsgaEvent | undefined {
  return events.find((event) => event.slug === slug);
}

/** Newest first. */
export const eventsByDate = [...events].sort((a, b) => b.date.localeCompare(a.date));
