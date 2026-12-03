import type { StaticImageData } from "next/image";
import forrestWhite from "@/assets/members/forrest-white.jpg";
import isaakWebb from "@/assets/members/isaak-webb.jpg";
import jackSmith from "@/assets/members/jack-smith.jpg";
import mattKamin from "@/assets/members/matt-kamin.jpg";
import michalBrzus from "@/assets/members/michal-brzus.jpg";
import rjHemmingsen from "@/assets/members/rj-hemmingsen.jpg";
import steveFiolic from "@/assets/members/steve-fiolic.jpg";
import westonCredit from "@/assets/members/weston-credit.jpg";

export type MemberStatus = "Founding Member" | "Rookie · Class of 2026";

/** One handicap reading. `label` is what shows on the chart's x-axis. */
export type HandicapPoint = { label: string; value: number };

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
  /** Association office, if any. */
  office?: string;
  photo: StaticImageData;
  hometown?: string;
  /**
   * Handicap readings, oldest first. A single reading means no history yet:
   * the chart draws it as a flat line.
   */
  handicap: HandicapPoint[];
  bio: string;
  signatures: string[];
  hawkeye?: HawkeyeCareer;
};

/** Handicaps from the April 2026 field list unless a history is given. */
const BACHELOR = "Bachelor Major ’26";

export const members: Member[] = [
  {
    slug: "michal-brzus",
    name: "Michal Brzus",
    nickname: "Dr. Meow · Polish Bryson Jr.",
    status: "Founding Member",
    office: "President",
    photo: michalBrzus,
    hometown: "Bodaczów, Poland",
    handicap: [
      { label: "Homecoming ’25", value: 14 },
      { label: "Spring ’26", value: 12 },
      { label: "Today", value: 9.9 },
    ],
    bio: "Host of the inaugural Homecoming Major, procurer of the Black Jacket, and the 2026 Steve’s Wedding Major champion. Swings the KRANK and keeps the field guessing: will it be kranking, or will we see the famous provisional?",
    signatures: ["The KRANK", "The provisional®", "Jacket procurement"],
    hawkeye: {
      lastSeason: "2018–19",
      events: "Freestyle & butterfly",
      study: "Computer science",
      highlights: [
        "Academic All-Big Ten, 2018–19",
        "Led the team in the 100 fly (48.39) as a senior",
        "Polish Junior National Team",
      ],
    },
  },
  {
    slug: "steve-fiolic",
    name: "Steve Fiolic",
    nickname: "Stev · Snake Eyes",
    status: "Rookie · Class of 2026",
    office: "Vice President",
    photo: steveFiolic,
    hometown: "Urbandale, Iowa",
    handicap: [{ label: BACHELOR, value: 30 }],
    bio: "Having conquered the United States — and its citizenship exam — Steve set his sights on the Black Jacket. Plays Snake Eyes equipment, enjoys a legendary Slavic constitution, and hosted the Tour for his own wedding.",
    signatures: ["Snake Eyes tech", "Iron constitution", "Wedding Major host"],
    hawkeye: {
      lastSeason: "2019–20",
      events: "Freestyle",
      study: "Computer science & engineering",
      highlights: [
        "Fourth at the 2019 Big Tens in the 200 free relay",
        "Big Ten Distinguished Scholar; CSCAA Scholar All-American",
        "Top ten all-time at Iowa in the 50 and 100 free",
      ],
    },
  },
  {
    slug: "forrest-white",
    name: "Forrest White",
    nickname: "FoFo Bulldog",
    status: "Founding Member",
    photo: forrestWhite,
    hometown: "Danville, California",
    handicap: [{ label: BACHELOR, value: 14 }],
    bio: "The inaugural Black Jack-et champion. Flies in from California with an armada of the newest equipment and a champion’s taste in fine dining — he chose McDonald’s for the first Champion Dinner.",
    signatures: ["Inaugural champion", "Champion Dinner host", "Tour-van equipment"],
    hawkeye: {
      lastSeason: "2019–20",
      events: "Backstroke & freestyle",
      study: "Health & human physiology",
      highlights: [
        "NCAA “B” time in the 200 back at the 2018 Big Tens",
        "Collegiate best of 48.96 in the 100 back",
      ],
    },
  },
  {
    slug: "rj-hemmingsen",
    name: "RJ Hemmingsen",
    nickname: "Darth Raj",
    status: "Founding Member",
    photo: rjHemmingsen,
    hometown: "Council Bluffs, Iowa",
    handicap: [{ label: BACHELOR, value: 27 }],
    bio: "Everyone’s favorite, and the Bachelor Major champion. Bombs drives with exotic tech and rolls putts with the scientifically proven L.A.B. Talk too much on the tee box, though, and Darth Raj® will be unleashed.",
    signatures: ["L.A.B. putter", "Long ball", "Darth Raj®"],
    hawkeye: {
      lastSeason: "2017–18",
      events: "Freestyle & butterfly",
      study: "Electrical engineering",
      highlights: [
        "Competed at the 2016 U.S. Olympic Team Trials (50 free)",
        "Top ten all-time at Iowa in the 100 fly (48.00)",
        "Academic All-Big Ten, 2015–16",
      ],
    },
  },
  {
    slug: "isaak-webb",
    name: "Isaak Webb",
    nickname: "Big Saak · Albatross Johnson",
    status: "Founding Member",
    photo: isaakWebb,
    handicap: [{ label: BACHELOR, value: 21 }],
    bio: "Self-declared future Masters champion. Excitement is guaranteed, the bucket hat is mandatory, and he always carries a spare ball. The only thing that has ever stopped him is the bad tech®.",
    signatures: ["Bucket hat", "The spare ball", "Bad tech®"],
  },
  {
    slug: "weston-credit",
    name: "Weston Credit",
    nickname: "The Groom",
    status: "Rookie · Class of 2026",
    photo: westonCredit,
    hometown: "La Grange, Illinois",
    handicap: [{ label: BACHELOR, value: 24 }],
    bio: "Missed the inaugural Homecoming Major, then made his debut at his own bachelor weekend on home turf at Mistwood. Later got married at Stoatin Brae — which was, officially, not a golf trip.",
    signatures: ["Home-course advantage", "Qi4D LS", "Wedding clause"],
    hawkeye: {
      lastSeason: "2019–20",
      events: "Breaststroke",
      study: "Economics & political science",
      highlights: [
        "Fifth all-time at Iowa in the 200 breast (1:57.91)",
        "NCAA “B” time in the 200 breast at the 2020 Big Tens",
      ],
    },
  },
  {
    slug: "matt-kamin",
    name: "Matt Kamin",
    nickname: "Mart",
    status: "Rookie · Class of 2026",
    photo: mattKamin,
    hometown: "Dunlap, Illinois",
    handicap: [{ label: BACHELOR, value: 27 }],
    bio: "Skater turned golfer, freshly outfitted with a full bag of proven tech. After swing videos leaked ahead of the Bachelor Major, he arrived as the field’s dark horse.",
    signatures: ["Dark horse", "Full bag of tech", "Vertical surfaces"],
    hawkeye: {
      lastSeason: "2018–19",
      events: "Freestyle",
      study: "Communication studies",
      highlights: [
        "Honorable mention All-American, 200 free relay (2017–18)",
        "Swam on a school-record 200 free relay at the 2018 NCAAs",
      ],
    },
  },
  {
    slug: "jack-smith",
    name: "Jack Smith",
    nickname: "Daddy Jack",
    status: "Rookie · Class of 2026",
    photo: jackSmith,
    hometown: "Stoke-on-Trent, England",
    handicap: [{ label: BACHELOR, value: 30 }],
    bio: "Firm believer that practice is overrated. Brings British Isles golf heritage, dad strength, and Stoke City loyalty to the links — and mostly looks forward to fish and chips at the turn.",
    signatures: ["Dad strength", "Links heritage", "Stoke City #1 fan"],
    hawkeye: {
      lastSeason: "2018–19",
      events: "Freestyle",
      study: "Sport & recreation management",
      highlights: [
        "Sixth in the 100 free at the 2018 Big Tens in a school-record 42.71",
        "Big Ten bronze on a school-record 400 free relay (2019)",
        "Swam for England at the European Junior Championships",
      ],
    },
  },
];

export function currentHandicap(member: Member): number {
  return member.handicap[member.handicap.length - 1].value;
}
