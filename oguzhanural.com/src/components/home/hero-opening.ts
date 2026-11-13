/**
 * Timeline for the homepage opening: one normalized scroll progress (0–1)
 * across the pinned stage, mapped to four scenes. Everything here is pure so
 * the phase boundaries can be tuned in one place; the scroll travel itself
 * (1.25 viewport heights) is set in globals.css on `.opening`.
 */

/** Phase boundaries as fractions of the pinned scroll travel. */
export const LOOM_END = 0.28;
export const CUT_END = 0.43;
export const ROOM_END = 0.85;

/** Within the cut: the loom upright fully covers the frame, then wipes away. */
const CUT_COVER = 0.36;

/**
 * The loom upright in loom.jpg spans 26%–34% of the image width. Scaling the
 * image about the upright's centre (transform-origin on `.opening-loom`) by
 * this factor makes the wood cover the whole 16:9 canvas, so clipping the
 * layer to the upright at that moment is invisible.
 */
export const LOOM_UPRIGHT_CLIP = "inset(0 66% 0 26%)";
const LOOM_COVER_SCALE = 18;
/** Slow push-in across the loom phase; the still has no layers to animate. */
const LOOM_DRIFT = 0.05;
/** Percent of the canvas width the covering upright travels to clear it. */
const LOOM_WIPE_DISTANCE = 105;
/**
 * Blur at full push, in the image's own pixels (so ×18 on screen). It reads
 * as motion blur and hides the magnified JPEG blocks while the wood passes.
 */
const LOOM_PUSH_BLUR = 1.2;

/** Push-in on the doorway still while the clip is loading or unavailable. */
export const STILL_PUSH = 0.06;

/** Source clip is 24 fps; seek targets snap to frame centres. */
export const VIDEO_FRAME_SECONDS = 1 / 24;

export type OpeningScene = "loom" | "cut" | "room" | "desk";

export const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Smoothstep between two progress values. */
export function reveal(value: number, start: number, end: number) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function openingState(progress: number) {
  const p = clamp(progress);
  const scene: OpeningScene =
    p < LOOM_END ? "loom" : p < CUT_END ? "cut" : p < ROOM_END ? "room" : "desk";

  // Loom: gentle drift, then an accelerating push into the upright. The push
  // interpolates scale geometrically so the approach reads as steady travel.
  const drift = 1 + LOOM_DRIFT * clamp(p / LOOM_END);
  const push = clamp((p - LOOM_END) / (CUT_COVER - LOOM_END)) ** 2;
  const loomScale = drift * (LOOM_COVER_SCALE / drift) ** push;
  // Once the wood covers the frame it passes out to the left, like a post the
  // camera walks past, and the doorway is already waiting underneath.
  const wipe = reveal(p, CUT_COVER, CUT_END);

  return {
    scene,
    loomScale,
    loomShift: -LOOM_WIPE_DISTANCE * wipe,
    loomClipped: p >= CUT_COVER,
    loomBlur: LOOM_PUSH_BLUR * push,
    /** Identity copy over the image (wide layout only). */
    copy: 1 - reveal(p, 0.14, 0.26),
    /** 0–1 across the room phase; mapped onto the clip's full duration. */
    video: clamp((p - CUT_END) / (ROOM_END - CUT_END)),
    /** The seated still settles after the cut, then holds. */
    deskScale: 1.03 - 0.03 * reveal(p, ROOM_END, ROOM_END + 0.07),
    /** Links on the two displays. */
    screens: reveal(p, ROOM_END + 0.01, ROOM_END + 0.05),
  };
}

/** Seek target for a 0–1 position, snapped to the middle of a source frame. */
export function videoTime(position: number, duration: number) {
  const frames = Math.max(1, Math.floor(duration / VIDEO_FRAME_SECONDS));
  const frame = Math.min(frames - 1, Math.round(clamp(position) * (frames - 1)));
  return (frame + 0.5) * VIDEO_FRAME_SECONDS;
}
