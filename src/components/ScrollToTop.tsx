"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Next.js scrolls to where the changed part of the page begins, which on the Tour is
 * just below the banner. Put the page back at the very top on every Tour navigation so
 * the logo is always seen first. Back/forward keeps the browser's own scroll position,
 * and links to an anchor (e.g. #commissioner) are left alone.
 */
export function ScrollToTop() {
  const pathname = usePathname();
  const fromHistory = useRef(false);

  useEffect(() => {
    const onPop = () => {
      fromHistory.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (fromHistory.current) {
      fromHistory.current = false;
      return;
    }
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
