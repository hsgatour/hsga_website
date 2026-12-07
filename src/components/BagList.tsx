import { clubLabel, degrees, sortClubs, type Club } from "@/lib/clubs";

type Column = { key: string; label: string; value: (c: Club) => string; wide?: boolean };

const COLUMNS: Column[] = [
  { key: "club", label: "Club", value: (c) => clubLabel(c.type) },
  { key: "model", label: "Make & model", value: (c) => [c.make, c.model].filter(Boolean).join(" "), wide: true },
  { key: "loft", label: "Loft", value: (c) => degrees(c.loft) },
  { key: "shaft", label: "Shaft", value: (c) => c.shaft ?? "", wide: true },
  { key: "lie", label: "Lie", value: (c) => degrees(c.lie) },
  { key: "grind", label: "Grind", value: (c) => c.grind ?? "" },
];

/** Read-only table of a bag. Optional columns (shaft, lie, grind, …) only appear if someone filled them in. */
export function BagList({ clubs }: { clubs: Club[] }) {
  const sorted = sortClubs(clubs);
  const columns = COLUMNS.filter((col) => col.key === "club" || sorted.some((c) => col.value(c)));

  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            {columns.map((col) => (
              <th key={col.key} scope="col" className="eyebrow whitespace-nowrap py-2 pr-4 text-[0.6rem]! last:pr-0">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {sorted.map((c, i) => (
            <tr key={i}>
              {columns.map((col, j) => (
                <td
                  key={col.key}
                  className={`py-2 pr-4 align-top last:pr-0 ${
                    j === 0 ? "whitespace-nowrap font-semibold text-fg" : col.wide ? "min-w-32 text-fg-soft" : "whitespace-nowrap text-fg-soft"
                  }`}
                >
                  {col.value(c) || "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
