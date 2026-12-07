import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/forms/Form";
import { PageHero } from "@/components/PageHero";
import { requireUser } from "@/lib/auth";
import { LIMITS, memberWithProfile } from "@/lib/profiles";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "Edit Profile", robots: { index: false } };

export default async function EditProfilePage({ searchParams }: { searchParams: Promise<{ member?: string }> }) {
  const user = await requireUser();
  const requested = (await searchParams).member;
  // Admins can edit anyone (e.g. honorary members without a login); everyone else edits themselves.
  const slug = user.is_admin && requested ? requested : user.member_slug;
  if (!slug) redirect("/account");
  const member = await memberWithProfile(slug);
  if (!member) redirect("/account");

  return (
    <>
      <PageHero eyebrow={slug === user.member_slug ? "My Profile" : "Admin · Edit Profile"} title={member.name}>
        <p>
          This is what shows on the members page. Your name, roster photo and Hawkeye career are kept as they are;
          ask the President if something there needs fixing.
        </p>
      </PageHero>
      <div className="mx-auto max-w-2xl space-y-8 px-6 pb-24">
        <Card>
          <ProfileForm
            slug={member.slug}
            profile={{
              nickname: member.nickname,
              hometown: member.hometown,
              bio: member.bio,
              signatures: member.signatures,
            }}
            limits={LIMITS}
          />
        </Card>
        <div className="flex flex-wrap justify-between gap-4">
          <Link href="/account" className="eyebrow underline-offset-4 hover:underline">
            ← My account
          </Link>
          <Link href="/members" className="eyebrow underline-offset-4 hover:underline">
            See the members page →
          </Link>
        </div>
      </div>
    </>
  );
}
