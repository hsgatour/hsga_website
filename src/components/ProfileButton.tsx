"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const noop = () => () => {};
// Mirrors LOGGED_IN_HINT in lib/auth.ts (not imported: that module is server-only).
const isLoggedIn = () => /(?:^|;\s*)hsga_in=1/.test(document.cookie);

/** Black-and-gold "My Profile" pill, shown only once someone has logged in on this browser. */
export function ProfileButton({ className = "" }: { className?: string }) {
  const pathname = usePathname(); // re-check the cookie after every navigation (e.g. right after logging in)
  const loggedIn = useSyncExternalStore(noop, isLoggedIn, () => false);
  if (!loggedIn) return null;
  const active = pathname.startsWith("/account") || pathname.startsWith("/admin");
  return (
    <Link
      href="/account"
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[0.75rem] font-bold uppercase tracking-[0.22em] text-gold-bright ring-1 ring-gold/60 transition-all duration-300 hover:-translate-y-px hover:ring-gold-bright ${
        active ? "ring-2 ring-gold-bright" : ""
      } ${className}`}
    >
      My Profile
    </Link>
  );
}
