"use client";

import Link from "next/link";
import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { FormMessage, SubmitButton } from "@/components/forms/Form";
import {
  DEFAULT_RADIUS,
  directionsUrl,
  HOME,
  NOTE_MAX,
  RADII,
  type Course,
  type Place,
} from "@/lib/courses";
import { overpassCourses } from "@/lib/overpass";
import { nominateAction } from "./actions";
import { CourseMap } from "./CourseMap";

type Point = { lat: number; lon: number };
type Status = { kind: "idle" | "loading" } | { kind: "error"; message: string };

const control =
  "rounded-full border border-line bg-surface px-5 py-3 text-base text-fg outline-none transition-colors focus:border-gold";
const pill =
  "inline-flex items-center justify-center rounded-full border border-line px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-fg-soft transition-colors hover:border-gold hover:text-fg disabled:opacity-50";

/**
 * Courses near a point. Asks the map servers straight from this browser first, since they limit
 * how often the website's shared server address may ask; the website's own route is the fallback.
 */
async function fetchCourses(at: Point, miles: number): Promise<Course[]> {
  try {
    return await overpassCourses(at.lat, at.lon, miles, { timeout: 15_000 });
  } catch {
    const res = await fetch(`/api/courses?lat=${at.lat.toFixed(4)}&lon=${at.lon.toFixed(4)}&radius=${miles}`);
    const json = (await res.json()) as { courses?: Course[]; error?: string };
    if (!res.ok || !json.courses) throw new Error(json.error ?? "The course map didn’t answer.");
    return json.courses;
  }
}

export function CourseFinder({
  nominatedKeys,
  canNominate,
  loggedIn,
  pollOpen,
}: {
  nominatedKeys: string[];
  /** Logged in, a vote is open and the member hasn't used all their nominations. */
  canNominate: boolean;
  loggedIn: boolean;
  pollOpen: boolean;
}) {
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<Place>(HOME);
  const [otherPlaces, setOtherPlaces] = useState<Place[]>([]);
  const [radius, setRadius] = useState<number>(DEFAULT_RADIUS);
  const [courses, setCourses] = useState<Course[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [selected, setSelected] = useState<string | null>(null);
  const [movedTo, setMovedTo] = useState<Point | null>(null);
  const [nominating, setNominating] = useState<string | null>(null);
  const request = useRef(0);
  const list = useRef<HTMLOListElement>(null);

  const loadCourses = useCallback(async (at: Point, miles: number) => {
    const id = ++request.current;
    setStatus({ kind: "loading" });
    setMovedTo(null);
    try {
      const found = await fetchCourses(at, miles);
      if (id !== request.current) return; // a newer search started
      setCourses(found);
      setSelected(null);
      setStatus({ kind: "idle" });
    } catch (err) {
      if (id !== request.current) return;
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "The course map didn’t answer." });
    }
  }, []);

  // Open on courses around Iowa City.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCourses(HOME, DEFAULT_RADIUS);
  }, [loadCourses]);

  function goTo(p: Place, miles = radius) {
    setPlace(p);
    loadCourses(p, miles);
  }

  async function search(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 2) return;
    setStatus({ kind: "loading" });
    try {
      const res = await fetch(`/api/places?q=${encodeURIComponent(q)}`);
      const json = (await res.json()) as { places?: Place[]; error?: string };
      if (!res.ok || !json.places) throw new Error(json.error ?? "Search didn’t answer.");
      if (json.places.length === 0) {
        setStatus({ kind: "error", message: `Nothing found for “${q}”. Try a town, a ZIP code or a course name.` });
        return;
      }
      setOtherPlaces(json.places.slice(1));
      goTo(json.places[0]);
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Search didn’t answer." });
    }
  }

  function findMe() {
    if (!navigator.geolocation) {
      setStatus({ kind: "error", message: "This browser can’t share its location." });
      return;
    }
    setStatus({ kind: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOtherPlaces([]);
        goTo({ name: "Your location", label: "Your location", lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => setStatus({ kind: "error", message: "Couldn’t get your location. Search for a town instead." }),
      { maximumAge: 600_000, timeout: 15_000 },
    );
  }

  function select(key: string) {
    setSelected(key);
    list.current?.querySelector(`[data-key="${CSS.escape(key)}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  const loading = status.kind === "loading";

  return (
    <div className="space-y-6">
      <form onSubmit={search} className="flex flex-col gap-3 sm:flex-row" role="search">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Town, ZIP code or course</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a town, ZIP code or course"
            maxLength={120}
            className={`${control} w-full`}
          />
        </label>
        <div className="flex gap-3">
          <label className="flex-1 sm:flex-none">
            <span className="sr-only">Radius</span>
            <select
              value={radius}
              onChange={(e) => {
                const miles = Number(e.target.value);
                setRadius(miles);
                loadCourses(place, miles);
              }}
              className={`${control} w-full pr-10`}
            >
              {RADII.map((r) => (
                <option key={r} value={r}>
                  Within {r} miles
                </option>
              ))}
            </select>
          </label>
          <SubmitButton pending={loading}>Search</SubmitButton>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        <span>
          Showing courses within <strong className="text-fg">{radius} miles</strong> of{" "}
          <strong className="text-fg">{place.name}</strong>
        </span>
        <button type="button" onClick={findMe} className={pill} disabled={loading}>
          Near me
        </button>
        {otherPlaces.length > 0 ? (
          <span className="flex flex-wrap items-center gap-2">
            <span>Did you mean</span>
            {otherPlaces.map((p) => (
              <button
                key={`${p.lat},${p.lon}`}
                type="button"
                title={p.label}
                onClick={() => {
                  setOtherPlaces((ps) => [place, ...ps.filter((x) => x !== p)]);
                  goTo(p);
                }}
                className="max-w-[16rem] truncate underline decoration-gold underline-offset-4 hover:text-fg"
              >
                {p.label}
              </button>
            ))}
          </span>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="relative">
          <CourseMap
            center={place}
            radiusMiles={radius}
            courses={courses}
            nominatedKeys={nominatedKeys}
            selectedKey={selected}
            onSelect={select}
            onMoved={setMovedTo}
          />
          {movedTo ? (
            <button
              type="button"
              onClick={() => goTo({ name: "this area", label: "this area", ...movedTo })}
              className="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-gold-bright shadow-lg ring-1 ring-gold/60 hover:ring-gold-bright"
            >
              Search this area
            </button>
          ) : null}
          <p className="mt-2 text-xs text-muted">
            Gold dots are courses; a black dot with a gold ring is already on the ballot. Course details come from
            OpenStreetMap, so a few may be missing or out of date.
          </p>
        </div>

        <div className="min-w-0">
          <p className="eyebrow mb-3" aria-live="polite">
            {loading
              ? "Searching…"
              : status.kind === "error"
                ? "Search"
                : `${courses.length} ${courses.length === 1 ? "course" : "courses"}`}
          </p>
          {status.kind === "error" ? <FormMessage state={{ error: status.message }} /> : null}
          {!loading && status.kind !== "error" && courses.length === 0 ? (
            <p className="text-muted">No courses on the map here. Try a bigger radius.</p>
          ) : null}
          <ol ref={list} className="max-h-[34rem] space-y-3 overflow-y-auto pr-1">
            {courses.map((c) => (
              <CourseCard
                key={c.key}
                course={c}
                selected={selected === c.key}
                nominated={nominatedKeys.includes(c.key)}
                nominating={nominating === c.key}
                canNominate={canNominate}
                loggedIn={loggedIn}
                pollOpen={pollOpen}
                onSelect={() => setSelected(c.key)}
                onNominate={() => setNominating((k) => (k === c.key ? null : c.key))}
              />
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function CourseCard({
  course: c,
  selected,
  nominated,
  nominating,
  canNominate,
  loggedIn,
  pollOpen,
  onSelect,
  onNominate,
}: {
  course: Course;
  selected: boolean;
  nominated: boolean;
  nominating: boolean;
  canNominate: boolean;
  loggedIn: boolean;
  pollOpen: boolean;
  onSelect: () => void;
  onNominate: () => void;
}) {
  const facts = [
    c.miles !== undefined ? `${c.miles} mi` : null,
    c.holes ? `${c.holes} holes` : null,
    c.par ? `Par ${c.par}` : null,
    c.access ?? null,
  ].filter(Boolean);

  return (
    <li
      data-key={c.key}
      className={`rounded-xl border bg-surface p-4 transition-colors ${selected ? "border-gold" : "border-line"}`}
    >
      <button type="button" onClick={onSelect} className="block w-full text-left">
        <span className="block font-serif text-2xl leading-tight text-fg">{c.name}</span>
        {c.address || c.locality ? <span className="mt-1 block text-sm text-muted">{c.address ?? c.locality}</span> : null}
        {facts.length ? (
          <span className="mt-2 block text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
            {facts.join(" · ")}
          </span>
        ) : null}
      </button>

      {selected && (c.operator || c.openingHours || c.phone) ? (
        <dl className="mt-3 space-y-1 text-sm text-fg-soft">
          {c.operator ? <Fact label="Run by" value={c.operator} /> : null}
          {c.openingHours ? <Fact label="Hours" value={c.openingHours} /> : null}
          {c.phone ? <Fact label="Phone" value={<a href={`tel:${c.phone}`}>{c.phone}</a>} /> : null}
        </dl>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        {c.website ? (
          <a href={c.website} target="_blank" rel="noopener noreferrer" className="text-gold-deep hover:text-fg">
            Website ↗
          </a>
        ) : null}
        <a href={directionsUrl(c)} target="_blank" rel="noopener noreferrer" className="text-gold-deep hover:text-fg">
          Directions ↗
        </a>
        <span className="ml-auto">
          {nominated ? (
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-fg">On the ballot ✓</span>
          ) : canNominate ? (
            <button type="button" onClick={onNominate} className={pill}>
              {nominating ? "Cancel" : "Nominate"}
            </button>
          ) : !loggedIn && pollOpen ? (
            <Link href="/login" className="text-muted underline-offset-4 hover:underline">
              Log in to nominate
            </Link>
          ) : null}
        </span>
      </div>

      {nominating && !nominated ? <NominateForm course={c} /> : null}
    </li>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="w-16 shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </div>
  );
}

function NominateForm({ course }: { course: Course }) {
  const [state, action, pending] = useActionState(nominateAction, undefined);
  return (
    <form action={action} className="mt-4 space-y-3 border-t border-line pt-4">
      <input type="hidden" name="course" value={JSON.stringify(course)} />
      <label className="block">
        <span className="eyebrow">Why this course? (optional)</span>
        <textarea
          name="note"
          rows={2}
          maxLength={NOTE_MAX}
          placeholder="Great greens, cheap beer, 40 minutes from everyone…"
          className="mt-2 block w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-base text-fg outline-none transition-colors focus:border-gold"
        />
      </label>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Put it on the ballot</SubmitButton>
    </form>
  );
}
