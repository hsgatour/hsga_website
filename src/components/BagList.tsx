import { clubDetails, clubLabel, sortClubs, type Club } from "@/lib/clubs";

/** Read-only list of a bag's clubs. */
export function BagList({ clubs }: { clubs: Club[] }) {
  return (
    <ul className="divide-y divide-line">
      {sortClubs(clubs).map((c, i) => (
        <li key={i} className="flex items-baseline justify-between gap-4 py-2 text-sm">
          <span className="shrink-0 font-semibold text-fg">{clubLabel(c.type)}</span>
          <span className="text-right text-fg-soft">{clubDetails(c) || "—"}</span>
        </li>
      ))}
    </ul>
  );
}
