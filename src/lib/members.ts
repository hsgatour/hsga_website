export type MemberStatus = "Founding Member" | "Rookie · Class of 2026";

export type Member = {
  slug: string;
  name: string;
  nickname: string;
  status: MemberStatus;
  /** GHIN handicap as listed for the April 2026 Black Jack-et Championship. */
  handicap: number;
  bio: string;
  signatures: string[];
};

export const handicapAsOf = "April 2026";

export const members: Member[] = [
  {
    slug: "forrest-white",
    name: "Forrest White",
    nickname: "FoFo Bulldog",
    status: "Founding Member",
    handicap: 14,
    bio: "The inaugural Black Jack-et champion. Flies in from sunny California with an armada of the newest equipment and a champion’s taste in fine dining — he chose McDonald’s for the 2026 Champion Dinner.",
    signatures: ["Inaugural champion", "Champion Dinner host", "Tour-van equipment"],
  },
  {
    slug: "michal-brzus",
    name: "Michal Brzus",
    nickname: "Dr. Meow · Polish Bryson Jr.",
    status: "Founding Member",
    handicap: 14,
    bio: "Host of the inaugural Homecoming Major and the man who found the Black Jacket. Swings the KRANK and keeps the field guessing: will it be kranking, or will we see the famous provisional?",
    signatures: ["The KRANK", "The provisional®", "Jacket procurement"],
  },
  {
    slug: "isaak-webb",
    name: "Isaak Webb",
    nickname: "Big Saak · Albatross Johnson",
    status: "Founding Member",
    handicap: 21,
    bio: "Self-declared future Masters champion. Excitement is guaranteed, the bucket hat is mandatory, and he always carries a spare ball. The only thing that has ever stopped him is the bad tech®.",
    signatures: ["Bucket hat", "The spare ball", "Bad tech®"],
  },
  {
    slug: "rj-hemmingsen",
    name: "RJ Hemmingsen",
    nickname: "Darth Raj",
    status: "Founding Member",
    handicap: 27,
    bio: "Everyone’s favorite. Bombs drives with exotic tech and rolls putts with the scientifically proven L.A.B. Talk too much on the tee box, though, and Darth Raj® will be unleashed.",
    signatures: ["L.A.B. putter", "Long ball", "Darth Raj®"],
  },
  {
    slug: "weston-credit",
    name: "Weston Credit",
    nickname: "The Groom",
    status: "Rookie · Class of 2026",
    handicap: 24,
    bio: "Tragically missed the inaugural Homecoming Major, then debuted at Mistwood on home turf with course knowledge and the Qi4D LS. Under Association rules, should he win, the Jacket goes to the wedding.",
    signatures: ["Home-course advantage", "Qi4D LS", "Wedding clause"],
  },
  {
    slug: "matt-kamin",
    name: "Matt Kamin",
    nickname: "Mart",
    status: "Rookie · Class of 2026",
    handicap: 27,
    bio: "Skater turned golfer, freshly outfitted with a full bag of proven tech. After swing videos leaked ahead of Mistwood, he arrived as the field’s dark horse.",
    signatures: ["Dark horse", "Full bag of tech", "Vertical surfaces"],
  },
  {
    slug: "stjepan-fjolic",
    name: "Stjepan Fjolic",
    nickname: "Stev · Snake Eyes",
    status: "Rookie · Class of 2026",
    handicap: 30,
    bio: "Having conquered the United States — and its citizenship exam — Stev set his sights on the Black Jacket. Plays Snake Eyes equipment and enjoys a legendary Slavic constitution.",
    signatures: ["Snake Eyes tech", "Iron constitution", "New citizen"],
  },
  {
    slug: "jack-smith",
    name: "Jack Smith",
    nickname: "Daddy Jack",
    status: "Rookie · Class of 2026",
    handicap: 30,
    bio: "Firm believer that practice is overrated. Brings British Isles golf heritage, dad strength, and Stoke City loyalty to the links — and mostly looks forward to fish and chips at the turn.",
    signatures: ["Dad strength", "Links heritage", "Stoke City #1 fan"],
  },
];

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
