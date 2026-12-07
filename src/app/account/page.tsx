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
          Logged in as <strong className="text-fg">{member?.name ?? user.username}</strong>
          {user.is_admin ? (
            <span className="ml-3 bg-gold-bright px-2.5 py-1 align-middle text-[0.6rem] font-bold uppercase tracking-[0.18em] text-ink">
              Admin
            </span>
          ) : null}
        </p>
      </PageHero>

      <div className="mx-auto max-w-md space-y-8 px-6 pb-24">
        {user.must_change_password ? (
          <p role="status" className="rounded-lg border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-fg">
            You’re using a temporary password. Pick your own below; the current password is the temporary one.
          </p>
        ) : null}

        {member ? (
          <Link
            href="/account/profile"
            className="flex items-center justify-between rounded-2xl border border-gold/50 bg-surface p-6 transition-colors hover:border-gold md:p-8"
          >
            <span>
              <span className="block font-serif text-3xl text-fg">My profile</span>
              <span className="mt-1 block text-sm text-muted">Nickname, hometown, bio and signatures.</span>
            </span>
            <span aria-hidden className="text-2xl text-gold-deep">→</span>
          </Link>
        ) : null}

        {member ? (
          <Link
            href="/account/handicap"
            className="flex items-center justify-between rounded-2xl border border-gold/50 bg-surface p-6 transition-colors hover:border-gold md:p-8"
          >
            <span>
              <span className="block font-serif text-3xl text-fg">My handicap</span>
              <span className="mt-1 block text-sm text-muted">Add your latest index; it updates your chart.</span>
            </span>
            <span aria-hidden className="text-2xl text-gold-deep">→</span>
          </Link>
        ) : null}

        {member ? (
          <Link
            href="/account/bag"
            className="flex items-center justify-between rounded-2xl border border-gold/50 bg-surface p-6 transition-colors hover:border-gold md:p-8"
          >
            <span>
              <span className="block font-serif text-3xl text-fg">My bag</span>
              <span className="mt-1 block text-sm text-muted">Your fourteen clubs, saved with the date.</span>
            </span>
            <span aria-hidden className="text-2xl text-gold-deep">→</span>
          </Link>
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
