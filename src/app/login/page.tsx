import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card } from "@/components/forms/Form";
import { PageHero } from "@/components/PageHero";
import { currentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Member Login", robots: { index: false } };

export default async function LoginPage() {
  if (await currentUser()) redirect("/account");
  return (
    <>
      <PageHero eyebrow="Members Only" title="Member Login">
        <p>For members of the Association. Forgot your password? Ask the President to reset it.</p>
      </PageHero>
      <div className="mx-auto max-w-md px-6 pb-24">
        <Card>
          <LoginForm />
        </Card>
      </div>
    </>
  );
}
