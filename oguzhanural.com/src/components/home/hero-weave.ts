export const WARP_COUNT = 30;
export const WEFT_COUNT = 30;
export const FIELD_WIDTH = 82;
export const OUTGOING_ROW = 24;
export const WARP_REVEAL_MS = 420;

const WEAVE_START = 0.04;
const WEAVE_END = 0.62;
const SURFACE_SETTLE_START = 0.66;
const IDENTITY_START = 0.76;
const SUBTITLE_START = 0.84;
const POETIC_LINE_START = 0.92;

export const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function reveal(value: number, start: number, end: number) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function heroProgress(progress: number) {
  const p = clamp(progress);
  return {
    // A continuous increase in row speed: early effort, then growing rhythm.
    woven: Math.pow(clamp((p - WEAVE_START) / (WEAVE_END - WEAVE_START)), 1.4),
    motif: reveal(p, 0.28, WEAVE_END),
    // Hold the finished surface before clearing space for the identity.
    settle: reveal(p, SURFACE_SETTLE_START, IDENTITY_START),
    name: reveal(p, IDENTITY_START, SUBTITLE_START),
    subtitle: reveal(p, SUBTITLE_START, POETIC_LINE_START),
    journey: reveal(p, 0.64, IDENTITY_START),
    poem: reveal(p, POETIC_LINE_START, 0.99),
    begin: reveal(p, 0.98, 1),
  };
}

export function rowProgress(woven: number, row: number) {
  return reveal(woven * WEFT_COUNT - row, 0, 1);
}

const coordinate = (value: number) => Number(value.toFixed(4));

function warpGeometry(index: number) {
  return {
    x: 1 + ((FIELD_WIDTH - 2) * index) / (WARP_COUNT - 1) + Math.sin(index * 1.8) * 0.07,
    bend: Math.sin(index * 1.3) * 0.12,
    top: 18 + (index % 4) * 0.1,
    bottom: 76 + Math.cos(index * 1.7) * 0.14,
  };
}

export function warpPath(index: number) {
  const { x, bend, top, bottom } = warpGeometry(index);
  const third = (bottom - top) / 3;
  return `M ${coordinate(x)} ${coordinate(top)} C ${coordinate(x + bend)} ${coordinate(top + third)}, ${coordinate(x - bend)} ${coordinate(bottom - third)}, ${coordinate(x)} ${coordinate(bottom)}`;
}

export function rowHeight(row: number) {
  return coordinate(20 + (54 * row) / (WEFT_COUNT - 1) + Math.sin(row * 1.7) * 0.08);
}

/** Subcurves share exact coordinates, so accent runs sit on their weft. */
export function weftPath(row: number, from?: number, to?: number) {
  const left = row === OUTGOING_ROW ? 0 : (row % 3) * 0.15;
  const right = row === OUTGOING_ROW ? FIELD_WIDTH : FIELD_WIDTH - (row % 4) * 0.12;
  const start = from ?? (row % 2 === 0 ? left : right);
  const end = to ?? (row % 2 === 0 ? right : left);
  const y = rowHeight(row);
  const drift = Math.sin(row * 1.3) * 0.32;
  const at = (t: number) => y + 3 * drift * (1 - t) ** 2 * t - 2.4 * drift * (1 - t) * t ** 2;
  const derivative = (t: number) => 3 * drift * (1 - t) ** 2 - 10.8 * drift * (1 - t) * t + 2.4 * drift * t ** 2;
  const a = start / FIELD_WIDTH;
  const b = end / FIELD_WIDTH;
  const span = (b - a) / 3;
  return `M ${coordinate(start)} ${coordinate(at(a))} C ${coordinate(start + (end - start) / 3)} ${coordinate(at(a) + derivative(a) * span)}, ${coordinate(end - (end - start) / 3)} ${coordinate(at(b) - derivative(b) * span)}, ${coordinate(end)} ${coordinate(at(b))}`;
}

/** Small gaps let alternating warp threads pass over each row. The same
 * geometry cuts the warp beneath the remaining, overpassing weft spans. */
export function interlacedWeftPath(row: number) {
  const spans: Array<[number, number]> = [];
  let start = (row % 3) * 0.15;
  for (let index = 0; index < WARP_COUNT; index++) {
    if ((index + row) % 2 !== 0) continue;
    const { x, bend, top, bottom } = warpGeometry(index);
    const t = clamp((rowHeight(row) - top) / (bottom - top));
    const crossing = x + 3 * bend * (1 - t) * t * (1 - 2 * t);
    spans.push([start, crossing - 0.21]);
    start = crossing + 0.21;
  }
  spans.push([start, FIELD_WIDTH - (row % 4) * 0.12]);
  return (row % 2 === 0 ? spans : spans.reverse())
    .map(([from, to]) => row % 2 === 0 ? weftPath(row, from, to) : weftPath(row, to, from))
    .join(" ");
}

export const motifRuns = [
  { row: 6, from: 12, to: 24 },
  { row: 10, from: 24, to: 48 },
  { row: 14, from: 36, to: 60 },
  { row: 18, from: 24, to: 48 },
] as const;

// One path starts inside the weave and ends vertically at the Story rail.
// x=100 maps to right: 2rem + 55% of the existing 6rem rail (Story x=45).
export const outgoingPath = `${weftPath(OUTGOING_ROW)} C 90 ${rowHeight(OUTGOING_ROW)}, 93 49, 97 50 C 101 51, 96 72, 97 82 C 100 90, 100 93, 100 96 L 100 100`;
