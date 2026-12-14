import type { ProgramKind } from "@/lib/events";

/**
 * The event program. A PDF deck shows inline on desktop; phones get a button instead,
 * because mobile browsers render embedded PDFs poorly (often just the first page).
 * A web-page program (program.html) scrolls inline on every screen size.
 * Members only: render it through MembersProgram.
 */
export function ProgramViewer({ src, kind, title }: { src: string; kind: ProgramKind; title: string }) {
  if (kind === "html") {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="eyebrow">The Program</p>
          <a
            href={src}
            target="_blank"
            rel="noopener"
            className="rounded-full bg-gold-bright px-5 py-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-gold"
          >
            Open full screen ↗
          </a>
        </div>
        <div className="mt-4 border border-line bg-ink shadow-[0_30px_60px_-40px_rgba(13,13,12,0.5)]">
          <iframe
            src={src}
            title={`${title} — program`}
            // No scripts run in it (none allowed); same-origin keeps it rendering in-process.
            sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            className="h-[75vh] w-full md:h-[85vh]"
          />
        </div>
        <p className="mt-3 text-sm text-muted">The original program site, built for the field. Scroll inside it.</p>
      </div>
    );
  }
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="eyebrow">The Program</p>
        <a
          href={src}
          target="_blank"
          rel="noopener"
          className="rounded-full bg-gold-bright px-5 py-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-gold"
        >
          Open PDF ↗
        </a>
      </div>
      <div className="mt-4 hidden border border-line bg-ink shadow-[0_30px_60px_-40px_rgba(13,13,12,0.5)] md:block">
        <iframe src={`${src}#view=FitH`} title={`${title} — program`} className="h-[85vh] w-full" />
      </div>
      <p className="mt-3 text-sm text-muted md:hidden">
        The original program sent to the field. Opens in your phone’s PDF viewer.
      </p>
    </div>
  );
}
