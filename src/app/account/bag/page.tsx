import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BagList } from "@/components/BagList";
import { Card } from "@/components/forms/Form";
import { PageHero } from "@/components/PageHero";
import { requireUser } from "@/lib/auth";
import { members } from "@/lib/members";
import { bagsFor, entryLabel } from "@/lib/profiles";
import { BagEditor } from "./BagEditor";

export const metadata: Metadata = { title: "My Bag", robots: { index: false } };

export default async function BagPage({ searchParams }: { searchParams: Promise<{ member?: string }> }) {
  const user = await requireUser();
  const requested = (await searchParams).member;
  const slug = user.is_admin && requested ? requested : user.member_slug;
  const member = members.find((m) => m.slug === slug);
  if (!member) redirect("/account");

  const bags = await bagsFor(member.slug);
  const [current, ...past] = bags;

  return (
    <>
      <PageHero eyebrow={slug === user.member_slug ? "My Bag" : "Admin · Bag"} title={member.name}>
        <p>
          Up to fourteen clubs, per the Rules of Golf. Every save is kept with its date, so you can look back at what
          you played.
        </p>
      </PageHero>

      <div className="mx-auto max-w-2xl space-y-8 px-6 pb-24">
        <Card title={current ? `In the bag · ${entryLabel(current.saved_on)}` : "In the bag"}>
          {/* key: start fresh from the newest snapshot after each save */}
          <BagEditor key={current?.id ?? "new"} slug={member.slug} initial={current?.clubs ?? []} />
        </Card>

        {past.length > 0 ? (
          <Card title="Past bags">
            <div className="space-y-3">
              {past.map((b) => (
                <details key={b.id} className="rounded-xl border border-line px-4 py-3">
                  <summary className="cursor-pointer font-serif text-xl text-fg">
                    {entryLabel(b.saved_on)} <span className="text-sm text-muted">· {b.clubs.length} clubs</span>
                  </summary>
                  <div className="mt-3">
                    <BagList clubs={b.clubs} />
                  </div>
                </details>
              ))}
            </div>
          </Card>
        ) : null}

        <Link href="/account" className="eyebrow underline-offset-4 hover:underline">
          ← My account
        </Link>
      </div>
    </>
  );
}
