/**
 * The reading list shown on /reading: one record per book.
 *
 * Titles and statuses come from Oğuzhan only. Descriptions are short factual
 * summaries. `notes`, `started` and `finished` are personal, so they stay
 * unset (and are not rendered) until he supplies them.
 */
export type ReadingStatus = "reading" | "finished" | "to-read";

export type BookCover = {
  /**
   * Image URL. A path under /public for a local copy, or an absolute URL for
   * a cover served by a catalogue. No publisher permission for local copies
   * has been confirmed, so the covers below are displayed from Open Library,
   * whose covers API is intended for showing covers on public websites.
   */
  src: string;
  /** Intrinsic size, so the cover keeps its own aspect ratio. */
  width: number;
  height: number;
  /** Where the image was found: the catalogue record it belongs to. */
  source: string;
  /** Name of that source, used for the visible credit. */
  credit: string;
};

export type Book = {
  slug: string;
  title: string;
  subtitle?: string;
  authors: string[];
  status: ReadingStatus;
  /** One or two sentences on what the book covers. */
  description: string;
  /** Publisher or catalogue page. */
  link: { label: string; href: string };
  /** ISBN-13 of the edition the cover and link refer to. */
  isbn?: string;
  edition?: string;
  /** Without a cover the page renders a typeset title card instead. */
  cover?: BookCover;
  /** Personal notes, shown only when present. */
  notes?: string;
  /** Reading dates as YYYY, YYYY-MM or YYYY-MM-DD, shown only when present. */
  started?: string;
  finished?: string;
};

export const readingFilters = [
  { status: "reading", label: "Reading now", empty: "Nothing is marked as being read right now." },
  { status: "finished", label: "Finished", empty: "No finished books are listed yet." },
  { status: "to-read", label: "To read", empty: "Nothing is queued to read yet." },
] as const satisfies ReadonlyArray<{ status: ReadingStatus; label: string; empty: string }>;

const openLibraryCover = (id: number) => `https://covers.openlibrary.org/b/id/${id}-L.jpg`;

export const books: Book[] = [
  {
    slug: "designing-data-intensive-applications",
    title: "Designing Data-Intensive Applications",
    subtitle: "The Big Ideas Behind Reliable, Scalable, and Maintainable Systems",
    authors: ["Martin Kleppmann"],
    status: "reading",
    description:
      "How storage engines, replication, partitioning, transactions, and stream processing work, and what each choice costs. It maps the ideas underneath data systems instead of teaching one tool.",
    link: {
      label: "O’Reilly",
      href: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/",
    },
    // First edition (2017). The edition was not specified; confirm if it is the second.
    isbn: "9781449373320",
    cover: {
      src: openLibraryCover(8434671),
      width: 381,
      height: 500,
      source: "https://openlibrary.org/books/OL26780701M",
      credit: "Open Library",
    },
  },
  {
    slug: "microservices-patterns",
    title: "Microservices Patterns",
    subtitle: "With Examples in Java",
    authors: ["Chris Richardson"],
    status: "reading",
    description:
      "A pattern language for splitting an application into services: decomposition, sagas for transactions that span services, messaging, API gateways, and testing, with the drawbacks of each stated alongside.",
    link: {
      label: "Manning",
      href: "https://www.manning.com/books/microservices-patterns",
    },
    isbn: "9781617294549",
    cover: {
      src: openLibraryCover(8508272),
      width: 398,
      height: 500,
      source: "https://openlibrary.org/books/OL26833044M",
      credit: "Open Library",
    },
  },
  {
    slug: "enterprise-integration-patterns",
    title: "Enterprise Integration Patterns",
    subtitle: "Designing, Building, and Deploying Messaging Solutions",
    authors: ["Gregor Hohpe", "Bobby Woolf"],
    status: "reading",
    description:
      "A catalogue of 65 patterns for connecting systems through asynchronous messaging: channels, routers, transformers, and endpoints. It supplies much of the vocabulary still used for queues and event-driven systems.",
    link: {
      label: "Book website",
      href: "https://www.enterpriseintegrationpatterns.com/",
    },
    isbn: "9780321200686",
    cover: {
      src: openLibraryCover(14596701),
      width: 378,
      height: 500,
      source: "https://openlibrary.org/books/OL51275235M",
      credit: "Open Library",
    },
  },
  {
    slug: "site-reliability-engineering",
    title: "Site Reliability Engineering",
    subtitle: "How Google Runs Production Systems",
    // Editors of the second edition are not confirmed, so the book is
    // credited to Google, as its subtitle does.
    authors: ["Google"],
    status: "reading",
    description:
      "Google’s account of running production systems as an engineering discipline: service level objectives, error budgets, monitoring, incident response, and release practices. The second edition was rewritten ten years after the first.",
    link: {
      label: "O’Reilly",
      href: "https://www.oreilly.com/library/view/site-reliability-engineering/9798341607675/",
    },
    edition: "Second edition",
    // No catalogue cover for the second edition was found; the title card is used.
  },
];
