import type { Book } from "./reading";

/**
 * Development-only placeholder books for exercising the Finished and To read
 * collections, which have no owner-supplied titles yet. Loaded only by
 * `next dev` / `vite dev` at /reading?fixtures and never part of the public
 * collection: the titles are deliberately not real books.
 */
export const readingFixtures: Book[] = [
  {
    slug: "fixture-finished-one",
    title: "Fixture: Finished One",
    subtitle: "A Placeholder With Every Optional Field",
    authors: ["Fixture Author"],
    status: "finished",
    description: "Placeholder record used to check the detail panel with notes, an edition, and both dates.",
    link: { label: "Example", href: "https://example.com/" },
    isbn: "9780000000001",
    edition: "Third edition",
    notes: "Placeholder note. Personal notes appear in the detail panel only when a record has them.",
    started: "2026-01",
    finished: "2026-03-14",
  },
  {
    slug: "fixture-finished-two",
    title: "Fixture: Finished Two",
    authors: ["First Fixture", "Second Fixture"],
    status: "finished",
    description: "Placeholder record with two authors and no cover, notes, or dates.",
    link: { label: "Example", href: "https://example.com/" },
  },
  {
    slug: "fixture-finished-three",
    title: "Fixture: A Finished Book With a Deliberately Long Title That Wraps",
    authors: ["Fixture Author"],
    status: "finished",
    description: "Placeholder record for checking long titles in the wheel caption, the list, and the title card.",
    link: { label: "Example", href: "https://example.com/" },
    cover: {
      // Unreachable on purpose: checks the fallback when a cover fails to load.
      src: "/reading/fixture-missing-cover.jpg",
      width: 400,
      height: 600,
      source: "https://example.com/",
      credit: "Example",
    },
    finished: "2025",
  },
  {
    slug: "fixture-to-read-only",
    title: "Fixture: The Only Queued Book",
    authors: ["Fixture Author"],
    status: "to-read",
    description: "Placeholder record that makes To read a single-book collection.",
    link: { label: "Example", href: "https://example.com/" },
  },
];
