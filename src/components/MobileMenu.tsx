"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { AccountPanel, MenuBadge, useMenuLabel } from "./AccountBadge";
import { ThemeToggle } from "./ThemeToggle";

const items = [...site.nav, ...site.tourTabs.slice(1)];

/**
 * Phone menu. Closes when a link is chosen, on Escape, and on a tap outside —
 * the header persists across client-side navigation, so it must close itself.
 */
export function MobileMenu() {
  const pathname = usePathname();
  // Remembers the page it was opened on, so it also closes itself after a redirect (e.g. logging out).
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);
  const label = useMenuLabel();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpenOn(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenOn(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpenOn(open ? null : pathname)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={label}
        className="flex h-10 items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-fg"
      >
        Menu
        <MenuBadge open={open} />
      </button>
      {open ? (
        <div
          id="mobile-menu"
          className="absolute right-0 top-12 w-60 border border-line bg-surface p-5 shadow-xl"
        >
          <AccountPanel onNavigate={close} />
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={`block py-2.5 text-[0.78rem] font-semibold uppercase tracking-[0.22em] ${
                      active ? "text-gold-deep" : "text-fg-soft hover:text-fg"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">
              Dark mode
            </span>
            <ThemeToggle />
          </div>
        </div>
      ) : null}
    </div>
  );
}
