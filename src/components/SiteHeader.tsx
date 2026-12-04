import Image from "next/image";
import Link from "next/link";
import seal from "@/assets/hsga-seal.png";
import { site } from "@/lib/site";
import { MobileMenu } from "./MobileMenu";
import { Nav, TourButton } from "./Nav";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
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
            className="seal h-12 w-12 transition-transform duration-700 group-hover:rotate-[8deg]"
          />
          <span className="leading-none">
            <span className="block font-serif text-2xl font-semibold tracking-wide text-fg">
              {site.shortName}
            </span>
            <span className="mt-1 hidden text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-muted sm:block">
              Hawkeye Swammer Golf Association
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Nav />
          <ThemeToggle />
        </div>

        {/* Mobile: Tour button stays visible; the rest folds into the menu */}
        <div className="flex items-center gap-4 md:hidden">
          <TourButton className="px-4! py-2!" />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
