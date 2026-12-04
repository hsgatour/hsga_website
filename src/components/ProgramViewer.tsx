/**
 * The event program (PDF deck). Desktop browsers show it inline; phones get a
 * button instead, because mobile browsers render embedded PDFs poorly (often just
 * the first page).
 */
export function ProgramViewer({ src, title }: { src: string; title: string }) {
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
