/**
 * One section-height slice of the continuous homepage journey line.
 *
 * Each homepage section renders a segment absolutely positioned in the
 * outer right rail. The SVG uses a percentage coordinate space with
 * `preserveAspectRatio="none"`, so every segment stretches with its
 * section's real height — no fixed pixel heights to break when TODO
 * content grows. Segments connect because entry/exit x-positions are
 * shared constants and every boundary tangent is vertical.
 *
 * Desktop-only (xl+): below that the rail would collide with content,
 * so the motif is reduced to the chapter node dots that already exist.
 */
type JourneyNode = {
  /** Percent across the rail box. */
  x: number;
  /** Percent down the section. Keep near 0/100 so nodes stay at transitions. */
  y: number;
};

type JourneySegmentProps = {
  /** Path in a 0–100 × 0–100 coordinate space. */
  d: string;
  nodes?: JourneyNode[];
  /** Rail geometry — must match across sections for segments to align. */
  className?: string;
};

export default function JourneySegment({
  d,
  nodes = [],
  className = "right-8 w-24",
}: JourneySegmentProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 hidden text-accent/35 xl:block ${className}`}
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d={d}
          stroke="currentColor"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {nodes.map((node, i) => (
        <span
          key={i}
          className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/50"
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
        />
      ))}
    </div>
  );
}
