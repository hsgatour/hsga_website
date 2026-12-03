/** Small black jacket in a gold-ringed roundel — marks a past Black Jack-et champion. */
export function BlackJacketEmblem({
  wins = 1,
  size = 40,
  title,
}: {
  wins?: number;
  size?: number;
  title?: string;
}) {
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center rounded-full bg-ink shadow-md ring-2 ring-gold"
      style={{ width: size, height: size }}
      title={title}
      role="img"
      aria-label={title ?? "Black Jack-et champion"}
    >
      <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6} aria-hidden>
        {/* jacket body */}
        <path
          d="M8.5 3.5 4.6 5.4 2.6 12.4l2.3.9 1-3v10.2h12.2V10.3l1 3 2.3-.9-2-7-3.9-1.9-1.5.9L12 10.5 10 4.4z"
          fill="#0d0d0c"
          stroke="#c8a03c"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* lapels */}
        <path d="m10 4.4 2 6.1 2-6.1" fill="none" stroke="#f0bd1d" strokeWidth="1" />
        {/* buttons */}
        <circle cx="12" cy="13.6" r="0.75" fill="#f0bd1d" />
        <circle cx="12" cy="16.4" r="0.75" fill="#f0bd1d" />
      </svg>
      {wins > 1 ? (
        <span className="absolute -bottom-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-bright px-1 text-[0.6rem] font-bold text-ink">
          {wins}
        </span>
      ) : null}
    </span>
  );
}
