/**
 * Placeholder portrait for Mr. Slice Mulligan until the commissioned
 * (AI-generated) photograph is added. To swap in the real one: drop the image at
 * src/assets/commissioner.jpg and replace this component's body with a
 * next/image of that file.
 */
export function CommissionerPortrait({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative flex aspect-[4/5] items-end justify-center overflow-hidden bg-gradient-to-b from-[#2a2722] to-ink ${className}`}
      role="img"
      aria-label="Portrait of Commissioner Slice Mulligan (coming soon)"
    >
      <svg viewBox="0 0 200 250" className="h-[88%] w-auto" aria-hidden>
        {/* head */}
        <ellipse cx="100" cy="88" rx="34" ry="40" fill="#3b372f" />
        {/* hair, distinguished grey */}
        <path d="M66 82c0-30 18-44 34-44s34 14 34 44c-6-14-18-22-34-22s-28 8-34 22z" fill="#8c8678" />
        {/* suit */}
        <path d="M30 250c0-58 28-92 70-100 42 8 70 42 70 100z" fill="#16140f" />
        {/* shirt + tie */}
        <path d="M84 146l16 30 16-30-16-6z" fill="#f4efe2" />
        <path d="M96 152h8l3 10-7 46-7-46z" fill="#c8a03c" />
        {/* lapels */}
        <path d="M84 146l16 30-24 50-14-60z M116 146l-16 30 24 50 14-60z" fill="#0d0d0c" />
        {/* pocket square */}
        <path d="M128 196l14-4 2 8-14 3z" fill="#f0bd1d" />
      </svg>
      <span className="absolute inset-x-0 top-4 text-center text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-gold/80">
        Official portrait forthcoming
      </span>
    </div>
  );
}
