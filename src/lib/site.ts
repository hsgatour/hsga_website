export const site = {
  name: "Hawkeye Swammer Golf Association",
  shortName: "HSGA",
  tagline: "Former Hawkeye swimmers. Questionable golfers. One Black Jacket.",
  description:
    "The Hawkeye Swammer Golf Association — home of the HSGA Tour and the Black Jack-et Championship. Founded at Homecoming 2025.",
  // TODO: replace with the real domain once one is chosen.
  url: "https://hsga-website.vercel.app",
  founded: "Homecoming 2025",
  /** Plain links in the header; the Tour gets its own gold button. */
  nav: [
    { href: "/about", label: "About" },
    { href: "/members", label: "Members" },
  ],
  tour: { href: "/tour", label: "Tour" },
  tourTabs: [
    { href: "/tour", label: "Overview" },
    { href: "/tour/events", label: "Events" },
    { href: "/tour/champions", label: "Champions" },
    { href: "/tour/courses", label: "Courses" },
    { href: "/tour/rules", label: "Rules" },
  ],
} as const;

export const commissioner = {
  name: "Mr. Angus “Slice” Mulligan",
  title: "Commissioner, HSGA Tour",
  bio: "Born in Fife and raised a long par five from the Old Course at St Andrews, Mr. Mulligan grew up carrying bags for the Scottish greats and learned the game where it was invented. A gentleman of the old school, he presides over the Tour with a firm handshake, an immaculate three-piece suit and an unshakable belief that the first tee shot doesn’t count. He rules on every disputed drop, sanctions every Major, and has never once been seen holding a club.",
  quote: "Gentlemen, the first one was a practice swing.",
} as const;
