interface Props {
  className?: string;
}

/**
 * Baseera's mark: an eye/lens emitting sound-wave arcs, for "insight carried by sound" -
 * photos narrated and heard, not just seen. Purely decorative (the brand name next to it
 * carries the accessible name), so it is hidden from screen readers.
 */
export function Logo({ className }: Props) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="44" height="44" rx="13" fill="var(--primary)" />
      <circle cx="19" cy="24" r="9" fill="var(--surface)" />
      <circle cx="19" cy="24" r="3.5" fill="var(--primary)" />
      <path d="M31 16c3.5 4.5 3.5 11.5 0 16" stroke="var(--surface)" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path
        d="M36.5 11c6 7 6 19 0 26"
        stroke="var(--surface)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
    </svg>
  );
}
