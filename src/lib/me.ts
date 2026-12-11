/** What the header shows about the person logged in on this browser (from GET /api/me). */
export type Me =
  | { loggedIn: false }
  | { loggedIn: true; name: string; firstName: string; initials: string; photo: string | null; isAdmin: boolean };
