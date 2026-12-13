import { readFile } from "node:fs/promises";
import path from "node:path";
import { currentUser } from "@/lib/auth";
import { getEvent } from "@/lib/events";

// Always checked per request: the answer depends on who is asking.
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

const TYPES = { pdf: "application/pdf", html: "text/html; charset=utf-8" } as const;

// Never stored by a browser, proxy or Vercel's CDN, and kept out of search results.
const PRIVATE = { "Cache-Control": "private, no-store", Vary: "Cookie", "X-Robots-Tag": "noindex, nofollow" };

/** Shown in place of the program when nobody (or an expired session) is logged in. */
function membersOnly(status: number, message: string) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Members only</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0d0c;color:#f4efe4;font:16px/1.5 Georgia,serif;text-align:center;padding:24px}a{color:#d9b55a}</style></head>
<body><div><p style="letter-spacing:.2em;text-transform:uppercase;font-size:12px;color:#d9b55a">Members only</p><p>${message}</p><p><a href="/login" target="_top">Member login</a></p></div></body></html>`;
  return new Response(html, { status, headers: { ...PRIVATE, "Content-Type": TYPES.html } });
}

// GET /tour/events/<slug>/program → the event's program, for logged-in members only.
export async function GET(_req: Request, { params }: Params) {
  const { slug } = await params;
  const kind = getEvent(slug)?.media?.program;
  if (!kind) return new Response("Not found", { status: 404, headers: PRIVATE });

  const hasDb = !!(process.env.DATABASE_URL || process.env.STORAGE_URL);
  let user = null;
  try {
    user = hasDb ? await currentUser() : null;
  } catch (err) {
    console.error("program: session check failed", err);
    return membersOnly(503, "The login check didn’t go through. Try again in a moment.");
  }
  if (!user) return membersOnly(401, "The program is for members of the Association. Log in to see it.");

  // programs/ sits outside public/, so these files are reachable only through this route.
  const file = await readFile(path.join(process.cwd(), "programs", slug, `program.${kind}`));
  const headers: Record<string, string> = {
    ...PRIVATE,
    "Content-Type": TYPES[kind],
    "Content-Disposition": `inline; filename="${slug}-program.${kind}"`,
  };
  // The HTML program runs no scripts, even when opened full screen outside the page's iframe.
  if (kind === "html") headers["Content-Security-Policy"] = "sandbox allow-same-origin allow-popups allow-popups-to-escape-sandbox";
  return new Response(new Uint8Array(file), { headers });
}
