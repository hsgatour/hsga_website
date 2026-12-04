export type Theme = "light" | "dark";
export type Section = "main" | "tour";

/** Section default: the Tour is the dark room, everything else is light. */
export const sectionDefaults: Record<Section, Theme> = { main: "light", tour: "dark" };

export function sectionFor(pathname: string): Section {
  return /^\/tour(\/|$)/.test(pathname) ? "tour" : "main";
}

/** Each section remembers its own choice, so flipping one never changes the other's default. */
export const themeKey = (section: Section) => `hsga-theme-${section}`;

/**
 * Runs in <head> before first paint so there is no flash of the wrong theme.
 * Kept as a string because it executes before React loads.
 */
export const themeBootScript = `(function(){try{var s=/^\\/tour(\\/|$)/.test(location.pathname)?"tour":"main";var p=localStorage.getItem("hsga-theme-"+s);document.documentElement.dataset.theme=(p==="light"||p==="dark")?p:(s==="tour"?"dark":"light");}catch(e){document.documentElement.dataset.theme="light";}})();`;
