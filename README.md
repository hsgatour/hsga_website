# HSGA — Hawkeye Swammer Golf Association

Website for the HSGA and the HSGA Tour, home of the Black Jack-et Championship.

Stack: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, pnpm. Deploys on Vercel.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Seal hero, latest Major, the Black Jack-et and roll of champions, member teaser |
| `/about` | History (Homecoming 2025 → Mistwood 2026) and traditions |
| `/members` | Founding members and the 2026 rookie class |
| `/tour` | HSGA Tour overview: Tour logo, reigning champion, latest event, the Commissioner |
| `/tour/events` | Every Tour event, newest first |
| `/tour/events/[slug]` | One page per event (scorecards and gallery placeholders) |
| `/tour/champions` | Roll of Black Jack-et champions |
| `/tour/rules` | Standard Rules (Rules of Golf) and the Major Rules |

Old `/events` links redirect to `/tour/events` (see `next.config.ts`).

## Editing content

All copy that changes lives in `src/lib/`:

- `site.ts` — name, tagline, nav, Tour tabs, the Commissioner
- `members.ts` — members, photos, offices, hometowns, Hawkeye careers, handicap history, bios
- `events.ts` — Tour events: order, venue, field, champion, traditions, media
- `rules.ts` — Standard Rules, Major Rules and open questions for the Commissioner

To record a champion, set `champion` on the event in `events.ts`; the Black Jacket emblem then
appears on that member's card automatically. To add an event, add an object with the next
`order`; its page is generated from the `slug`. To extend someone's handicap chart, append a
`{ label, value }` point to their `handicap` array (one point draws as a flat line).

Event files live in `public/events/<slug>/`: the program PDF (`program.pdf`) and any photos or
scorecards. List them under the event's `media` in `events.ts` (`program`, `gallery`, `scorecards`;
images need `width`/`height`).

Member photos live in `src/assets/members/`; the Commissioner's portrait is `src/assets/commissioner.jpg`.

## Design

White at the top of every page, warming slowly to Hawkeye gold toward the footer (a full-page
gradient on `body`, see `src/app/globals.css`). Cormorant Garamond for display type, Inter for
text, small tracked uppercase labels and thin gold rules in the spirit of tour sites. The Events
section is the one black room, for the Tour mark.

## Local development

```bash
pnpm install
pnpm dev
```
