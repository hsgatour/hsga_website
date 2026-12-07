import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/forms/Form";
import { HandicapChart } from "@/components/HandicapChart";
import { PageHero } from "@/components/PageHero";
import { requireUser } from "@/lib/auth";
import { members } from "@/lib/members";
import { entryLabel, HANDICAP_MAX, handicapEntries } from "@/lib/profiles";
import { deleteHandicapAction } from "./actions";
import { HandicapForm } from "./HandicapForm";

export const metadata: Metadata = { title: "My Handicap", robots: { index: false } };

export default async function HandicapPage({ searchParams }: { searchParams: Promise<{ member?: string }> }) {
  const user = await requireUser();
  const requested = (await searchParams).member;
  const slug = user.is_admin && requested ? requested : user.member_slug;
  const member = members.find((m) => m.slug === slug);
  if (!member) redirect("/account");

  const entries = await handicapEntries(member.slug);
  const points = [...member.handicap, ...entries.map((e) => ({ label: entryLabel(e.recorded_on), value: e.value }))];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHero eyebrow={slug === user.member_slug ? "My Handicap" : "Admin · Handicap"} title={member.name}>
        <p>Add your index whenever it changes. Each one becomes a point on your chart on the members page.</p>
      </PageHero>

      <div className="mx-auto max-w-2xl space-y-8 px-6 pb-24">
        <Card title="Add a handicap">
          <HandicapForm slug={member.slug} today={today} max={HANDICAP_MAX} />
        </Card>

        {points.length > 0 ? (
          <Card title="History">
            <HandicapChart points={points} name={member.name} />
            <ul className="mt-8 divide-y divide-line border-t border-line">
              {member.handicap.map((p) => (
                <li key={p.label} className="flex items-center justify-between py-3 text-sm">
                  <span className="text-fg-soft">{p.label}</span>
                  <span className="flex items-center gap-6">
                    <span className="font-serif text-xl text-fg">{p.value}</span>
                    <span className="eyebrow w-14 text-right text-muted!">{p.event ? "Official" : "Record"}</span>
                  </span>
                </li>
              ))}
              {entries.map((e) => (
                <li key={e.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="text-fg-soft">{entryLabel(e.recorded_on)}</span>
                  <span className="flex items-center gap-6">
                    <span className="font-serif text-xl text-fg">{e.value}</span>
                    <form action={deleteHandicapAction} className="w-14 text-right">
                      <input type="hidden" name="id" value={e.id} />
                      <button type="submit" className="eyebrow underline-offset-4 hover:underline">
                        Remove
                      </button>
                    </form>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">
              Official numbers come from each event’s program and can only be changed by the President.
            </p>
          </Card>
        ) : null}

        <Link href="/account" className="eyebrow underline-offset-4 hover:underline">
          ← My account
        </Link>
      </div>
    </>
  );
}
