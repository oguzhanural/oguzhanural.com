import { useId } from "react";
import {
  FIELD_WIDTH,
  interlacedWeftPath,
  motifRuns,
  outgoingPath,
  OUTGOING_ROW,
  warpPath,
  WARP_COUNT,
  weftPath,
  WEFT_COUNT,
} from "./hero-weave";

/** Server-rendered geometry; the final artifact is the unenhanced default. */
export default function HeroWeave() {
  const id = useId();
  const rows = Array.from({ length: WEFT_COUNT }, (_, row) => row)
    .filter((row) => row !== OUTGOING_ROW);
  const clipId = (row: number) => `${id}-row-${row}`;

  return (
    <svg
      className="hero-weave-art"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path data-weave-measure d={weftPath(OUTGOING_ROW)} />
        {/* Reveal in SVG coordinates; keep the non-scaling visible stroke solid. */}
        <mask id={`${id}-outgoing-reveal`} maskUnits="userSpaceOnUse" x="-1" y="-1" width="102" height="102">
          <path
            data-weave-outgoing-reveal
            d={outgoingPath}
            pathLength="1"
            stroke="white"
            strokeWidth="2"
          />
        </mask>
        {rows.map((row) => (
          <clipPath key={row} id={clipId(row)} clipPathUnits="userSpaceOnUse">
            <rect data-weave-clip={row} x="0" y="0" width={FIELD_WIDTH} height="100" />
          </clipPath>
        ))}
        <mask id={`${id}-crossings`} maskUnits="userSpaceOnUse" x="-1" y="0" width="102" height="100">
          <rect x="-1" width="102" height="100" fill="white" />
          {rows.map((row) => (
            <path
              key={row}
              className="hero-weave-underpass"
              d={interlacedWeftPath(row)}
              clipPath={`url(#${clipId(row)})`}
              stroke="black"
              strokeWidth="4.5"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </mask>
        <linearGradient id={`${id}-clear`} gradientUnits="userSpaceOnUse" x1="0" x2="100">
          <stop className="hero-weave-clear" offset="0" stopColor="white" />
          <stop className="hero-weave-clear" offset="0.64" stopColor="white" />
          <stop offset="0.84" stopColor="white" />
        </linearGradient>
        <mask id={`${id}-identity-space`} maskUnits="userSpaceOnUse" x="-1" y="-1" width="102" height="102">
          <rect x="-1" y="-1" width="102" height="102" fill={`url(#${id}-clear)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}-identity-space)`}>
        <g className="hero-weave-field">
          <g className="hero-weave-warp" mask={`url(#${id}-crossings)`}>
            {Array.from({ length: WARP_COUNT }, (_, index) => (
              <path key={index} d={warpPath(index)} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <g className="hero-weave-weft">
            {rows.map((row) => (
              <path
                key={row}
                d={interlacedWeftPath(row)}
                clipPath={`url(#${clipId(row)})`}
                stroke="currentColor"
                strokeWidth="1.9"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path className="hero-weave-mobile-thread" d={weftPath(OUTGOING_ROW)} stroke="currentColor" strokeWidth="1.9" vectorEffect="non-scaling-stroke" />
          </g>
          <g className="hero-weave-motif">
            {motifRuns.map(({ row, from, to }) => (
              <path
                key={row}
                data-weave-motif={row}
                data-weave-from={from / FIELD_WIDTH}
                data-weave-to={to / FIELD_WIDTH}
                d={weftPath(row, from, to)}
                pathLength="1"
                strokeDasharray="1"
                stroke="currentColor"
                strokeWidth="2.1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </g>
        <path
          className="hero-weave-outgoing"
          data-weave-outgoing
          d={outgoingPath}
          mask={`url(#${id}-outgoing-reveal)`}
          stroke="currentColor"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}
