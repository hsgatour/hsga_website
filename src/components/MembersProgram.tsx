"use client";

import Link from "next/link";
import { ProgramViewer } from "@/components/ProgramViewer";
import { useAccount } from "@/components/useAccount";
import type { ProgramKind } from "@/lib/events";

/**
 * An event's program, for logged-in members only. Visitors get a short note and a login link.
 * This only decides what the page shows: the program file itself is served by
 * /tour/events/<slug>/program, which checks the real session before sending anything.
 */
export function MembersProgram({ src, kind, title }: { src: string; kind: ProgramKind; title: string }) {
  const account = useAccount();

  if (account.status === "in") return <ProgramViewer src={src} kind={kind} title={title} />;

  return (
    <div>
      <p className="eyebrow">The Program</p>
      <div className="mt-4 border border-dashed border-gold/50 bg-surface/50 p-8 text-center">
        {account.status === "out" ? (
          <>
            <p className="eyebrow">Members Only</p>
            <p className="mt-2 text-muted">The program sent to the field is for members of the Association.</p>
            <Link
              href="/login"
              className="mt-5 inline-block rounded-full bg-gold-bright px-5 py-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-gold"
            >
              Member login
            </Link>
          </>
        ) : (
          // Before the browser has checked who is logged in: hold the space without flashing either state.
          <p className="text-muted" aria-busy="true">&nbsp;</p>
        )}
      </div>
    </div>
  );
}
