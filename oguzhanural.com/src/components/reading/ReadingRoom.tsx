"use client";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  readingFilters,
  type Book,
  type ReadingStatus,
} from "@/content/reading";
import {
  authorLine,
  collection,
  countByStatus,
  formatReadingDate,
  selectIndex,
} from "./reading-logic";
const statusLabel = (status: ReadingStatus) =>
  readingFilters.find((filter) => filter.status === status)?.label ?? status;

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * A book cover that keeps the image's own aspect ratio; CSS sizes it from a
 * height and --cover-ratio. The typeset title
 * card underneath is always rendered, so a missing, slow or failed image
 * leaves a readable cover rather than a hole.
 */
function BookCover({
  book,
  alt = "",
  eager = false,
}: {
  book: Book;
  alt?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const cover = failed ? undefined : book.cover;

  return (
    <span
      className="reading-cover-art"
      data-fallback={cover ? undefined : ""}
      style={
        {
          "--cover-ratio": book.cover
            ? (book.cover.width / book.cover.height).toFixed(4)
            : "0.6667",
        } as CSSProperties
      }
    >
      <span
        className="reading-cover-card"
        aria-hidden={cover ? "true" : undefined}
      >
        <span className="reading-cover-card-title">{book.title}</span>
        <span className="reading-cover-card-author">
          {authorLine(book.authors)}
        </span>
      </span>
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- no image optimisation service is configured on the Cloudflare path
        <img
          src={cover.src}
          width={cover.width}
          height={cover.height}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setFailed(true)}
        />
      ) : null}
    </span>
  );
}

export default function ReadingRoom({ books }: { books: Book[] }) {
  const [all, setAll] = useState(books);
  const [filter, setFilter] = useState<ReadingStatus>("reading");
  const [selected, setSelected] = useState<
    Partial<Record<ReadingStatus, string>>
  >({});
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const list = useMemo(() => collection(all, filter), [all, filter]);
  const counts = useMemo(() => countByStatus(all), [all]);
  const activeIndex = selectIndex(list, selected[filter]);
  const openBook = openSlug
    ? list.find((book) => book.slug === openSlug)
    : undefined;
  const filterInfo =
    readingFilters.find((entry) => entry.status === filter) ??
    readingFilters[0];
  const remoteCredit = all.find(
    (book) => book.cover && /^https?:/.test(book.cover.src),
  )?.cover;

  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const restore = useRef<{ scrollY: number; slug: string } | null>(null);
  const titleId = useId();

  // Development only: /reading?fixtures adds placeholder books so the empty
  // collections can be exercised. Production never loads them.
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      if (!new URLSearchParams(window.location.search).has("fixtures")) return;
      let live = true;
      import("@/content/reading.fixtures").then(({ readingFixtures }) => {
        if (live) setAll([...books, ...readingFixtures]);
      });
      return () => {
        live = false;
      };
    }
  }, [books]);

  const activate = useCallback(
    (index: number) => {
      const slug = list[index]?.slug;
      if (!slug) return;
      setSelected((current) =>
        current[filter] === slug ? current : { ...current, [filter]: slug },
      );
    },
    [list, filter],
  );

  useEffect(() => {
    const element = dialog.current;
    if (openBook && element && !element.open) element.showModal();
  }, [openBook]);

  function changeFilter(next: ReadingStatus) {
    if (next === filter) return;
    setFilter(next);
  }

  function open(index: number) {
    const book = list[index];
    if (!book) return;
    activate(index);
    restore.current = { scrollY: window.scrollY, slug: book.slug };
    setOpenSlug(book.slug);
  }

  /** Runs for every way of closing: the button, Escape, or the backdrop. */
  function closed() {
    const saved = restore.current;
    restore.current = null;
    setOpenSlug(null);
    if (!saved) return;
    window.scrollTo({ top: saved.scrollY, behavior: "instant" });
    root.current
      ?.querySelector<HTMLElement>(`[data-book="${saved.slug}"]`)
      ?.focus({ preventScroll: true });
  }

  return (
    <section ref={root} className="reading-room" aria-label="Reading list">
      <div>
        <div className="reading-stage">
          {" "}
          <div className="reading-controls">
            <div
              className="reading-filters"
              role="group"
              aria-label="Filter books"
            >
              {readingFilters.map((entry) => (
                <button
                  key={entry.status}
                  type="button"
                  className="reading-filter"
                  aria-pressed={entry.status === filter}
                  onClick={() => changeFilter(entry.status)}
                >
                  {entry.label}
                  <span className="reading-filter-count">
                    {counts[entry.status]}
                  </span>
                </button>
              ))}
            </div>
          </div>{" "}
          <div className="reading-list-view" data-view-panel="list">
            {list.length === 0 ? (
              <p className="reading-empty">{filterInfo.empty}</p>
            ) : (
              <ol className="reading-list">
                {list.map((book, index) => (
                  <li key={book.slug}>
                    <button
                      type="button"
                      className="reading-row"
                      data-book={book.slug}
                      aria-current={index === activeIndex ? "true" : undefined}
                      onFocus={() => activate(index)}
                      onClick={() => open(index)}
                    >
                      <span className="reading-row-number" aria-hidden="true">
                        {pad(index + 1)}
                      </span>
                      <span className="reading-row-cover">
                        <BookCover book={book} />
                      </span>
                      <span className="reading-row-text">
                        <span className="reading-row-title">{book.title}</span>
                        <span className="reading-row-author">
                          {authorLine(book.authors)}
                        </span>
                      </span>
                      <span className="reading-row-status">
                        {statusLabel(book.status)}
                      </span>
                      <span className="reading-row-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>

      {remoteCredit ? (
        <p className="reading-credit">
          Cover images are loaded from{" "}
          <a
            href="https://openlibrary.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {remoteCredit.credit}
          </a>
          .
        </p>
      ) : null}

      <dialog
        ref={dialog}
        className="reading-detail"
        aria-labelledby={titleId}
        onClose={closed}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {openBook ? (
          <div className="reading-detail-body">
            <button
              type="button"
              className="reading-detail-close"
              onClick={() => dialog.current?.close()}
            >
              Close <span aria-hidden="true">×</span>
            </button>
            <div className="reading-detail-cover">
              <BookCover
                key={openBook.slug}
                book={openBook}
                alt={`Cover of ${openBook.title}`}
                eager
              />
            </div>
            <p className="reading-detail-status">
              {statusLabel(openBook.status)}
            </p>
            <h2 id={titleId} className="reading-detail-title">
              {openBook.title}
            </h2>
            {openBook.subtitle ? (
              <p className="reading-detail-subtitle">{openBook.subtitle}</p>
            ) : null}
            <p className="reading-detail-author">
              {authorLine(openBook.authors)}
            </p>
            <p className="reading-detail-description">{openBook.description}</p>

            {openBook.notes ? (
              <div className="reading-detail-notes">
                <h3>Notes</h3>
                <p>{openBook.notes}</p>
              </div>
            ) : null}

            {openBook.edition ||
            openBook.isbn ||
            openBook.started ||
            openBook.finished ? (
              <dl className="reading-detail-facts">
                {openBook.started ? (
                  <div>
                    <dt>Started</dt>
                    <dd>{formatReadingDate(openBook.started)}</dd>
                  </div>
                ) : null}
                {openBook.finished ? (
                  <div>
                    <dt>Finished</dt>
                    <dd>{formatReadingDate(openBook.finished)}</dd>
                  </div>
                ) : null}
                {openBook.edition ? (
                  <div>
                    <dt>Edition</dt>
                    <dd>{openBook.edition}</dd>
                  </div>
                ) : null}
                {openBook.isbn ? (
                  <div>
                    <dt>ISBN</dt>
                    <dd>{openBook.isbn}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}

            <p className="reading-detail-links">
              <a
                href={openBook.link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="reading-detail-link"
              >
                {openBook.link.label}
              </a>
              {openBook.cover ? (
                <a
                  href={openBook.cover.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reading-detail-source"
                >
                  Cover: {openBook.cover.credit}
                </a>
              ) : null}
            </p>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
