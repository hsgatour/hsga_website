import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-4xl px-6 pb-16 pt-20 text-center md:pt-28">
      <p className="eyebrow reveal">{eyebrow}</p>
      <h1 className="reveal reveal-delay-1 mt-5 font-serif text-5xl font-medium leading-[1.05] text-ink md:text-7xl">
        {title}
      </h1>
      <div className="gold-rule reveal reveal-delay-2 mx-auto mt-8 max-w-xs" aria-hidden>
        <span className="text-[0.6rem]">◆</span>
      </div>
      {children ? (
        <div className="reveal reveal-delay-2 mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-ink-soft">
          {children}
        </div>
      ) : null}
    </section>
  );
}

export function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-10">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-4xl font-medium text-ink md:text-5xl">{title}</h2>
    </div>
  );
}
