"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { ProfileButton } from "./ProfileButton";
import { ThemeToggle } from "./ThemeToggle";

const items = [...site.nav, ...site.tourTabs.slice(1)];

/**
 * Phone menu. Closes when a link is chosen, on Escape, and on a tap outside —
 * the header persists across client-side navigation, so it must close itself.
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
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
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="flex h-10 items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-fg"
      >
        Menu
        <span
          className={`block h-px w-5 bg-gold transition-transform duration-300 ${open ? "rotate-90" : ""}`}
          aria-hidden
        />
      </button>
      {open ? (
        <div
          id="mobile-menu"
          className="absolute right-0 top-12 w-52 border border-line bg-surface p-5 shadow-xl"
        >
          <div className="mb-3 empty:hidden" onClick={() => setOpen(false)}>
            <ProfileButton className="w-full justify-center" />
          </div>
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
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
