"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { readingFilters, type Book, type ReadingStatus } from "@/content/reading";
import {
  approach,
  authorLine,
  clampIndex,
  collection,
  countByStatus,
  detent,
  formatReadingDate,
  IDLE_MS,
  scrollTopFor,
  selectIndex,
  swipeStep,
  wheelPosition,
  type ReadingView,
} from "./reading-logic";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** Covers further than this from the active one are hidden. */
const NEAR = 3;

function subscribeReducedMotion(notify: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const statusLabel = (status: ReadingStatus) =>
  readingFilters.find((filter) => filter.status === status)?.label ?? status;

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * A book cover that keeps the image's own aspect ratio; CSS sizes it from a
 * height and --cover-ratio. The typeset title
 * card underneath is always rendered, so a missing, slow or failed image
 * leaves a readable cover rather than a hole.
 */
function BookCover({ book, alt = "", eager = false }: { book: Book; alt?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const cover = failed ? undefined : book.cover;

  return (
    <span
      className="reading-cover-art"
      data-fallback={cover ? undefined : ""}
      style={
        { "--cover-ratio": book.cover ? (book.cover.width / book.cover.height).toFixed(4) : "0.6667" } as CSSProperties
      }
    >
      <span className="reading-cover-card" aria-hidden={cover ? "true" : undefined}>
        <span className="reading-cover-card-title">{book.title}</span>
        <span className="reading-cover-card-author">{authorLine(book.authors)}</span>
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

type Drive = {
  /** Centre a book. In the pinned wheel this scrolls the page to it. */
  goTo: (index: number, instant?: boolean) => void;
  /** Move by one book, counting from where the wheel is already heading. */
  step: (direction: -1 | 1) => void;
  refresh: () => void;
};

const idleDrive: Drive = { goTo: () => {}, step: () => {}, refresh: () => {} };

/**
 * Turns the wheel. The layout is CSS: where motion is allowed the stage is
 * sticky inside a taller track, and the page's own scroll position is the
 * wheel position, so wheel and touch input are never captured. This hook
 * only translates that position into one custom property, which the CSS
 * uses to place every cover and caption. Without the sticky layout (reduced
 * motion, short viewports, older browsers) the wheel is stepped by its
 * buttons, keys and swipes instead, with no travel.
 */
function useWheelDrive({
  trackRef,
  stageRef,
  wheelRef,
  count,
  active,
  enabled,
  layoutKey,
  alignRef,
  onActive,
}: {
  trackRef: RefObject<HTMLDivElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  wheelRef: RefObject<HTMLDivElement | null>;
  count: number;
  active: number;
  enabled: boolean;
  /** Changes whenever the collection or view changes. */
  layoutKey: string;
  /** Set before a filter or view change; the next layout aligns the page. */
  alignRef: RefObject<boolean>;
  onActive: (index: number) => void;
}) {
  const driveRef = useRef<Drive>(idleDrive);
  const latestRef = useRef({ active, onActive });

  useLayoutEffect(() => {
    latestRef.current = { active, onActive };
  });

  useLayoutEffect(() => {
    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    const wheelEl = wheelRef.current;
    if (!trackEl || !stageEl) return;

    const trackTop = () => trackEl.getBoundingClientRect().top + window.scrollY;
    const jump = (top: number) => window.scrollTo({ top, behavior: "instant" });

    if (!enabled || !wheelEl) {
      // List view: after a change, bring the top of the list back into view.
      if (alignRef.current) {
        alignRef.current = false;
        const top = trackTop();
        if (window.scrollY > top) jump(top);
      }
      return;
    }

    let frame = 0;
    let needsMeasure = true;
    let pinned = false;
    let top = 0;
    let distance = 1;
    let rendered = Math.max(0, latestRef.current.active);
    let reported = latestRef.current.active;
    let intended: number | null = null;
    let lastScroll = -Infinity;
    let lastTick = 0;
    let syncNext = true;

    function measure() {
      needsMeasure = false;
      pinned = count > 1 && getComputedStyle(stageEl!).position === "sticky";
      top = trackTop();
      distance = Math.max(1, trackEl!.offsetHeight - stageEl!.offsetHeight);
      wheelEl!.dataset.drive = pinned ? "scroll" : "step";
      syncNext = true;
    }

    function tick(now: number) {
      frame = 0;
      if (needsMeasure) measure();
      if (!pinned) {
        wheelEl!.style.setProperty("--reading-position", String(Math.max(0, latestRef.current.active)));
        return;
      }
      const idle = now - lastScroll > IDLE_MS;
      const eased = detent(wheelPosition(window.scrollY, top, distance, count));
      // While scrolling the wheel follows the page; once it stops, the
      // nearest book settles into the centre.
      const target = idle ? Math.round(eased) : eased;
      const elapsed = now - lastTick;
      rendered = syncNext ? target : approach(rendered, target, elapsed > 100 ? 1000 / 60 : elapsed);
      syncNext = false;
      lastTick = now;
      wheelEl!.style.setProperty("--reading-position", rendered.toFixed(4));
      const nearest = clampIndex(rendered, count);
      if (nearest !== reported) {
        reported = nearest;
        latestRef.current.onActive(nearest);
      }
      if (!idle || rendered !== target) schedule();
      else intended = null;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function paintNow() {
      cancelAnimationFrame(frame);
      tick(performance.now());
    }

    function onScroll() {
      lastScroll = performance.now();
      schedule();
    }

    function onResize() {
      needsMeasure = true;
      schedule();
    }

    function goTo(index: number, instant = false) {
      const next = clampIndex(index, count);
      if (needsMeasure) measure();
      if (!pinned) {
        latestRef.current.onActive(next);
        return;
      }
      intended = next;
      const target = scrollTopFor(next, top, distance, count);
      if (instant) {
        jump(target);
        lastScroll = -Infinity;
        syncNext = true;
        paintNow();
      } else {
        window.scrollTo({ top: target, behavior: "smooth" });
      }
    }

    measure();
    if (alignRef.current) {
      // A filter or view change selected a book: put the page where that
      // book is centred, without animating through the others.
      alignRef.current = false;
      const index = Math.max(0, latestRef.current.active);
      if (pinned && (index > 0 || window.scrollY > top)) jump(scrollTopFor(index, top, distance, count));
      else if (!pinned && window.scrollY > top) jump(top);
    }
    tick(performance.now());

    driveRef.current = {
      goTo,
      step: (direction) => goTo((pinned ? (intended ?? reported) : latestRef.current.active) + direction),
      refresh: paintNow,
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pageshow", onResize);
    const reducedMotion = window.matchMedia(REDUCED_MOTION);
    reducedMotion.addEventListener("change", onResize);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    observer?.observe(trackEl);
    const header = document.querySelector("body > header");
    if (header) observer?.observe(header);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pageshow", onResize);
      reducedMotion.removeEventListener("change", onResize);
      driveRef.current = idleDrive;
    };
  }, [trackRef, stageRef, wheelRef, alignRef, count, enabled, layoutKey]);

  // Stepped wheel: the selected book is the position.
  useLayoutEffect(() => {
    driveRef.current.refresh();
  }, [active]);

  return driveRef;
}

export default function ReadingRoom({ books }: { books: Book[] }) {
  const [all, setAll] = useState(books);
  const [filter, setFilter] = useState<ReadingStatus>("reading");
  const [chosenView, setChosenView] = useState<ReadingView | null>(null);
  const [selected, setSelected] = useState<Partial<Record<ReadingStatus, string>>>({});
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  // List is the default when the visitor asks for reduced motion.
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const view: ReadingView = chosenView ?? (reducedMotion ? "list" : "wheel");

  const list = useMemo(() => collection(all, filter), [all, filter]);
  const counts = useMemo(() => countByStatus(all), [all]);
  const activeIndex = selectIndex(list, selected[filter]);
  const activeBook = activeIndex < 0 ? undefined : list[activeIndex];
  const openBook = openSlug ? list.find((book) => book.slug === openSlug) : undefined;
  const filterInfo = readingFilters.find((entry) => entry.status === filter) ?? readingFilters[0];
  const remoteCredit = all.find((book) => book.cover && /^https?:/.test(book.cover.src))?.cover;

  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const align = useRef(false);
  const restore = useRef<{ scrollY: number; slug: string; view: ReadingView } | null>(null);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(-Infinity);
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
      setSelected((current) => (current[filter] === slug ? current : { ...current, [filter]: slug }));
    },
    [list, filter],
  );

  const drive = useWheelDrive({
    trackRef: track,
    stageRef: stage,
    wheelRef: wheel,
    count: list.length,
    active: activeIndex,
    enabled: view === "wheel" && list.length > 0,
    layoutKey: `${filter}:${view}:${list.length}`,
    alignRef: align,
    onActive: activate,
  });

  // Roving focus: when the active book changes under a focused cover (arrow
  // keys, the pager), focus follows it.
  useEffect(() => {
    const wheelEl = wheel.current;
    if (!wheelEl || !activeBook || !wheelEl.contains(document.activeElement)) return;
    if (!(document.activeElement instanceof HTMLElement) || !document.activeElement.dataset.book) return;
    wheelEl.querySelector<HTMLElement>(`[data-book="${activeBook.slug}"]`)?.focus({ preventScroll: true });
  }, [activeBook]);

  useEffect(() => {
    const element = dialog.current;
    if (openBook && element && !element.open) element.showModal();
  }, [openBook]);

  function changeFilter(next: ReadingStatus) {
    if (next === filter) return;
    align.current = true;
    setFilter(next);
  }

  function changeView(next: ReadingView) {
    if (next === view && chosenView) return;
    align.current = next !== view;
    setChosenView(next);
  }

  function open(index: number) {
    const book = list[index];
    if (!book) return;
    // Centre the book first, so closing returns to it exactly.
    if (view === "wheel") drive.current.goTo(index, true);
    activate(index);
    restore.current = { scrollY: window.scrollY, slug: book.slug, view };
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
      ?.querySelector<HTMLElement>(`[data-view-panel="${saved.view}"] [data-book="${saved.slug}"]`)
      ?.focus({ preventScroll: true });
  }

  function onWheelKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowRight") drive.current.step(1);
    else if (event.key === "ArrowLeft") drive.current.step(-1);
    else if (event.key === "Home") drive.current.goTo(0);
    else if (event.key === "End") drive.current.goTo(list.length - 1);
    else return;
    event.preventDefault();
  }

  function onSwipeStart(event: PointerEvent<HTMLOListElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function onSwipeEnd(event: PointerEvent<HTMLOListElement>) {
    const start = swipe.current;
    swipe.current = null;
    if (!start || start.id !== event.pointerId) return;
    const direction = swipeStep(event.clientX - start.x, event.clientY - start.y);
    if (!direction) return;
    // A drag that ends on a cover would otherwise also open it.
    swiped.current = event.timeStamp;
    drive.current.step(direction);
  }

  function onCoverClick(event: MouseEvent, index: number) {
    if (event.timeStamp - swiped.current < 400) {
      event.preventDefault();
      return;
    }
    open(index);
  }

  const position = activeBook ? `${pad(activeIndex + 1)} / ${pad(list.length)}` : "";

  return (
    <section
      ref={root}
      className="reading-room"
      data-view={view}
      data-chosen={chosenView ? "" : undefined}
      aria-label="Reading list"
    >
      <div
        ref={track}
        className="reading-track"
        style={{ "--reading-count": Math.max(1, list.length) } as CSSProperties}
      >
        <div ref={stage} className="reading-stage">
          <div className="reading-controls">
            <div className="reading-filters" role="group" aria-label="Filter books">
              {readingFilters.map((entry) => (
                <button
                  key={entry.status}
                  type="button"
                  className="reading-filter"
                  aria-pressed={entry.status === filter}
                  onClick={() => changeFilter(entry.status)}
                >
                  {entry.label}
                  <span className="reading-filter-count">{counts[entry.status]}</span>
                </button>
              ))}
            </div>
            <div className="reading-views" role="group" aria-label="View">
              {(["wheel", "list"] as const).map((entry, index) => (
                <button
                  key={entry}
                  type="button"
                  className="reading-view"
                  aria-pressed={entry === view}
                  onClick={() => changeView(entry)}
                >
                  {entry === "wheel" ? "Wheel" : "List"}
                  {index === 0 ? <span aria-hidden="true">,</span> : null}
                </button>
              ))}
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {activeBook
              ? `${filterInfo.label}, ${view} view. Book ${activeIndex + 1} of ${list.length}: ${activeBook.title} by ${authorLine(activeBook.authors)}.`
              : `${filterInfo.label}: ${filterInfo.empty}`}
          </p>

          <div className="reading-wheel-view" data-view-panel="wheel">
            {list.length === 0 ? (
              <p className="reading-empty">{filterInfo.empty}</p>
            ) : (
              <div
                ref={wheel}
                className="reading-wheel"
                role="group"
                aria-roledescription="carousel"
                aria-label={`${filterInfo.label}: ${list.length} ${list.length === 1 ? "book" : "books"}. Use the left and right arrow keys to turn the wheel.`}
                onKeyDown={onWheelKey}
              >
                <ol
                  className="reading-arc"
                  onPointerDown={onSwipeStart}
                  onPointerUp={onSwipeEnd}
                  onPointerCancel={() => {
                    swipe.current = null;
                  }}
                >
                  {list.map((book, index) => (
                    <li
                      key={book.slug}
                      className="reading-arc-item"
                      data-active={index === activeIndex ? "" : undefined}
                      data-far={Math.abs(index - activeIndex) > NEAR ? "" : undefined}
                      style={{ "--i": index } as CSSProperties}
                    >
                      <button
                        type="button"
                        className="reading-cover"
                        data-book={book.slug}
                        tabIndex={index === activeIndex ? 0 : -1}
                        aria-label={`${book.title} by ${authorLine(book.authors)}. Open details.`}
                        aria-current={index === activeIndex ? "true" : undefined}
                        onClick={(event) => onCoverClick(event, index)}
                      >
                        <BookCover book={book} eager={index < 3} />
                      </button>
                    </li>
                  ))}
                </ol>

                <div className="reading-captions" aria-hidden="true">
                  {list.map((book, index) => (
                    <div key={book.slug} className="reading-caption" style={{ "--i": index } as CSSProperties}>
                      <p className="reading-caption-title">{book.title}</p>
                      <p className="reading-caption-author">{authorLine(book.authors)}</p>
                    </div>
                  ))}
                </div>

                {list.length > 1 ? (
                  <div className="reading-pager">
                    <button
                      type="button"
                      className="reading-pager-button"
                      aria-disabled={activeIndex <= 0}
                      onClick={() => drive.current.step(-1)}
                    >
                      <span aria-hidden="true">←</span> Previous
                    </button>
                    <span className="reading-pager-position" aria-hidden="true">
                      {position}
                    </span>
                    <button
                      type="button"
                      className="reading-pager-button"
                      aria-disabled={activeIndex >= list.length - 1}
                      onClick={() => drive.current.step(1)}
                    >
                      Next <span aria-hidden="true">→</span>
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>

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
                        <span className="reading-row-author">{authorLine(book.authors)}</span>
                      </span>
                      <span className="reading-row-status">{statusLabel(book.status)}</span>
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
          <a href="https://openlibrary.org/" target="_blank" rel="noopener noreferrer">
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
            <button type="button" className="reading-detail-close" onClick={() => dialog.current?.close()}>
              Close <span aria-hidden="true">×</span>
            </button>
            <div className="reading-detail-cover">
              <BookCover key={openBook.slug} book={openBook} alt={`Cover of ${openBook.title}`} eager />
            </div>
            <p className="reading-detail-status">{statusLabel(openBook.status)}</p>
            <h2 id={titleId} className="reading-detail-title">
              {openBook.title}
            </h2>
            {openBook.subtitle ? <p className="reading-detail-subtitle">{openBook.subtitle}</p> : null}
            <p className="reading-detail-author">{authorLine(openBook.authors)}</p>
            <p className="reading-detail-description">{openBook.description}</p>

            {openBook.notes ? (
              <div className="reading-detail-notes">
                <h3>Notes</h3>
                <p>{openBook.notes}</p>
              </div>
            ) : null}

            {openBook.edition || openBook.isbn || openBook.started || openBook.finished ? (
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
              <a href={openBook.link.href} target="_blank" rel="noopener noreferrer" className="reading-detail-link">
                {openBook.link.label} <span aria-hidden="true">↗</span>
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
