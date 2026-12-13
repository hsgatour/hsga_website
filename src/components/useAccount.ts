"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import type { Me } from "@/lib/me";

export type Account = Extract<Me, { loggedIn: true }>;

/**
 * Login state for the header, shared by every badge on the page.
 *  - "unknown": server render, before the browser can read its cookies
 *  - "out": not logged in
 *  - "in": logged in; `account` fills in once /api/me answers (null until then)
 */
export type AccountState = { status: "unknown" } | { status: "out" } | { status: "in"; account: Account | null };

const UNKNOWN: AccountState = { status: "unknown" };
const OUT: AccountState = { status: "out" };

// Mirrors LOGGED_IN_HINT in lib/auth.ts (not imported: that module is server-only).
const hasHint = () => /(?:^|;\s*)hsga_in=1/.test(document.cookie);

let state: AccountState | undefined;
let inflight: Promise<void> | undefined;
const listeners = new Set<() => void>();

function set(next: AccountState) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): AccountState {
  // First read in the browser: the cookie says right away whether someone is logged in.
  state ??= hasHint() ? { status: "in", account: null } : OUT;
  return state;
}

/** Asks the server who is logged in. A failed check keeps the current state rather than guessing. */
function load() {
  inflight ??= fetch("/api/me", { cache: "no-store", credentials: "same-origin" })
    .then(async (res) => {
      if (!res.ok) return;
      const me = (await res.json()) as Me;
      set(me.loggedIn ? { status: "in", account: me } : OUT);
    })
    .catch(() => {})
    .finally(() => {
      inflight = undefined;
    });
  return inflight;
}

/** Re-reads the cookie; fetches the name and photo when someone has just logged in. */
function sync(force = false) {
  const current = getSnapshot();
  if (!hasHint()) {
    if (current.status !== "out") set(OUT);
    return;
  }
  if (current.status !== "in") set({ status: "in", account: null });
  if (force || current.status !== "in" || !current.account) void load();
}

export function useAccount(): AccountState {
  const pathname = usePathname();
  const account = useSyncExternalStore(subscribe, getSnapshot, () => UNKNOWN);

  // After every navigation (logging in and out both redirect), and when the tab comes back
  // into view, since a session can expire or be ended from another device.
  useEffect(() => sync(), [pathname]);
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") sync(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  return account;
}
