// Visual audit, run in CI (never needed locally): screenshots every page at phone
// and desktop sizes, exercises the member dialog and the phone menu, and reports
// anything wider than the viewport or text spilling out of its box.
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, devices } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "screenshots";
mkdirSync(OUT, { recursive: true });

const pages = [
  "/",
  "/about",
  "/members",
  "/tour",
  "/tour/events",
  "/tour/champions",
  "/tour/rules",
  "/tour/courses",
  "/tour/events/homecoming-major-2025",
  "/tour/events/bachelor-major-2026",
  "/tour/events/not-a-golf-trip-2026",
  "/tour/events/steves-wedding-major-2026",
  "/login",
];

/** Pages that call outside services from the browser as they open. */
const slowOutside = new Set(["/tour/courses"]);

const viewports = {
  phone: { ...devices["iPhone 13"] },
  small: { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  desktop: { viewport: { width: 1440, height: 900 } },
};

const report = [];
const note = (vp, where, msg) => report.push(`[${vp}] ${where}: ${msg}`);

function findOverflow() {
  const vw = document.documentElement.clientWidth;
  const out = [];
  if (document.documentElement.scrollWidth > vw) {
    out.push(`page is ${document.documentElement.scrollWidth}px wide (viewport ${vw})`);
  }
  const clipped = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX !== "visible") return true;
    }
    return false;
  };
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > vw + 1 && !clipped(el)) {
      out.push(`<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 40)}" ends at ${Math.round(r.right)}px`);
    }
    const s = getComputedStyle(el);
    if (s.display !== "inline" && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 && s.overflowX === "visible") {
      out.push(`text spills out of <${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 40)}" (${el.scrollWidth} > ${el.clientWidth})`);
    }
  }
  return [...new Set(out)].slice(0, 25);
}

const browser = await chromium.launch();
for (const [vp, opts] of Object.entries(viewports)) {
  const ctx = await browser.newContext({ ...opts, reducedMotion: "reduce" });
  const page = await ctx.newPage();

  for (const path of pages) {
    if (slowOutside.has(path)) {
      // Its map asks public OpenStreetMap servers for courses on load; waiting for them to go quiet
      // can take longer than the 30 s page timeout, so wait for the page itself and then a moment.
      await page.goto(BASE + path, { waitUntil: "load" });
      await page.waitForTimeout(2000);
    } else {
      await page.goto(BASE + path, { waitUntil: "networkidle" });
    }
    const name = path === "/" ? "home" : path.slice(1).replaceAll("/", "_");
    if (vp !== "small") await page.screenshot({ path: `${OUT}/${vp}-${name}.png`, fullPage: true });
    for (const problem of await page.evaluate(findOverflow)) note(vp, path, problem);
  }

  // Each section in the opposite theme, chosen via the switch's stored preference
  for (const [theme, path] of [["dark", "/"], ["dark", "/members"], ["light", "/tour"]]) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    const section = path.startsWith("/tour") ? "tour" : "main";
    await page.evaluate(([s, t]) => localStorage.setItem(`hsga-theme-${s}`, t), [section, theme]);
    await page.reload({ waitUntil: "networkidle" });
    const name = path === "/" ? "home" : path.slice(1);
    if (vp !== "small") await page.screenshot({ path: `${OUT}/${vp}-${name}-${theme}.png`, fullPage: true });
    for (const problem of await page.evaluate(findOverflow)) note(vp, `${path} (${theme})`, problem);
  }
  await page.evaluate(() => localStorage.clear());

  // Member profile dialog
  await page.goto(`${BASE}/members`, { waitUntil: "networkidle" });
  await page.locator("button[aria-haspopup=dialog]").first().click();
  const dialog = page.locator("dialog[open]");
  await dialog.waitFor();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/${vp}-member-dialog.png` });
  const img = dialog.locator("img").first();
  const ratio = await img.evaluate((i) => ({
    natural: i.naturalWidth / i.naturalHeight,
    shown: i.getBoundingClientRect().width / i.getBoundingClientRect().height,
    fit: getComputedStyle(i).objectFit,
  }));
  if (ratio.fit === "cover" && Math.abs(ratio.natural - ratio.shown) > 0.02) {
    note(vp, "member dialog", `photo cropped (natural ${ratio.natural.toFixed(2)}, shown ${ratio.shown.toFixed(2)})`);
  }
  for (const problem of await page.evaluate(findOverflow)) note(vp, "member dialog", problem);
  await dialog.evaluate((d) => d.scrollTo(0, d.scrollHeight));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${vp}-member-dialog-bottom.png` });
  await page.keyboard.press("Escape");

  // Phone menu: must close after choosing a page
  if (vp !== "desktop") {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Menu" }).click();
    await page.locator("#mobile-menu").waitFor();
    await page.screenshot({ path: `${OUT}/${vp}-menu-open.png` });
    await page.locator("#mobile-menu").getByRole("link", { name: "Members" }).click();
    await page.waitForURL("**/members");
    await page.waitForTimeout(300);
    if (await page.locator("#mobile-menu").count()) note(vp, "menu", "still open after navigating");
  }

  await ctx.close();

  // Header while logged in. CI has no database, so the login check answers with a made-up member.
  const inCtx = await browser.newContext({ ...opts, reducedMotion: "reduce" });
  await inCtx.addCookies([{ name: "hsga_in", value: "1", url: BASE }]);
  await inCtx.route("**/api/me", (route) =>
    route.fulfill({
      json: { loggedIn: true, name: "Test Member", firstName: "Test", initials: "TM", photo: null, isAdmin: false },
    }),
  );
  const inPage = await inCtx.newPage();
  await inPage.goto(BASE + "/", { waitUntil: "networkidle" });
  await inPage.screenshot({ path: `${OUT}/${vp}-logged-in.png` });
  for (const problem of await inPage.evaluate(findOverflow)) note(vp, "/ (logged in)", problem);
  if (vp !== "desktop") {
    await inPage.getByRole("button", { name: "Menu" }).click();
    await inPage.locator("#mobile-menu").waitFor();
    await inPage.screenshot({ path: `${OUT}/${vp}-logged-in-menu.png` });
  }
  await inCtx.close();
}
await browser.close();

const text = report.length ? report.join("\n") : "No layout problems found.";
writeFileSync(`${OUT}/report.txt`, text + "\n");
console.log(text);
