export type Theme = "light" | "dark";

export const THEME_KEY = "hsga-theme";

/** Section default: the Tour is the dark room, everything else is light. */
export function defaultThemeFor(pathname: string): Theme {
  return /^\/tour(\/|$)/.test(pathname) ? "dark" : "light";
}

/**
 * Runs in <head> before first paint so there is no flash of the wrong theme.
 * Kept as a string because it executes before React loads.
 */
export const themeBootScript = `(function(){try{var p=localStorage.getItem("${THEME_KEY}");var d=/^\\/tour(\\/|$)/.test(location.pathname)?"dark":"light";document.documentElement.dataset.theme=(p==="light"||p==="dark")?p:d;}catch(e){document.documentElement.dataset.theme="light";}})();`;
