// Small shared pieces for the member forms (login, account, admin).
import type { InputHTMLAttributes, ReactNode } from "react";

export type FormState = { error?: string; message?: string } | undefined;

export function Field({ label, hint, ...input }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <input
        {...input}
        className="mt-2 block w-full rounded-lg border border-line bg-surface px-4 py-3 text-base text-fg outline-none transition-colors focus:border-gold"
      />
      {hint ? <span className="mt-1.5 block text-sm text-muted">{hint}</span> : null}
    </label>
  );
}

export function SubmitButton({ children, pending }: { children: ReactNode; pending?: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-full bg-gold-bright px-7 py-3 text-[0.75rem] font-bold uppercase tracking-[0.22em] text-ink ring-1 ring-gold-deep/30 transition-all hover:bg-gold disabled:opacity-60"
    >
      {pending ? "One moment…" : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state?.error) {
    return (
      <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-fg">
        {state.error}
      </p>
    );
  }
  if (state?.message) {
    return (
      <p role="status" className="rounded-lg border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-fg">
        {state.message}
      </p>
    );
  }
  return null;
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-sm md:p-8">
      {title ? <h2 className="mb-6 font-serif text-3xl text-fg">{title}</h2> : null}
      {children}
    </section>
  );
}
