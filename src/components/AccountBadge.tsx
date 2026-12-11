"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/account/actions";
import { useAccount, type Account } from "./useAccount";

/*
 * Shows whether you're logged in, everywhere the header is:
 *   logged in  → your photo (or initials) with a green dot, and your name where there's room
 *   logged out → a hollow person icon and "Log in"
 */

function PersonIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className={className} aria-hidden>
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.75 19.5c1.2-3.4 4-5.25 7.25-5.25s6.05 1.85 7.25 5.25" strokeLinecap="round" />
    </svg>
  );
}

/** Round photo or initials, with a green "logged in" dot. `account` is null while the name is loading. */
export function Avatar({ account, size }: { account: Account | null; size: number }) {
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-ink text-gold-bright ring-2 ring-gold-bright">
        {account?.photo ? (
          <Image
            src={account.photo}
            alt=""
            width={size * 2}
            height={size * 2}
            className="h-full w-full object-cover object-[50%_18%]"
          />
        ) : account ? (
          <span className="font-sans font-bold tracking-wide" style={{ fontSize: size * 0.38 }}>
            {account.initials}
          </span>
        ) : (
          <PersonIcon className="h-3/5 w-3/5" />
        )}
      </span>
      <span
        className="absolute -right-0.5 -bottom-0.5 rounded-full bg-emerald-500 ring-2 ring-surface"
        style={{ width: Math.max(9, size * 0.3), height: Math.max(9, size * 0.3) }}
        aria-hidden
      />
    </span>
  );
}

const onAccountPage = (pathname: string) => pathname.startsWith("/account") || pathname.startsWith("/admin");

/** Desktop header: "Logged in · Steve" pill with your photo, or a "Log in" button. */
export function AccountPill() {
  const state = useAccount();
  const pathname = usePathname();

  if (state.status === "unknown") return <span className="inline-block h-11 w-28" aria-hidden />;

  if (state.status === "out") {
    return (
      <Link
        href="/login"
        aria-current={pathname === "/login" ? "page" : undefined}
        className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[0.75rem] font-bold uppercase tracking-[0.22em] text-fg-soft ring-1 ring-line transition-colors duration-300 hover:text-fg hover:ring-gold"
      >
        <PersonIcon className="h-4 w-4" />
        Log in
      </Link>
    );
  }

  const { account } = state;
  const active = onAccountPage(pathname);
  return (
    <Link
      href="/account"
      aria-current={active ? "page" : undefined}
      aria-label={account ? `Logged in as ${account.name}. Open my account` : "Logged in. Open my account"}
      title={account ? `Logged in as ${account.name}` : "Logged in"}
      className={`inline-flex h-11 items-center gap-2.5 rounded-full bg-ink py-1 pr-5 pl-1.5 ring-1 ring-gold/60 transition-all duration-300 hover:-translate-y-px hover:ring-gold-bright ${
        active ? "ring-2 ring-gold-bright" : ""
      }`}
    >
      <Avatar account={account} size={32} />
      <span className="whitespace-nowrap leading-none">
        <span className="block text-[0.55rem] font-semibold uppercase tracking-[0.2em] text-emerald-400">
          Logged in
        </span>
        <span className="mt-1 block max-w-[8rem] truncate text-[0.75rem] font-bold uppercase tracking-[0.18em] text-gold-bright">
          {account?.firstName ?? "My Profile"}
        </span>
      </span>
    </Link>
  );
}

/** Phone Menu button: your photo with a green dot when logged in, a hollow person icon when not. */
export function MenuBadge({ open }: { open: boolean }) {
  const state = useAccount();

  if (state.status === "unknown") {
    return <span className="inline-block h-8 w-8" aria-hidden />;
  }
  if (state.status === "out") {
    return (
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full text-muted ring-1 transition-colors ${
          open ? "ring-gold" : "ring-line"
        }`}
        aria-hidden
      >
        <PersonIcon className="h-[1.1rem] w-[1.1rem]" />
      </span>
    );
  }
  return (
    <span aria-hidden className={`flex rounded-full transition-shadow ${open ? "shadow-[0_0_0_3px_var(--surface),0_0_0_4px_var(--gold)]" : ""}`}>
      <Avatar account={state.account} size={32} />
    </span>
  );
}

/** Accessible name for the Menu button, so screen readers hear the login state too. */
export function useMenuLabel() {
  const state = useAccount();
  if (state.status === "in") return `Menu. Logged in${state.account ? ` as ${state.account.name}` : ""}`;
  if (state.status === "out") return "Menu. Not logged in";
  return "Menu";
}

/** Top of the phone menu: who's logged in, with My account and Log out, or a login button. */
export function AccountPanel({ onNavigate }: { onNavigate: () => void }) {
  const state = useAccount();

  if (state.status === "unknown") return null;

  if (state.status === "out") {
    return (
      <div className="mb-4 border-b border-line pb-4">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted">Not logged in</p>
        <Link
          href="/login"
          onClick={onNavigate}
          className="mt-3 flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[0.75rem] font-bold uppercase tracking-[0.22em] text-gold-bright ring-1 ring-gold/60"
        >
          <PersonIcon className="h-4 w-4" />
          Member login
        </Link>
      </div>
    );
  }

  const { account } = state;
  return (
    <div className="mb-4 border-b border-line pb-4">
      <div className="flex items-center gap-3">
        <Avatar account={account} size={44} />
        <div className="min-w-0 leading-tight">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-emerald-600 in-data-[theme=dark]:text-emerald-400">
            Logged in{account?.isAdmin ? " · Admin" : ""}
          </p>
          <p className="truncate font-serif text-xl text-fg">{account?.name ?? "Member"}</p>
        </div>
      </div>
      <Link
        href="/account"
        onClick={onNavigate}
        className="mt-4 flex justify-center rounded-full bg-ink px-5 py-2.5 text-[0.75rem] font-bold uppercase tracking-[0.22em] text-gold-bright ring-1 ring-gold/60"
      >
        My account
      </Link>
      <form action={logoutAction} className="mt-2">
        <button
          type="submit"
          className="w-full py-2 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted underline-offset-4 hover:text-fg hover:underline"
        >
          Log out
        </button>
      </form>
    </div>
  );
}
