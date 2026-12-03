import Image from "next/image";
import Link from "next/link";
import seal from "@/assets/hsga-seal.png";
import { site } from "@/lib/site";
import { Nav, TourButton } from "./Nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-md">
      {/* Thin black-and-gold band across the top, tour-site style */}
      <div className="h-1 bg-gradient-to-r from-ink via-gold to-ink" aria-hidden />
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${site.name} — home`}>
          <Image
            src={seal}
            alt=""
            width={48}
            height={48}
            priority
            className="h-12 w-12 transition-transform duration-700 group-hover:rotate-[8deg]"
          />
          <span className="leading-none">
            <span className="block font-serif text-2xl font-semibold tracking-wide text-ink">
              {site.shortName}
            </span>
            <span className="mt-1 hidden text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-muted sm:block">
              Hawkeye Swammer Golf Association
            </span>
          </span>
        </Link>

        <Nav className="hidden md:block" />

        {/* Mobile: Tour button stays visible; the rest folds into a native <details> menu */}
        <div className="flex items-center gap-5 md:hidden">
          <TourButton className="px-4! py-2!" />
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-ink [&::-webkit-details-marker]:hidden">
              Menu
              <span className="block h-px w-5 bg-gold transition-transform group-open:rotate-90" aria-hidden />
            </summary>
            <div className="absolute right-0 top-10 w-48 rounded-sm border border-line bg-white p-5 shadow-xl">
              <ul className="flex flex-col gap-4">
                {[...site.nav, ...site.tourTabs.slice(1)].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[0.78rem] font-semibold uppercase tracking-[0.22em] text-ink-soft hover:text-ink"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
