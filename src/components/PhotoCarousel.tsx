"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { EventImage } from "@/lib/events";

function Arrow({ dir, onClick, label, disabled }: { dir: "prev" | "next"; onClick: () => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 text-lg text-gold-deep transition-colors duration-300 hover:bg-gold hover:text-ink disabled:pointer-events-none disabled:opacity-30"
    >
      {dir === "prev" ? "←" : "→"}
    </button>
  );
}

/**
 * Horizontal, swipeable strip of event photos. Arrows step one photo at a time;
 * tapping a photo opens it full size in a dialog, where ← / → keep browsing.
 */
export function PhotoCarousel({ images }: { images: EventImage[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);

  // Which photo sits closest to the left edge of the strip.
  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const items = Array.from(track.children) as HTMLElement[];
    let best = 0;
    let bestDist = Infinity;
    items.forEach((el, i) => {
      const dist = Math.abs(el.offsetLeft - track.offsetLeft - track.scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    // At the far right the last photos can't reach the left edge; count that as the end.
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = items.length - 1;
    setCurrent(best);
  };

  const scrollTo = (i: number) => {
    const track = trackRef.current;
    const el = track?.children[i] as HTMLElement | undefined;
    if (!track || !el) return;
    track.scrollTo({ left: el.offsetLeft - track.offsetLeft, behavior: "smooth" });
  };

  const open = (i: number) => {
    setViewing(i);
    dialogRef.current?.showModal();
  };

  const step = useCallback(
    (delta: number) => setViewing((v) => (v === null ? v : (v + delta + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (viewing === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [viewing, step]);

  const shown = viewing === null ? null : images[viewing];

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Photos</p>
          <p className="mt-2 font-serif text-3xl text-fg md:text-4xl">From the weekend</p>
        </div>
        {images.length > 1 ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-sm tabular-nums text-muted sm:inline">
              {current + 1} / {images.length}
            </span>
            <Arrow dir="prev" label="Previous photo" onClick={() => scrollTo(current - 1)} disabled={current === 0} />
            <Arrow
              dir="next"
              label="Next photo"
              onClick={() => scrollTo(current + 1)}
              disabled={current === images.length - 1}
            />
          </div>
        ) : null}
      </div>

      <ul
        ref={trackRef}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((img, i) => (
          <li
            key={img.image.src}
            className="h-64 shrink-0 snap-start sm:h-80 md:h-96"
            style={{ aspectRatio: `${img.image.width} / ${img.image.height}` }}
          >
            <button
              type="button"
              onClick={() => open(i)}
              aria-haspopup="dialog"
              className="group relative block h-full w-full overflow-hidden border border-line bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <Image
                src={img.image}
                alt={img.alt}
                placeholder="blur"
                sizes="(min-width: 768px) 40vw, 80vw"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              {img.caption ? (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 to-transparent px-4 pb-3 pt-10 text-left text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white">
                  {img.caption}
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setViewing(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        aria-label={shown?.alt ?? "Photo"}
        className="m-auto max-h-[94vh] max-w-[94vw] bg-transparent p-0 backdrop:bg-ink/90"
      >
        {shown ? (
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
                  {viewing! + 1} / {images.length}
                </span>
              </span>
              <span className="flex items-center gap-2">
                {images.length > 1 ? (
                  <>
                    <Arrow dir="prev" label="Previous photo" onClick={() => step(-1)} />
                    <Arrow dir="next" label="Next photo" onClick={() => step(1)} />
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
