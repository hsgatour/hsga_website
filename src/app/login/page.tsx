import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card } from "@/components/forms/Form";
import { PageHero } from "@/components/PageHero";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { members } from "@/lib/members";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Member Login", robots: { index: false } };

export default async function LoginPage() {
  if (await currentUser()) redirect("/account");

  // Everyone who has a login, by member name. The username stays internal.
  const hasDb = !!(process.env.DATABASE_URL || process.env.STORAGE_URL);
  const rows = hasDb ? ((await db()`SELECT username, member_slug FROM users`) as { username: string; member_slug: string | null }[]) : [];
  const people = rows
    .map((r) => ({ username: r.username, name: members.find((m) => m.slug === r.member_slug)?.name ?? r.username }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <PageHero eyebrow="Members Only" title="Member Login">
        <p>For members of the Association. Forgot your password? Ask the President to reset it.</p>
      </PageHero>
      <div className="mx-auto max-w-md px-6 pb-24">
        <Card>
          <LoginForm people={people} />
        </Card>
      </div>
    </>
  );
}
