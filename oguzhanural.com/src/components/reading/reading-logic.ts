/**
 * Pure logic for /reading: which books a filter shows, which one is selected,
 * and how scroll position turns the wheel. Kept free of React and the DOM so
 * it can be checked on its own.
 */
import type { Book, ReadingStatus } from "@/content/reading";

export type ReadingView = "wheel" | "list";

/** Books for one filter, in the order they are listed in the content file. */
export function collection(books: readonly Book[], status: ReadingStatus) {
  return books.filter((book) => book.status === status);
}

export function countByStatus(books: readonly Book[]) {
  const counts: Record<ReadingStatus, number> = { reading: 0, finished: 0, "to-read": 0 };
  for (const book of books) counts[book.status] += 1;
  return counts;
}

/**
 * Index of the selected book in a collection. A remembered book that is still
 * in the collection keeps its place; otherwise the first book is selected.
 * An empty collection has no selection (-1).
 */
export function selectIndex(list: readonly Book[], slug: string | undefined) {
  if (list.length === 0) return -1;
  const index = slug ? list.findIndex((book) => book.slug === slug) : -1;
  return index < 0 ? 0 : index;
}

export function clampIndex(index: number, count: number) {
  return Math.max(0, Math.min(Math.max(0, count - 1), Math.round(index)));
}

/** "Gregor Hohpe and Bobby Woolf", "A, B and C". */
export function authorLine(authors: readonly string[]) {
  if (authors.length <= 1) return authors[0] ?? "";
  return `${authors.slice(0, -1).join(", ")} and ${authors[authors.length - 1]}`;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Formats YYYY, YYYY-MM or YYYY-MM-DD without depending on the locale. */
export function formatReadingDate(value: string) {
  const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value);
  if (!match) return value;
  const [, year, month, day] = match;
  const name = month ? MONTHS[Number(month) - 1] : undefined;
  if (!name) return year;
  return day ? `${Number(day)} ${name} ${year}` : `${name} ${year}`;
}

// ---- Wheel ---------------------------------------------------------------
// Position is measured in books: 0 is the first book centred, 1 the second.

/** Wheel position for a scroll offset inside the pinned track (unrounded). */
export function wheelPosition(scrollY: number, trackTop: number, distance: number, count: number) {
  if (count <= 1 || distance <= 0) return 0;
  const progress = Math.max(0, Math.min(1, (scrollY - trackTop) / distance));
  return progress * (count - 1);
}

/** Scroll offset that centres a book: the inverse of wheelPosition. */
export function scrollTopFor(index: number, trackTop: number, distance: number, count: number) {
  if (count <= 1) return trackTop;
  return trackTop + (clampIndex(index, count) / (count - 1)) * distance;
}

/**
 * Detents, like the notches of a physical index wheel. Around each book the
 * wheel rests (REST of a step on either side), and the travel between two
 * books is eased, so a book sits still in its readable position while the
 * page keeps scrolling a little.
 */
export const REST = 0.2;

export function detent(position: number) {
  const base = Math.floor(position);
  const t = Math.max(0, Math.min(1, (position - base - REST) / (1 - 2 * REST)));
  return base + t * t * (3 - 2 * t);
}

/**
 * The drawn position follows its target with a short exponential ease. A gap
 * too large to be a gesture (a filter change, a restored scroll position)
 * snaps, and once close it lands exactly, so the wheel always comes to rest.
 */
const FOLLOW_TIME_MS = 90;
const FOLLOW_SNAP_GAP = 2.5;
const FOLLOW_SETTLE = 0.003;

export function approach(rendered: number, target: number, elapsedMs: number) {
  const gap = target - rendered;
  if (Math.abs(gap) > FOLLOW_SNAP_GAP) return target;
  const next = rendered + gap * (1 - Math.exp(-Math.max(0, elapsedMs) / FOLLOW_TIME_MS));
  return Math.abs(target - next) < FOLLOW_SETTLE ? target : next;
}

/** Scrolling counts as stopped after this long without a scroll event. */
export const IDLE_MS = 140;

/**
 * A horizontal swipe turns the wheel by one book: +1 (next) for a swipe to
 * the left, -1 for a swipe to the right. Mostly vertical or short movements
 * are left to the page.
 */
const SWIPE_MIN = 36;

export function swipeStep(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 1.2) return 0;
  return dx < 0 ? 1 : -1;
}
