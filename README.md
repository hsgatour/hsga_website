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
| `/tour/events/[slug]` | One page per event: champion photos, program (members only), scorecards, photo carousel |
| `/tour/champions` | Roll of Black Jack-et champions |
| `/tour/courses` | Course finder (map search with a radius) and the members' vote on the next event's course |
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

An event's program is for members only. It lives in `programs/<slug>/program.pdf` (or `program.html`),
outside `public/`, and is listed on the event as `program: "pdf"` (or `"html"`); the route
`/tour/events/<slug>/program` sends it only to someone logged in. Never put a program in `public/`. Event photos live in
`src/assets/events/<slug>/` (about 2000px on the long side, metadata stripped). Import them at the top of
`events.ts` and list them under the event's `media`: `champion` (the winner in the jacket, shown near the
top), `scorecards` (official championship cards) and `gallery` (everything else, in the carousel).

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

## Course finder

`/tour/courses` searches [OpenStreetMap](https://www.openstreetmap.org) data, so it needs no API keys or
accounts: places come from Nominatim and golf courses (`leisure=golf_course`) from the Overpass API, both
called through `/api/places` and `/api/courses` and cached for a day. The map is Leaflet with OpenStreetMap
tiles. Course details (holes, website, phone, public or private) are whatever the map has.

## Member logins

Members log in at `/login` with a username and password; there is no public sign-up.

- **Database:** Neon Postgres, connected through the Vercel project (`DATABASE_URL`).
  Preview deployments get their own Neon branch, so testing never touches real accounts.
- **Schema:** `db/migrations/*.sql`, applied in order by `scripts/migrate.mjs` as part of `pnpm build`.
  Add a new numbered file for each change; never edit one that has shipped.
- **First admin / recovery:** set `ADMIN_BOOTSTRAP_PASSWORD` in Vercel. The next build creates the admin
  `michal` with it, and any later *change* to its value resets `michal` to the new value on the next build
  (no forced change: the admin picked it). Keep it set; an unchanged value does nothing.
- **Admins** create logins and reset passwords at `/admin`; each gives a one-time temporary password
  that the member must change on first login. Members change their own password at `/account`.
- **Member edits:** `/account/profile` (nickname, hometown, bio, signatures), `/account/handicap`
  (dated index entries that extend the official program numbers) and `/account/bag` (up to 14 clubs, a dated
  snapshot per day). They are stored in the database and layered over `src/lib/members.ts`; name, photo, status,
  office, Hawkeye career and official handicaps stay in code. Admins can edit anyone's from `/admin`.
- **Course vote:** `/tour/courses`. Anyone can search the map; logged-in members nominate up to 3 courses
  per vote and each get one vote, which they can move until voting closes. Admins close a vote and open the
  next one on the same page. Votes live in `course_polls`, `course_nominations` and `course_votes`.
- Passwords are bcrypt-hashed; sessions are random tokens in an httpOnly cookie (only a hash is stored);
  5 wrong passwords for a login within 12 hours locks it for 12 hours (`login_lockouts`). The login page says
  how many tries are left and, once locked, how long until it opens. A correct password resets the count; an
  admin password reset or the Unlock button on `/admin` lifts a lock early. Separately, 20 wrong passwords from
  one connection in 15 minutes pauses that connection for 15 minutes.
