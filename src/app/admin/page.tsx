import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/forms/Form";
import { PageHero } from "@/components/PageHero";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { members } from "@/lib/members";
import { setAdminAction, unlockAction } from "./actions";
import { CreateUserForm, DeleteUserButton, ResetPasswordButton } from "./AdminForms";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

type Row = {
  id: number;
  username: string;
  member_slug: string | null;
  is_admin: boolean;
  must_change_password: boolean;
  last_login_at: string | null;
  locked_until: string | null;
};

const fmt = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Never";

// The site's members are in Iowa, so show lock times in Central time.
const fmtTime = (d: string) =>
  new Date(d).toLocaleString("en-US", {
    timeZone: "America/Chicago",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });

export default async function AdminPage() {
  const me = await requireAdmin();
  const users = (await db()`
    SELECT u.id, u.username, u.member_slug, u.is_admin, u.must_change_password, u.last_login_at, l.locked_until
    FROM users u
    LEFT JOIN login_lockouts l ON l.username = u.username AND l.locked_until > now()
    ORDER BY u.is_admin DESC, u.username
  `) as Row[];
  const nameOf = (slug: string | null) => members.find((m) => m.slug === slug)?.name;
  const linked = new Set(users.map((u) => u.member_slug));
  const unlinked = members.filter((m) => !linked.has(m.slug)).map((m) => ({ slug: m.slug, name: m.name }));

  return (
    <>
      <PageHero eyebrow="Admin" title="Logins">
        <p>
          Create a login for a member (they log in by picking their name), or reset a forgotten password. Either way you get a temporary password to send
          them; they choose their own the first time they log in.
        </p>
      </PageHero>

      <div className="mx-auto max-w-3xl space-y-10 px-6 pb-24">
        <Card title={`Accounts (${users.length})`}>
          <ul className="divide-y divide-line">
            {users.map((u) => (
              <li key={u.id} className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-serif text-2xl text-fg">
                    {nameOf(u.member_slug) ?? u.username}
                    {u.is_admin ? <span className="eyebrow ml-3 align-middle">Admin</span> : null}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Last login {fmt(u.last_login_at)}
                    {u.must_change_password ? " · Temporary password" : ""}
                  </p>
                  {u.locked_until ? (
                    <p className="mt-1 text-sm text-red-600">Locked after 5 wrong passwords, until {fmtTime(u.locked_until)}</p>
                  ) : null}
                </div>
                {u.id === me.id ? (
                  <span className="eyebrow">You</span>
                ) : (
                  <div className="flex flex-wrap items-start gap-x-6 gap-y-2 sm:justify-end">
                    <ResetPasswordButton id={u.id} />
                    {u.locked_until ? (
                      <form action={unlockAction}>
                        <input type="hidden" name="id" value={u.id} />
                        <button type="submit" className="eyebrow underline-offset-4 hover:underline">
                          Unlock
                        </button>
                      </form>
                    ) : null}
                    <form action={setAdminAction}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="admin" value={String(!u.is_admin)} />
                      <button type="submit" className="eyebrow underline-offset-4 hover:underline">
                        {u.is_admin ? "Remove admin" : "Make admin"}
                      </button>
                    </form>
                    <DeleteUserButton id={u.id} username={nameOf(u.member_slug) ?? u.username} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Profiles">
          <p className="-mt-2 mb-4 text-sm text-muted">
            Edit anyone’s profile, handicap or bag, including members without a login.
          </p>
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {members.map((m) => (
              <li key={m.slug} className="border-b border-line py-3">
                <span className="flex items-center justify-between gap-4">
                  <span className="text-fg">{m.name}</span>
                  <span className="flex gap-4">
                    <Link href={`/account/profile?member=${m.slug}`} className="eyebrow underline-offset-4 hover:underline">
                      Profile
                    </Link>
                    <Link href={`/account/handicap?member=${m.slug}`} className="eyebrow underline-offset-4 hover:underline">
                      Handicap
                    </Link>
                    <Link href={`/account/bag?member=${m.slug}`} className="eyebrow underline-offset-4 hover:underline">
                      Bag
                    </Link>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="New login">
          <CreateUserForm members={unlinked} />
        </Card>

        <Link href="/account" className="eyebrow underline-offset-4 hover:underline">
          ← My account
        </Link>
      </div>
    </>
  );
}
