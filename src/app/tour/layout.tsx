import Image from "next/image";
import type { ReactNode } from "react";
import tourLogo from "@/assets/hsga-tour.jpg";
import { TourTabs } from "@/components/Nav";

export default function TourLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* The one black room in the house, for the Tour mark */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_40%,rgba(200,160,60,0.2),transparent_60%)]"
          aria-hidden
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 pt-10 md:flex-row md:gap-12">
          <Image
            src={tourLogo}
            alt="HSGA Tour"
            width={220}
            height={220}
            priority
            className="reveal h-44 w-44 mix-blend-lighten md:h-56 md:w-56"
          />
          <div className="text-center md:text-left">
            <p className="eyebrow reveal text-gold!">Hawkeye Swammer Golf Association</p>
            <p className="reveal reveal-delay-1 mt-3 font-serif text-5xl font-medium md:text-6xl">
              The HSGA Tour
            </p>
            <p className="reveal reveal-delay-2 mt-3 max-w-md text-white/65">
              Majors, champions and the pursuit of the Black Jack-et.
            </p>
          </div>
        </div>
        <div className="relative mx-auto mt-6 max-w-6xl border-t border-white/10 px-6">
          <TourTabs />
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-gold to-transparent" aria-hidden />
      </section>
      {children}
    </>
  );
}
