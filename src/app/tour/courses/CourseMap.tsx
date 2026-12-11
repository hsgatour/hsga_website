"use client";

// Leaflet map with OpenStreetMap tiles: free and keyless. Leaflet touches `window` when it loads,
// so it is imported inside an effect rather than at the top of the file.
import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import { useEffect, useRef } from "react";
import type { Course } from "@/lib/courses";

type Point = { lat: number; lon: number };

const GOLD = "#c8a03c";
const INK = "#0d0d0c";
const MILE = 1609.344;

export function CourseMap({
  center,
  radiusMiles,
  courses,
  nominatedKeys,
  selectedKey,
  onSelect,
  onMoved,
}: {
  center: Point;
  radiusMiles: number;
  courses: Course[];
  nominatedKeys: string[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  /** Called after the user pans or zooms, with the new middle of the map. */
  onMoved: (center: Point) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const L = useRef<typeof Leaflet | null>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const circle = useRef<Leaflet.Circle | null>(null);
  const layer = useRef<Leaflet.LayerGroup | null>(null);
  const markers = useRef(new Map<string, Leaflet.CircleMarker>());
  // Moves we make ourselves (fitting the circle) shouldn't offer "Search this area".
  const ignoreMovesUntil = useRef(0);
  const quiet = () => (ignoreMovesUntil.current = Date.now() + 1000);
  // Latest props, for code that runs after Leaflet finishes loading or from map events.
  const latest = useRef({ center, radiusMiles, courses, nominatedKeys, selectedKey, onSelect, onMoved });
  useEffect(() => {
    latest.current = { center, radiusMiles, courses, nominatedKeys, selectedKey, onSelect, onMoved };
  });

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((lib) => {
      if (cancelled || !box.current || map.current) return;
      L.current = lib;
      // Give the map a view straight away: Leaflet only draws layers once it has one.
      const start = latest.current.center;
      const m = lib.map(box.current, { zoomControl: true, scrollWheelZoom: false }).setView([start.lat, start.lon], 10);
      lib
        .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        })
        .addTo(m);
      // Wheel zoom only after the map is clicked, so the page still scrolls past it.
      m.on("click", () => m.scrollWheelZoom.enable());
      m.on("mouseout", () => m.scrollWheelZoom.disable());
      m.on("moveend", () => {
        if (Date.now() < ignoreMovesUntil.current) return;
        const c = m.getCenter();
        latest.current.onMoved({ lat: c.lat, lon: c.lng });
      });
      layer.current = lib.layerGroup().addTo(m);
      map.current = m;
      // Draw whatever the first render asked for.
      frame();
      draw();
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function frame() {
    const lib = L.current;
    const m = map.current;
    if (!lib || !m) return;
    const { center, radiusMiles } = latest.current;
    quiet();
    // Bounds from the centre point, not circle.getBounds(), which only works once the circle is drawn.
    const bounds = lib.latLng(center.lat, center.lon).toBounds(radiusMiles * MILE * 2);
    m.fitBounds(bounds, { padding: [12, 12], animate: false });
    circle.current?.remove();
    circle.current = lib
      .circle([center.lat, center.lon], {
        radius: radiusMiles * MILE,
        color: GOLD,
        weight: 1.5,
        fillColor: GOLD,
        fillOpacity: 0.06,
        interactive: false,
      })
      .addTo(m);
  }

  function draw() {
    const lib = L.current;
    const group = layer.current;
    if (!lib || !group) return;
    const { courses, nominatedKeys } = latest.current;
    group.clearLayers();
    markers.current.clear();
    for (const c of courses) {
      const nominated = nominatedKeys.includes(c.key);
      const marker = lib
        .circleMarker([c.lat, c.lon], {
          radius: 7,
          color: nominated ? GOLD : INK,
          weight: nominated ? 3 : 1.5,
          fillColor: nominated ? INK : GOLD,
          fillOpacity: 0.95,
        })
        .bindTooltip(c.name, { direction: "top", offset: [0, -6] })
        .on("click", () => latest.current.onSelect(c.key))
        .addTo(group);
      markers.current.set(c.key, marker);
    }
    highlight();
  }

  function highlight() {
    const { selectedKey } = latest.current;
    for (const [key, marker] of markers.current) {
      const on = key === selectedKey;
      marker.setRadius(on ? 11 : 7);
      if (on) {
        marker.bringToFront();
        marker.openTooltip();
      } else {
        marker.closeTooltip();
      }
    }
  }

  useEffect(frame, [center.lat, center.lon, radiusMiles]);
  useEffect(draw, [courses, nominatedKeys]);
  useEffect(() => {
    highlight();
    const marker = selectedKey ? markers.current.get(selectedKey) : undefined;
    const m = map.current;
    if (marker && m && !m.getBounds().contains(marker.getLatLng())) {
      quiet();
      m.panTo(marker.getLatLng());
    }
  }, [selectedKey]);

  return (
    // isolate: keeps Leaflet's own z-indexes below the sticky site header
    <div
      ref={box}
      role="application"
      aria-label="Map of golf courses"
      className="isolate h-[22rem] w-full overflow-hidden rounded-2xl border border-line bg-surface-2 md:h-[34rem]"
    />
  );
}
