import type { CSSProperties } from "react";
export default function Leaves() {
  return (
    <span className="leaves" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} style={{ "--leaf": i } as CSSProperties} />
      ))}
    </span>
  );
}
