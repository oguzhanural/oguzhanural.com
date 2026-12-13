import type { Book, ReadingStatus } from "@/content/reading";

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
