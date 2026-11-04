/**
 * Small horizontal echo of the journey motif — a thin hand-drawn line
 * with an end node, used as an editorial divider on subpages.
 * Purely decorative, always aria-hidden.
 *
 * (The continuous homepage motif lives in JourneySegment.)
 */
export default function JourneyLine({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M0 12 C 48 12, 64 4, 96 6 C 136 8.5, 152 20, 196 16 C 212 14.5, 222 13, 232 12"
        stroke="currentColor"
        strokeWidth="1.25"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="234" cy="12" r="2.5" fill="currentColor" />
    </svg>
  );
}
