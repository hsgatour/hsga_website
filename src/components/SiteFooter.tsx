import Image from "next/image";
import Link from "next/link";
import seal from "@/assets/hsga-seal.png";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink text-white/70">
      <div className="h-px bg-gradient-to-r from-transparent via-gold to-transparent" aria-hidden />
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[auto_1fr_auto] md:items-center">
        <Image src={seal} alt="HSGA seal" width={72} height={72} className="seal h-18 w-18" />
        <div>
          <p className="font-serif text-2xl text-white">{site.name}</p>
          <p className="mt-2 text-sm text-gold">Est. {site.founded} · Iowa City</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-[0.72rem] font-semibold uppercase tracking-[0.22em]">
            {[...site.nav, site.tour].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-gold-bright">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/account" className="transition-colors hover:text-gold-bright">
                Member Login
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-6 py-6 text-xs leading-relaxed text-white/45">
          © {new Date().getFullYear()} {site.name}. A private social club of friends. Not affiliated
          with or endorsed by the University of Iowa, the PGA TOUR, the DP World Tour or any golf
          governing body.
        </p>
      </div>
    </footer>
  );
}
