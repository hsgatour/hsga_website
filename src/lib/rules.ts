/**
 * Competition rules. Edit here; the /tour/rules page renders this file.
 * Items in `undecided` are open questions for the Commissioner — move them into
 * the Major Rules once agreed.
 */
export type Rule = { title: string; body: string };

export const standardRules = {
  intro:
    "All HSGA Tour golf — Majors and every other event — is played under the official Rules of Golf, the same rules used at PGA of America and PGA TOUR events, published jointly by the USGA and The R&A.",
  link: { href: "https://www.usga.org/rules-hub.html", label: "Read the Rules of Golf (USGA)" },
  rules: [
    { title: "Play it as it lies", body: "Play the course as you find it and the ball as it lies, unless a Rule allows relief." },
    { title: "Hole out", body: "Every hole is played to completion and every stroke and penalty is counted." },
    { title: "Course Local Rules", body: "The host course’s Local Rules and markings apply on the day." },
    { title: "When in doubt", body: "Play two balls, finish the hole with both, and let the Commissioner rule before the scorecard is signed." },
  ] satisfies Rule[],
};

export const majorRules: Rule[] = [
  {
    title: "Format",
    body: "Individual stroke play over 18 holes, handicap-adjusted. Each player’s net score is their gross score minus their Course Handicap.",
  },
  {
    title: "Handicaps",
    body: "Every player must hold an official GHIN Handicap Index. The Index on the morning of the Major is converted to a Course Handicap for the tees played: Index × (Slope Rating ÷ 113) + (Course Rating − Par).",
  },
  {
    title: "The winner",
    body: "The lowest net score wins the Major and the Black Jack-et.",
  },
  {
    title: "Scorecards",
    body: "Players keep score for each other. Cards are signed by the player and their marker and handed to the Commissioner’s office (whoever has a pen) before anyone leaves the course.",
  },
  {
    title: "Wearing the Jacket",
    body: "The champion wears the Black Jack-et for the remainder of the day — dinner, drinks and any casino activities included — until concluded by showering.",
  },
  {
    title: "The Champion Dinner",
    body: "The reigning champion hosts the Champion Dinner on the eve of the next Major, chooses the venue, and brings the Jacket back to defend it.",
  },
  {
    title: "Hydration",
    body: "Hydration breaks are mandatory. The Association takes no position on which beverages count.",
  },
];

/** Open questions for the Commissioner before the next Major. */
export const undecided: string[] = [
  "Handicap allowance: full Course Handicap (100%) or the World Handicap System recommendation of 95% for individual stroke play.",
  "Tie-breaker: sudden-death playoff, or a scorecard countback (best net back 9, then back 6, back 3, 18th).",
  "Tees: one set for the whole field, or each player’s choice with Course Handicaps adjusted for the tee played.",
  "Maximum score per hole (e.g. net double bogey) to keep pace of play reasonable.",
];

export const otherEventRules =
  "Outside the Majors there is no jacket on the line. The host picks the format — scramble, match play, best ball or none at all — and the standard Rules of Golf still apply.";
