export type FeatureStatus = "implemented" | "planned" | "future";

const styles: Record<FeatureStatus, { label: string; className: string }> = {
  implemented: {
    label: "Implemented",
    className: "border-accent/60 text-accent",
  },
  planned: {
    label: "Planned",
    className: "border-line-strong text-ink-soft",
  },
  future: {
    label: "Future consideration",
    className: "border-line text-muted",
  },
};

export default function StatusBadge({ status }: { status: FeatureStatus }) {
  const { label, className } = styles[status];
  return (
    <span
      className={`inline-block whitespace-nowrap border px-2 py-0.5 font-mono text-[0.6875rem] tracking-[0.08em] uppercase ${className}`}
    >
      {label}
    </span>
  );
}
