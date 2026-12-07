import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/forms/Form";
import { PageHero } from "@/components/PageHero";
import { PASSWORD_MIN, requireUser } from "@/lib/auth";
import { members } from "@/lib/members";
import { logoutAction } from "./actions";
import { ChangePasswordForm } from "./ChangePasswordForm";

export const metadata: Metadata = { title: "My Account", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser();
  const member = members.find((m) => m.slug === user.member_slug);

  return (
    <>
      <PageHero eyebrow="Members Only" title={member ? `Welcome, ${member.name.split(" ")[0]}` : "My Account"}>
        <p>
          Logged in as <strong className="text-fg">{user.username}</strong>
          {user.is_admin ? " · Admin" : ""}. Profile, handicap and bag editing are on the way.
        </p>
      </PageHero>

      <div className="mx-auto max-w-md space-y-8 px-6 pb-24">
        {user.must_change_password ? (
          <p role="status" className="rounded-lg border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-fg">
            You’re using a temporary password. Pick your own below; the current password is the temporary one.
          </p>
        ) : null}

        <Card title="Change password">
          <ChangePasswordForm minLength={PASSWORD_MIN} />
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-4">
          {user.is_admin ? (
            <Link href="/admin" className="eyebrow underline-offset-4 hover:underline">
              Admin: manage logins →
            </Link>
          ) : (
            <span />
          )}
          <form action={logoutAction}>
            <button type="submit" className="eyebrow underline-offset-4 hover:underline">
              Log out
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
