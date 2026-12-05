"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { EventImage } from "@/lib/events";

function Arrow({ dir, onClick, label }: { dir: "prev" | "next"; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 text-lg text-gold-deep transition-colors duration-300 hover:bg-gold hover:text-ink"
    >
      {dir === "prev" ? "←" : "→"}
    </button>
  );
}

/** Where a slide sits relative to the one in front: 0 = centre, ±1 = either side, … */
function slideStyle(offset: number, img: EventImage): CSSProperties {
  const abs = Math.abs(offset);
  const side = Math.sign(offset);
  const hidden = abs > 2;
  return {
    aspectRatio: `${img.image.width} / ${img.image.height}`,
    transform: [
      "translate(-50%, -50%)",
      `translateX(calc(var(--step) * ${offset}))`,
      `translateZ(${-abs * 160}px)`,
      // Side photos turn their face toward the centre, like pages of an open book.
      `rotateY(${-side * 42}deg)`,
      `scale(${abs === 0 ? 1 : 0.84})`,
    ].join(" "),
    zIndex: 10 - abs,
    opacity: hidden ? 0 : abs === 2 ? 0.55 : 1,
    pointerEvents: hidden ? "none" : undefined,
  };
}

/**
 * Cover-flow strip of event photos. The current photo sits large in the centre; its
 * neighbours stand angled and set back on either side and rotate in as you browse
 * (arrows, swipe, ← / →, or tap a side photo). Tap the centre photo to see it full size.
 */
export function PhotoCarousel({ images }: { images: EventImage[] }) {
  const n = images.length;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeRef = useRef<{ x: number; moved: boolean } | null>(null);
  const [current, setCurrent] = useState(0);
  const [viewing, setViewing] = useState(false);

  const go = useCallback((i: number) => setCurrent(((i % n) + n) % n), [n]);

  const open = () => {
    setViewing(true);
    dialogRef.current?.showModal();
  };

  // Arrow keys browse the full-size viewer while it is open.
  useEffect(() => {
    if (!viewing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(current + 1);
      if (e.key === "ArrowLeft") go(current - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [viewing, current, go]);

  const shown = images[current];

  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Photos</p>
          <p className="mt-2 font-serif text-3xl text-fg md:text-4xl">From the weekend</p>
        </div>
        {n > 1 ? (
          <div className="flex items-center gap-3">
            <Arrow dir="prev" label="Previous photo" onClick={() => go(current - 1)} />
            <Arrow dir="next" label="Next photo" onClick={() => go(current + 1)} />
          </div>
        ) : null}
      </div>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Event photos"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(current + 1);
          if (e.key === "ArrowLeft") go(current - 1);
        }}
        onPointerDown={(e) => {
          swipeRef.current = { x: e.clientX, moved: false };
        }}
        onPointerMove={(e) => {
          const s = swipeRef.current;
          if (s && Math.abs(e.clientX - s.x) > 10) s.moved = true;
        }}
        onPointerUp={(e) => {
          const s = swipeRef.current;
          if (s && Math.abs(e.clientX - s.x) > 40) go(current + (e.clientX < s.x ? 1 : -1));
        }}
        className="relative h-80 touch-pan-y select-none overflow-hidden [--step:42vw] [perspective:1400px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:h-96 sm:[--step:15rem] md:h-[30rem] md:[--step:19rem]"
      >
        <ul className="absolute inset-0 [transform-style:preserve-3d]">
          {images.map((img, i) => {
            const offset = i - current;
            const isCurrent = offset === 0;
            return (
              <li
                key={img.image.src}
                aria-hidden={!isCurrent}
                className="absolute left-1/2 top-1/2 h-[78%] max-w-[86%] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
                style={slideStyle(offset, img)}
              >
                <button
                  type="button"
                  tabIndex={isCurrent ? 0 : -1}
                  onClick={() => {
                    if (swipeRef.current?.moved) return;
                    if (isCurrent) open();
                    else go(i);
                  }}
                  aria-label={isCurrent ? `View full size: ${img.alt}` : `Show photo: ${img.alt}`}
                  className="relative block h-full w-full overflow-hidden border border-line bg-surface-2 shadow-[0_40px_70px_-30px_rgba(0,0,0,0.55)]"
                >
                  <Image
                    src={img.image}
                    alt={img.alt}
                    placeholder="blur"
                    draggable={false}
                    sizes="(min-width: 768px) 640px, 86vw"
                    className="h-full w-full object-cover"
                  />
                  {/* side photos sit in shadow so the centre one reads first */}
                  <span
                    className="pointer-events-none absolute inset-0 bg-ink transition-opacity duration-700"
                    style={{ opacity: isCurrent ? 0 : 0.38 }}
                    aria-hidden
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5 flex flex-col items-center gap-3">
        <p className="text-center text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-fg-soft" aria-live="polite">
          {shown.caption ?? shown.alt}
          {n > 1 ? (
            <span className="ml-3 tabular-nums text-muted">
              {current + 1} / {n}
            </span>
          ) : null}
        </p>
        {n > 1 ? (
          <div className="flex gap-2">
            {images.map((img, i) => (
              <button
                key={img.image.src}
                type="button"
                onClick={() => go(i)}
                aria-label={`Photo ${i + 1}`}
                aria-current={i === current ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === current ? "w-8 bg-gold" : "w-1.5 bg-line hover:bg-gold/60"}`}
              />
            ))}
          </div>
        ) : null}
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setViewing(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        aria-label={shown.alt}
        className="m-auto max-h-[94vh] max-w-[94vw] bg-transparent p-0 backdrop:bg-ink/90"
      >
        {viewing ? (
          <figure className="flex flex-col items-center">
            <Image
              src={shown.image}
              alt={shown.alt}
              placeholder="blur"
              sizes="94vw"
              className="h-auto max-h-[82vh] w-auto max-w-[94vw] object-contain"
            />
            <figcaption className="mt-3 flex w-full items-center justify-between gap-4 text-white">
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-white/80">
                {shown.caption ?? shown.alt}
                <span className="ml-3 tabular-nums text-white/50">
                  {current + 1} / {n}
                </span>
              </span>
              <span className="flex items-center gap-2">
                {n > 1 ? (
                  <>
                    <Arrow dir="prev" label="Previous photo" onClick={() => go(current - 1)} />
                    <Arrow dir="next" label="Next photo" onClick={() => go(current + 1)} />
                  </>
                ) : null}
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className="ml-2 h-11 px-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-white/80 hover:text-white"
                >
                  Close ✕
                </button>
              </span>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </div>
  );
}
