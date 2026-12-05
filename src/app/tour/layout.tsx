import Image from "next/image";
import type { ReactNode } from "react";
import tourLogo from "@/assets/hsga-tour.jpg";
import { TourTabs } from "@/components/Nav";
import { ScrollToTop } from "@/components/ScrollToTop";

export default function TourLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ScrollToTop />
      {/*
        The Tour banner: pure black behind the Tour mark on the left, warming to
        gold on the right. Phones get a diagonal so the centred title stays on black.
      */}
      <section className="relative overflow-hidden bg-ink bg-[linear-gradient(160deg,#0d0d0c_0%,#0d0d0c_55%,#3a2c11_80%,#8a6a22_100%)] text-white md:bg-[linear-gradient(90deg,#0d0d0c_0%,#0d0d0c_38%,#241c0e_55%,#5a4416_74%,#a07c28_90%,#c8a03c_100%)]">
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 pb-6 pt-10 md:flex-row md:gap-14 md:pb-10 md:pt-14">
          <Image
            src={tourLogo}
            alt="HSGA Tour"
            width={420}
            height={420}
            sizes="(min-width: 768px) 420px, 288px"
            priority
            className="reveal h-72 w-72 shrink-0 mix-blend-lighten md:h-[26rem] md:w-[26rem]"
          />
          <div className="text-center md:text-left">
            <p className="eyebrow reveal text-gold!">Hawkeye Swammer Golf Association</p>
            <p className="reveal reveal-delay-1 mt-4 font-serif text-6xl font-medium leading-none md:text-8xl">
              The HSGA Tour
            </p>
            <p className="reveal reveal-delay-2 mt-5 max-w-md text-lg text-white/70">
              Majors, champions and the pursuit of the Black Jack-et.
            </p>
          </div>
        </div>
        <div className="relative mx-auto max-w-6xl border-t border-white/10 px-6">
          <TourTabs />
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-gold to-gold-bright" aria-hidden />
      </section>
      {children}
    </>
  );
}
