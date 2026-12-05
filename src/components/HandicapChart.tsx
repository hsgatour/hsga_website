"use client";

import { useEffect, useRef, useState } from "react";
import type { HandicapPoint } from "@/lib/members";

const H = 200;
const PAD = { top: 28, right: 16, bottom: 32, left: 32 };
// Theme tokens, applied via style so they follow light/dark (gold-deep is 4.7:1 on white, ~8:1 on the dark surface).
const LINE = { stroke: "var(--gold-deep)" };
const MARKER = { fill: "var(--gold-deep)", stroke: "var(--surface)" };

function niceTicks(min: number, max: number): number[] {
  const span = max - min;
  const step = span <= 6 ? 1 : span <= 12 ? 2 : 5;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t);
  return ticks;
}

/**
 * Single-series handicap line. With one reading there is no history yet, so it
 * is drawn as a flat dashed line at that value.
 */
export function HandicapChart({ points, name }: { points: HandicapPoint[]; name: string }) {
  const [active, setActive] = useState<number | null>(null);
  // Draw at the container's real pixel width so text stays 11px on phones and desktops alike.
  const boxRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(520);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(240, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const flat = points.length < 2;

  const values = points.map((p) => p.value);
  const lo = Math.floor(Math.min(...values)) - (flat ? 4 : 2);
  const hi = Math.ceil(Math.max(...values)) + (flat ? 4 : 2);
  const yMin = Math.max(0, lo);
  const yMax = hi;

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const y = (v: number) => PAD.top + ((yMax - v) / (yMax - yMin)) * plotH;
  const x = (i: number) =>
    flat ? PAD.left + plotW : PAD.left + (points.length === 1 ? 0 : (i / (points.length - 1)) * plotW);

  const path = flat
    ? `M${PAD.left},${y(values[0])} H${PAD.left + plotW}`
    : points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.value)}`).join(" ");

  const ticks = niceTicks(yMin, yMax);
  const shown = active ?? points.length - 1;
  const tip = points[shown];

  return (
    <figure>
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="eyebrow">Handicap index</span>
        <span className="text-xs text-muted">
          {flat ? "History not recorded yet" : "Lower is better"}
        </span>
      </figcaption>

      <div ref={boxRef} className="relative mt-3">
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className="block max-w-full overflow-visible"
          role="img"
          aria-label={`${name}’s handicap: ${points.map((p) => `${p.label} ${p.value}`).join(", ")}`}
          onMouseLeave={() => setActive(null)}
        >
          {/* recessive grid + y-axis labels */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} style={{ stroke: "var(--line)" }} />
              <text
                x={PAD.left - 10}
                y={y(t)}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-muted text-[11px]"
              >
                {t}
              </text>
            </g>
          ))}

          {/* x-axis labels */}
          {points.map((p, i) => {
            // Middle labels only when there's room; the tooltip and list below carry them otherwise.
            const middle = i > 0 && i < points.length - 1;
            if (middle && plotW / (points.length - 1) < 120) return null;
            return (
              <text
                key={p.label}
                x={x(i)}
                y={H - 10}
                textAnchor={flat ? "end" : i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"}
                className="fill-muted text-[11px]"
              >
                {p.label}
              </text>
            );
          })}

          {/* crosshair */}
          {active !== null ? (
            <line
              x1={x(active)}
              x2={x(active)}
              y1={PAD.top}
              y2={PAD.top + plotH}
              style={{ stroke: "var(--muted)" }}
              strokeDasharray="3 3"
            />
          ) : null}

          <path
            d={path}
            fill="none"
            style={LINE}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={flat ? "6 6" : undefined}
          />

          {points.map((p, i) => (
            <g key={p.label}>
              <circle
                cx={x(i)}
                cy={y(p.value)}
                r={i === shown ? 6 : 4.5}
                style={MARKER}
                strokeWidth={2}
              />
              {/* generous invisible hit target */}
              <circle
                cx={x(i)}
                cy={y(p.value)}
                r={18}
                fill="transparent"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                tabIndex={0}
                aria-label={`${p.label}: ${p.value}`}
              />
            </g>
          ))}
        </svg>

        {/* tooltip */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full border border-line bg-surface px-3 py-1.5 text-center shadow-md transition-all duration-200"
          style={{
            left: `${Math.min(Math.max((x(shown) / W) * 100, 12), 88)}%`,
            top: `${(y(tip.value) / H) * 100}%`,
            marginTop: -12,
          }}
        >
          <span className="block font-serif text-lg leading-none text-fg">{tip.value}</span>
          <span className="block text-[0.65rem] uppercase tracking-[0.14em] text-muted">
            {tip.label}
          </span>
        </div>
      </div>

      {/* table view */}
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
        {points.map((p) => (
          <div key={p.label} className="flex gap-1.5">
            <dt>{p.label}</dt>
            <dd className="font-semibold text-fg">{p.value}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
