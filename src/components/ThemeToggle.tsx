"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { sectionDefaults, sectionFor, themeKey, type Section, type Theme } from "@/lib/theme";

function readStoredTheme(section: Section): Theme | null {
  try {
    const v = localStorage.getItem(themeKey(section));
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const getTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/**
 * Keeps the section default in step with client-side navigation: walking into
 * the Tour turns the lights down, walking out turns them back up — unless the
 * visitor has flipped the switch in that section.
 */
export function ThemeSync() {
  const pathname = usePathname();
  useEffect(() => {
    const section = sectionFor(pathname);
    applyTheme(readStoredTheme(section) ?? sectionDefaults[section]);
  }, [pathname]);
  return null;
}

/** Light/dark slider. The choice is remembered for the current section only. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const theme = useSyncExternalStore(subscribe, getTheme, () => "light" as Theme);
  const dark = theme === "dark";

  const toggle = () => {
    const next: Theme = dark ? "light" : "dark";
    try {
      localStorage.setItem(themeKey(sectionFor(pathname)), next);
    } catch {
      // private mode: still switch for this page view
    }
    applyTheme(next);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light" : "Switch to dark"}
      onClick={toggle}
      className={`relative inline-flex h-7 w-14 shrink-0 items-center rounded-full border border-gold/60 bg-surface-2 transition-colors duration-300 ${className}`}
    >
      {/* track icons */}
      <span className="absolute left-1.5 text-[0.7rem] text-gold-deep" aria-hidden>
        ☀
      </span>
      <span className="absolute right-1.5 text-[0.7rem] text-gold-deep" aria-hidden>
        ☾
      </span>
      {/* knob */}
      <span
        className={`absolute top-0.5 h-[1.375rem] w-[1.375rem] rounded-full bg-gold-bright shadow-md ring-1 ring-ink/20 transition-transform duration-300 ${
          dark ? "translate-x-[1.875rem]" : "translate-x-0.5"
        }`}
        aria-hidden
      />
    </button>
  );
}
