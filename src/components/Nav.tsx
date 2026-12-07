"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { ProfileButton } from "./ProfileButton";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Gold pill button that leads to the HSGA Tour section. */
export function TourButton({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const active = isActive(pathname, site.tour.href);
  return (
    <Link
      href={site.tour.href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-2 rounded-full bg-gold-bright px-6 py-2.5 text-[0.75rem] font-bold uppercase tracking-[0.22em] text-ink shadow-[0_6px_18px_-6px_rgba(200,160,60,0.9)] ring-1 ring-gold-deep/30 transition-all duration-300 hover:-translate-y-px hover:bg-gold hover:shadow-[0_10px_24px_-8px_rgba(148,112,29,0.9)] ${
        active ? "ring-2 ring-fg" : ""
      } ${className}`}
    >
      {site.tour.label}
      <span aria-hidden>→</span>
    </Link>
  );
}

export function Nav({ className = "" }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className={className}>
      <ul className="flex items-center gap-8">
        {site.nav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-2 text-[0.78rem] font-semibold uppercase tracking-[0.22em] transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 ${
                  active
                    ? "text-fg after:scale-x-100"
                    : "text-fg-soft after:scale-x-0 hover:text-fg hover:after:scale-x-100"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
        <li>
          <TourButton />
        </li>
        <li className="-ml-4 empty:hidden">
          <ProfileButton />
        </li>
      </ul>
    </nav>
  );
}

/** Sub-tabs inside the Tour section, styled for the black Tour band. */
export function TourTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Tour" className="overflow-x-auto">
      <ul className="flex gap-8">
        {site.tourTabs.map((tab) => {
          const active =
            tab.href === site.tour.href ? pathname === tab.href : isActive(pathname, tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap border-b-2 py-4 text-[0.75rem] font-semibold uppercase tracking-[0.22em] transition-colors duration-300 ${
                  active
                    ? "border-gold-bright text-white"
                    : "border-transparent text-white/55 hover:border-gold/50 hover:text-white"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
