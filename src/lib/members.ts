import type { StaticImageData } from "next/image";
import type { Club } from "./clubs";
import forrestWhite from "@/assets/members/forrest-white.jpg";
import isaakWebb from "@/assets/members/isaak-webb.jpg";
import jackSmith from "@/assets/members/jack-smith.jpg";
import kellyHackett from "@/assets/members/kelly-hackett.jpg";
import mattKamin from "@/assets/members/matt-kamin.jpg";
import michalBrzus from "@/assets/members/michal-brzus.jpg";
import rjHemmingsen from "@/assets/members/rj-hemmingsen.jpg";
import robCredit from "@/assets/members/rob-credit.jpg";
import samDumford from "@/assets/members/sam-dumford.jpg";
import steveFiolic from "@/assets/members/steve-fiolic.jpg";
import westonCredit from "@/assets/members/weston-credit.jpg";

export type MemberStatus = "Founding Member" | "Rookie · Class of 2026" | "Honorary Member";

/**
 * One handicap reading. `label` is what shows on the chart's x-axis; `event` is the
 * slug of the Tour event it was the official (program) handicap for, if any.
 */
export type HandicapPoint = { label: string; value: number; event?: string };

export type HawkeyeCareer = {
  /** Final season with the Hawkeyes, e.g. "2018–19". */
  lastSeason: string;
  events: string;
  study: string;
  highlights: string[];
};

export type Member = {
  slug: string;
  name: string;
  nickname: string;
  status: MemberStatus;
  /** Slug of the Tour event where the member made their debut; groups the members page. */
  debut?: string;
  /** Association office, if any. */
  office?: string;
  photo: StaticImageData;
  hometown?: string;
  /**
   * Handicap readings, oldest first. A single reading means no history yet:
   * the chart draws it as a flat line. Empty until one is recorded.
   */
  handicap: HandicapPoint[];
  bio: string;
  signatures: string[];
  hawkeye?: HawkeyeCareer;
  /** Current bag, entered by the member (from the database, not set here). */
  bag?: { savedOn: string; clubs: Club[] };
};

/** Handicaps from the April 2026 field list unless a history is given. */
// Official GHIN handicaps as printed in each event's program.
const HOMECOMING = "Homecoming ’25";
const BACHELOR = "Bachelor ’26";
const homecoming = (value: number): HandicapPoint => ({ label: HOMECOMING, value, event: "homecoming-major-2025" });
const bachelor = (value: number): HandicapPoint => ({ label: BACHELOR, value, event: "bachelor-major-2026" });
const STEVES = "Steve’s Wedding ’26";
const stevesWedding = (value: number): HandicapPoint => ({ label: STEVES, value, event: "steves-wedding-major-2026" });

export const members: Member[] = [
  {
    slug: "michal-brzus",
    name: "Michal Brzus",
    nickname: "Dr. Meow",
    status: "Founding Member",
    debut: "homecoming-major-2025",
    office: "President",
    photo: michalBrzus,
    hometown: "Bodaczów, Poland",
    handicap: [
      homecoming(14.8),
      bachelor(14),
      stevesWedding(12),
      { label: "Dec ’26", value: 9.9 },
    ],
    bio: "Host of the inaugural Homecoming Major, procurer of the Black Jacket, and the 2026 Steve’s Wedding Major champion. A devoted Bryson disciple who keeps the field guessing: will we see the famous provisional?",
    signatures: ["Bryson disciple", "The provisional®", "Jacket procurement"],
    hawkeye: {
      lastSeason: "2018–19",
      events: "Freestyle & butterfly",
      study: "Computer science",
      highlights: [
        "Polish Junior National Team",
        "Academic All-Big Ten",
      ],
    },
  },
  {
    slug: "steve-fiolic",
    name: "Steve Fiolic",
    nickname: "Stev · Snake Eyes",
    status: "Rookie · Class of 2026",
    debut: "bachelor-major-2026",
    office: "Vice President",
    photo: steveFiolic,
    hometown: "Urbandale, Iowa",
    handicap: [bachelor(30)],
    bio: "Having conquered the United States — and its citizenship exam — Steve set his sights on the Black Jacket. Plays Snake Eyes equipment, enjoys a legendary Slavic constitution, and hosted the Tour for his own wedding, where he followed his father-in-law into the family business: second-generation swimcest.",
    signatures: ["Snake Eyes tech", "Wedding Major host", "2nd-gen swimcest"],
    hawkeye: {
      lastSeason: "2019–20",
      events: "Freestyle",
      study: "Computer science & engineering",
      highlights: [
        "Big Ten Distinguished Scholar",
        "Big Ten relay finalist",
      ],
    },
  },
  {
    slug: "forrest-white",
    name: "Forrest White",
    nickname: "FoFo Bulldog",
    status: "Founding Member",
    debut: "homecoming-major-2025",
    photo: forrestWhite,
    hometown: "Danville, California",
    handicap: [homecoming(14.3), bachelor(14)],
    bio: "The inaugural Black Jack-et champion. Flies in from California with an armada of the newest equipment and a champion’s taste in fine dining — he chose McDonald’s for the first Champion Dinner.",
    signatures: ["Inaugural champion", "Champion Dinner host", "Tour-van equipment"],
    hawkeye: {
      lastSeason: "2019–20",
      events: "Backstroke & freestyle",
      study: "Health & human physiology",
      highlights: [
        "NCAA “B” qualifier in the 200 back",
      ],
    },
  },
  {
    slug: "rj-hemmingsen",
    name: "RJ Hemmingsen",
    nickname: "Darth Raj",
    status: "Founding Member",
    debut: "homecoming-major-2025",
    photo: rjHemmingsen,
    hometown: "Council Bluffs, Iowa",
    handicap: [homecoming(27.3), bachelor(27)],
    bio: "Everyone’s favorite, and the Bachelor Major champion. Bombs drives with exotic tech and rolls putts with the scientifically proven L.A.B. Talk too much on the tee box, though, and Darth Raj® will be unleashed. Also the Association’s only traitor swimcest: he married a swimmer from Iowa State.",
    signatures: ["L.A.B. putter", "Darth Raj®", "Traitor swimcest"],
    hawkeye: {
      lastSeason: "2017–18",
      events: "Freestyle & butterfly",
      study: "Electrical engineering",
      highlights: [
        "2016 U.S. Olympic Team Trials qualifier",
      ],
    },
  },
  {
    slug: "isaak-webb",
    name: "Isaak Webb",
    nickname: "Big Saak · Albatross Johnson",
    status: "Founding Member",
    debut: "homecoming-major-2025",
    photo: isaakWebb,
    handicap: [homecoming(21.8), bachelor(21)],
    bio: "Self-declared future Masters champion. Excitement is guaranteed, the bucket hat is mandatory, and he always carries a spare ball. The only thing that has ever stopped him is the bad tech®.",
    signatures: ["Bucket hat", "The spare ball", "Bad tech®"],
  },
  {
    slug: "weston-credit",
    name: "Weston Credit",
    nickname: "Eastoff Debit",
    status: "Rookie · Class of 2026",
    debut: "bachelor-major-2026",
    photo: westonCredit,
    hometown: "La Grange, Illinois",
    handicap: [bachelor(24)],
    bio: "Missed the inaugural Homecoming Major, then made his debut at his own bachelor weekend on home turf at Mistwood. Later got married at Stoatin Brae — which was, officially, not a golf trip — following his father’s lead to a fellow swimmer: second-generation swimcest.",
    signatures: ["Home-course advantage", "Wedding clause", "2nd-gen swimcest"],
    hawkeye: {
      lastSeason: "2019–20",
      events: "Breaststroke",
      study: "Economics & political science",
      highlights: [
        "Top five all-time at Iowa in the 200 breast",
      ],
    },
  },
  {
    slug: "matt-kamin",
    name: "Matt Kamin",
    nickname: "Mart",
    status: "Rookie · Class of 2026",
    debut: "bachelor-major-2026",
    photo: mattKamin,
    hometown: "Dunlap, Illinois",
    handicap: [bachelor(27)],
    bio: "Skater turned golfer, freshly outfitted with a full bag of proven tech. After swing videos leaked ahead of the Bachelor Major, he arrived as the field’s dark horse.",
    signatures: ["Dark horse", "Full bag of tech", "Vertical surfaces"],
    hawkeye: {
      lastSeason: "2018–19",
      events: "Freestyle",
      study: "Communication studies",
      highlights: [
        "Honorable mention All-American (relay)",
      ],
    },
  },
  {
    slug: "jack-smith",
    name: "Jack Smith",
    nickname: "Daddy Jack",
    status: "Rookie · Class of 2026",
    debut: "bachelor-major-2026",
    photo: jackSmith,
    hometown: "Stoke-on-Trent, England",
    handicap: [bachelor(30)],
    bio: "Firm believer that practice is overrated. Brings British Isles golf heritage, dad strength, and Stoke City loyalty to the links — and mostly looks forward to fish and chips at the turn.",
    signatures: ["Dad strength", "Links heritage", "Stoke City #1 fan"],
    hawkeye: {
      lastSeason: "2018–19",
      events: "Freestyle",
      study: "Sport & recreation management",
      highlights: [
        "Swam for England as a junior",
        "Big Ten medalist (relay)",
      ],
    },
  },
  {
    slug: "kelly-hackett",
    name: "Kelly Hackett",
    nickname: "OG Swammer Golfer",
    status: "Rookie · Class of 2026",
    debut: "steves-wedding-major-2026",
    photo: kellyHackett,
    // Self-reported in the Fiolic Invitational program.
    handicap: [stevesWedding(4)],
    bio: "The original Hawkeye swammer and the original Hawkeye swimcest: he swam for Iowa a generation before the rest of the membership and married a Hawkeye swimmer. Now a John Deere man, apparently a member at every course in Iowa, and the father-in-law who started the second generation. Made his Tour debut at Steve’s Wedding Major.",
    signatures: ["Original Hawkeye", "OG swimcest", "John Deere man"],
  },
  {
    slug: "sam-dumford",
    name: "Sam Dumford",
    nickname: "Carly’s Husband",
    status: "Rookie · Class of 2026",
    debut: "steves-wedding-major-2026",
    photo: samDumford,
    hometown: "Downers Grove, Illinois",
    handicap: [],
    bio: "A Hawkeye sprint freestyler turned professional firefighter, with a joke always at the ready and quick feet to match. Made his Tour debut at Steve’s Wedding Major.",
    signatures: ["Firefighter", "Quick wit", "Sprint speed"],
    hawkeye: {
      lastSeason: "2019–20",
      events: "Freestyle & butterfly",
      study: "Environmental engineering",
      highlights: ["Academic All-Big Ten (2019, 2020)", "Big Ten Distinguished Scholar", "Big Ten Championships 2018"],
    },
  },
  {
    slug: "rob-credit",
    name: "Rob Credit",
    // Capitalised the Columbus way.
    nickname: "THE Honorary Member",
    status: "Honorary Member",
    photo: robCredit,
    handicap: [],
    bio: "Weston’s father and THE honorary member of the Association, styled the way they do it in Columbus. A lifelong Ohio State fan and a loyal Coors Light man, he swam at Denison and married a Denison swimmer: the original swimcest (n., when both halves of a couple swam on the same team), a tradition Weston has since carried on.",
    signatures: ["Ohio State faithful", "Coors Light", "The original swimcest"],
  },
];

/** The official handicap a member carried into a given event, if recorded. */
export function handicapAt(member: Member, eventSlug: string): number | undefined {
  return member.handicap.find((p) => p.event === eventSlug)?.value;
}

/** Latest handicap, or undefined if none has been recorded. */
export function currentHandicap(member: Member): number | undefined {
  return member.handicap.at(-1)?.value;
}
