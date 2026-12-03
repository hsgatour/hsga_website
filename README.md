# HSGA — Hawkeye Swammer Golf Association

Website for the HSGA and the HSGA Tour, home of the Black Jack-et Championship.

Stack: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, pnpm. Deploys on Vercel.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Seal hero, latest Major, the Black Jack-et and roll of champions, member teaser |
| `/about` | History (Homecoming 2025 → Mistwood 2026) and traditions |
| `/members` | Founding members and the 2026 rookie class |
| `/events` | HSGA Tour hero (Tour logo) with schedule and results |
| `/events/[slug]` | One page per Major |

## Editing content

All copy that changes lives in `src/lib/`:

- `site.ts` — name, tagline, nav, domain
- `members.ts` — members, nicknames, handicaps, bios
- `events.ts` — Majors: date, venue, field, champion, traditions

To record a champion, set `champion` on the event in `events.ts`. To add a Major, add an object
there; its page is generated from the `slug`.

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
