import type { StaticImageData } from "next/image";

import homecomingChampion from "@/assets/events/homecoming-major-2025/champion-forrest-white.jpg";
import homecomingCasino from "@/assets/events/homecoming-major-2025/riverside-casino.jpg";
import homecomingField from "@/assets/events/homecoming-major-2025/the-field.jpg";
import bachelorChampion1 from "@/assets/events/bachelor-major-2026/champion-rj-hemmingsen-1.jpg";
import bachelorChampion2 from "@/assets/events/bachelor-major-2026/champion-rj-hemmingsen-2.jpg";
import bachelorField from "@/assets/events/bachelor-major-2026/the-field.jpg";
import tripCourse from "@/assets/events/not-a-golf-trip-2026/on-the-course.jpg";
import tripCard1 from "@/assets/events/not-a-golf-trip-2026/scorecard-1.jpg";
import tripCard2 from "@/assets/events/not-a-golf-trip-2026/scorecard-2.jpg";
import tripCard3 from "@/assets/events/not-a-golf-trip-2026/scorecard-3.jpg";
import stevesChampion1 from "@/assets/events/steves-wedding-major-2026/champion-michal-brzus-1.jpg";
import stevesChampion2 from "@/assets/events/steves-wedding-major-2026/champion-michal-brzus-2.jpg";
import andrewOttavianelli from "@/assets/events/steves-wedding-major-2026/players/andrew-ottavianelli.jpg";
import justinWinnett from "@/assets/events/steves-wedding-major-2026/players/justin-winnett.jpg";

/** Photos live in src/assets/events/<slug>/ (imported, so they get blur placeholders). */
export type EventImage = { image: StaticImageData; alt: string; caption?: string };

/** A player in an event's field who is not a member of the Association. */
export type Guest = { name: string; photo: StaticImageData; note: string };

/** "pdf" for programs/<slug>/program.pdf, "html" for programs/<slug>/program.html. */
export type ProgramKind = "pdf" | "html";

export type EventMedia = {
  /**
   * The event's program as sent to the field, for members only: a PDF deck
   * (programs/<slug>/program.pdf) or a standalone web page (programs/<slug>/program.html).
   * The files sit outside public/ and are served by /tour/events/<slug>/program,
   * which checks for a member login first.
   */
  program?: ProgramKind;
  /** The champion in the Black Jack-et. Majors only. */
  champion?: EventImage[];
  /** Official championship scorecards. */
  scorecards?: EventImage[];
  /** Everything else from the weekend, shown in the photo carousel. */
  gallery?: EventImage[];
};

export type HsgaEvent = {
  slug: string;
  /** Position on the Tour, oldest = 1. Used for ordering and the "Tour Event" number. */
  order: number;
  name: string;
  /** Series line shown above the name, e.g. "The Black Jack-et Championship". */
  series: string;
  /** True for Majors: the Black Jack-et is on the line and Major Rules apply. */
  blackJacket: boolean;
  /** ISO date when known; leave undefined until confirmed. */
  date?: string;
  year: number;
  dateLabel: string;
  venue: string;
  location: string;
  format: string;
  /** Winner of the Black Jack-et; undefined for non-championship events. */
  champion?: string;
  /** Empty array means the field has not been recorded yet. */
  field: string[];
  /** Field players who are not members, with their photos. */
  guests?: Guest[];
  summary: string;
  venueNote: string;
  traditions: { name: string; detail: string }[];
  media?: EventMedia;
};

const BLACK_JACKET = "The Black Jack-et Championship";
const STROKE_PLAY = "Handicap-adjusted individual stroke play";

export const events: HsgaEvent[] = [
  {
    slug: "homecoming-major-2025",
    order: 1,
    name: "The Homecoming Major",
    series: BLACK_JACKET,
    blackJacket: true,
    date: "2025-09-26",
    year: 2025,
    dateLabel: "September 26, 2025",
    venue: "Blue Top Ridge at Riverside",
    location: "Riverside, Iowa",
    format: STROKE_PLAY,
    champion: "Forrest White",
    field: ["Forrest White", "Michal Brzus", "Isaak Webb", "RJ Hemmingsen"],
    media: {
      program: "pdf",
      champion: [
        {
          image: homecomingChampion,
          alt: "Forrest White in the Black Jacket, holding his scorecard",
          caption: "The first man to wear it",
        },
      ],
      gallery: [
        { image: homecomingCasino, alt: "Four members with Herky at Riverside Casino", caption: "Herky at the casino" },
        { image: homecomingField, alt: "Seven members outside the clubhouse", caption: "Homecoming weekend" },
      ],
    },
    summary:
      "Where it all began. Four Hawkeye swimmers came home for Homecoming weekend, played for a six-dollar jacket, and founded an Association. Forrest White became the first man to wear it.",
    venueNote:
      "Blue Top Ridge, the championship course at Riverside Casino & Golf Resort, is consistently ranked among Iowa’s top public courses. It stretches past 7,400 yards with views over two rivers, man-made lakes and rolling terrain.",
    traditions: [
      {
        name: "The Champions Breakfast",
        detail:
          "The conquest began with Egg McMuffins, hash browns and bottomless coffee — the first of the Association’s McDonald’s traditions.",
      },
      {
        name: "The first Black Jacket",
        detail:
          "Forrest White claimed it, and with it the obligation to wear it for the rest of the day, casino included, until concluded by showering.",
      },
    ],
  },
  {
    slug: "bachelor-major-2026",
    order: 2,
    name: "The Bachelor Major",
    series: BLACK_JACKET,
    blackJacket: true,
    date: "2026-04-18",
    year: 2026,
    dateLabel: "April 18, 2026",
    venue: "Mistwood Golf Club",
    location: "Romeoville, Illinois",
    format: STROKE_PLAY,
    champion: "RJ Hemmingsen",
    field: [
      "RJ Hemmingsen",
      "Forrest White",
      "Michal Brzus",
      "Isaak Webb",
      "Weston Credit",
      "Matt Kamin",
      "Steve Fiolic",
      "Jack Smith",
    ],
    media: {
      program: "pdf",
      champion: [
        { image: bachelorChampion1, alt: "RJ Hemmingsen in the Black Jacket on the course" },
        { image: bachelorChampion2, alt: "Portrait of RJ Hemmingsen in the Black Jacket" },
      ],
      gallery: [
        { image: bachelorField, alt: "The bachelor party lined up on a tee box", caption: "The bachelor party" },
      ],
    },
    summary:
      "Weston Credit’s bachelor weekend took the Tour out of Iowa for the first time. The field doubled to eight, four rookies made their debuts, and RJ Hemmingsen took the Black Jacket off the defending champion’s shoulders.",
    venueNote:
      "A Ray Hearn renovation with twenty St Andrews–style sod-wall bunkers and five tee placements per hole, playing beyond 7,000 yards — a little Scotland in the Midwest, on the groom’s home turf.",
    traditions: [
      {
        name: "The first Champion Dinner",
        detail:
          "Hosted by the defending champion the night before. Forrest chose McDonald’s: Double Cheeseburgers, 20-piece McNuggets and bottomless Coke.",
      },
      {
        name: "The Wedding Clause",
        detail:
          "Had the groom won, he would have been required to wear the Black Jacket at his own wedding. He did not win.",
      },
    ],
  },
  {
    slug: "not-a-golf-trip-2026",
    order: 3,
    name: "Not a Golf Trip",
    series: "Special Event",
    blackJacket: false,
    year: 2026,
    dateLabel: "2026 · Weston’s wedding weekend",
    venue: "Stoatin Brae",
    location: "Augusta, Michigan",
    format: "Wedding first, golf second (officially)",
    field: [],
    media: {
      gallery: [
        { image: tripCourse, alt: "Three golfers on a green at Stoatin Brae", caption: "Not a golf trip" },
        { image: tripCard1, alt: "Handwritten scorecard", caption: "Scorecard" },
        { image: tripCard2, alt: "Handwritten scorecard", caption: "Scorecard" },
        { image: tripCard3, alt: "Handwritten scorecard", caption: "Scorecard" },
      ],
    },
    summary:
      "Weston Credit got married, and the Association was there to see it. This was, for the record, not a golf trip. The clubs simply happened to be in the car, and Stoatin Brae simply happened to be nearby.",
    venueNote:
      "Stoatin Brae sits on a ridge at Gull Lake View in southwest Michigan — a Renaissance Golf Design course built for wide views, firm turf and the ground game.",
    traditions: [
      {
        name: "No jacket on the line",
        detail:
          "Out of respect for the groom, the Black Jacket stayed home. Bragging rights did not.",
      },
    ],
  },
  {
    slug: "steves-wedding-major-2026",
    order: 4,
    name: "Steve’s Wedding Major",
    series: BLACK_JACKET,
    blackJacket: true,
    date: "2026-08-01",
    year: 2026,
    dateLabel: "August 1, 2026",
    venue: "Quail Creek",
    location: "North Liberty, Iowa",
    format: "Nine holes of stroke play · The Fiolic Invitational",
    champion: "Michal Brzus",
    field: [
      "Michal Brzus",
      "Kelly Hackett",
      "Steve Fiolic",
      "Andrew Ottavianelli",
      "RJ Hemmingsen",
      "Forrest White",
      "Weston Credit",
      "Isaak Webb",
      "Matt Kamin",
      "Jack Smith",
      "Sam Dumford",
      "Justin Winnett",
    ],
    guests: [
      { name: "Andrew Ottavianelli", photo: andrewOttavianelli, note: "The bride’s cousin" },
      { name: "Justin Winnett", photo: justinWinnett, note: "Guest of the groom" },
    ],
    media: {
      program: "html",
      champion: [
        { image: stevesChampion1, alt: "Michal Brzus in the Black Jacket, thumbs up on the course" },
        { image: stevesChampion2, alt: "Portrait of Michal Brzus in the Black Jacket" },
      ],
    },
    summary:
      "Hours before his wedding, Steve Fiolic hosted the Fiolic Invitational Championship: nine holes at Quail Creek and a field of twelve, the Tour’s largest yet, with the bride’s family in it. Michal Brzus won the Black Jacket.",
    venueNote:
      "A championship nine-hole layout in North Liberty: par 36 and 3,523 yards from the back tees, just over 2,700 from the front, so playable for every skill level in the field.",
    traditions: [
      {
        name: "The Fiolic Invitational",
        detail:
          "The groom built the event its own program: the contenders and their scouting reports, the course, the house rules and a Tournament Ambassador.",
      },
      {
        name: "The groom’s immunity",
        detail: "On his wedding day Steve held full immunity from criticism, valid that day only and revoked at the reception.",
      },
      {
        name: "Two new members",
        detail: "Kelly Hackett, the bride’s father, and Sam Dumford made their Tour debuts and joined the Association.",
      },
    ],
  },
];

export function getEvent(slug: string): HsgaEvent | undefined {
  return events.find((event) => event.slug === slug);
}

/** Where members open an event's program. The route checks the login before sending the file. */
export function programUrl(slug: string) {
  return `/tour/events/${slug}/program`;
}

/** Newest first. */
export const eventsNewestFirst = [...events].sort((a, b) => b.order - a.order);

export const majors = eventsNewestFirst.filter((e) => e.blackJacket);
export const otherEvents = eventsNewestFirst.filter((e) => !e.blackJacket);

/** Black Jack-et Championships that have a recorded champion, newest first. */
export const championships = eventsNewestFirst.filter((e) => e.blackJacket && e.champion);

export function winsFor(name: string): HsgaEvent[] {
  return championships.filter((e) => e.champion === name);
}

export function toRoman(n: number): string {
  return ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n] ?? String(n);
}
