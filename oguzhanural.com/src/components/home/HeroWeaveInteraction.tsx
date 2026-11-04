"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { clamp, FIELD_WIDTH, heroProgress, OUTGOING_ROW, reveal, rowProgress, WARP_REVEAL_MS } from "./hero-weave";

export default function HeroWeaveInteraction({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = ref.current;
    if (!section) return;
    const stage = section.querySelector<HTMLElement>("[data-hero-stage]");
    const copy = section.querySelector<HTMLElement>("[data-hero-copy]");
    const outgoing = section.querySelector<SVGPathElement>("[data-weave-outgoing]");
    const outgoingReveal = section.querySelector<SVGPathElement>("[data-weave-outgoing-reveal]");
    const measure = section.querySelector<SVGPathElement>("[data-weave-measure]");
    if (!stage || !copy || !outgoing || !outgoingReveal || !measure) return;

    const header = document.querySelector<HTMLElement>("body > header");
    // Matches the existing xl journey-rail breakpoint, not a new layout tier.
    const desktop = window.matchMedia("(min-width: 80rem)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rows = Array.from(section.querySelectorAll<SVGRectElement>("[data-weave-clip]")).map((clip) => ({
      clip,
      row: Number(clip.dataset.weaveClip),
      renderedWidth: -1,
    }));
    const motifs = Array.from(section.querySelectorAll<SVGPathElement>("[data-weave-motif]")).map((path) => ({
      path,
      row: Number(path.dataset.weaveMotif),
      from: Number(path.dataset.weaveFrom),
      to: Number(path.dataset.weaveTo),
    }));
    let wovenFraction = 1;
    const mountedAt = performance.now();
    const initialTop = section.getBoundingClientRect().top + window.scrollY;
    // Do not insert a scroll chapter above a restored position, deep link, or
    // identity that has already been readable while hydration was delayed.
    const mayEnhance = !window.location.hash && window.scrollY <= initialTop + 24 &&
      !(document.readyState === "complete" && mountedAt > 2000);
    let frame = 0;
    let needsMeasure = true;
    let scrollMode = false;
    let focusComplete = false;
    let sectionTop = initialTop;
    let distance = 1;
    let lastProgress = -1;
    let lastWarp = -1;

    function paint(progress: number, warp: number) {
      if (progress === lastProgress && warp === lastWarp) return;
      lastProgress = progress;
      lastWarp = warp;
      const phase = heroProgress(progress);
      for (const key of ["name", "subtitle", "poem", "begin"] as const) {
        section!.style.setProperty(`--hero-${key}`, String(phase[key]));
      }
      section!.style.setProperty("--hero-warp", String(warp));
      section!.style.setProperty("--hero-motif", String(0.32 + phase.motif * 0.4));
      section!.style.setProperty("--hero-thread", String(0.6 - phase.settle * 0.25));
      section!.style.setProperty("--hero-field-opacity", String(1 - phase.settle * 0.6));
      section!.style.setProperty("--hero-weave-clear", String(1 - phase.settle));
      section!.style.setProperty("--hero-begin-pointer", phase.begin > 0 ? "auto" : "none");
      for (const entry of rows) {
        const { clip, row } = entry;
        const width = rowProgress(phase.woven, row) * FIELD_WIDTH;
        if (width === entry.renderedWidth) continue;
        entry.renderedWidth = width;
        clip.setAttribute("x", String(row % 2 === 0 ? 0 : FIELD_WIDTH - width));
        clip.setAttribute("width", String(width));
      }
      for (const { path, row, from, to } of motifs) {
        path.style.strokeDashoffset = String(1 - reveal(rowProgress(phase.woven, row), from, to));
      }
      const drawn = rowProgress(phase.woven, OUTGOING_ROW) * wovenFraction + phase.journey * (1 - wovenFraction);
      outgoingReveal!.style.strokeDasharray = drawn >= 1 ? "none" : "1 1";
      outgoingReveal!.style.strokeDashoffset = String(1 - drawn);
    }

    function measureLayout() {
      needsMeasure = false;
      // The header scrolls away normally. A full-viewport sticky stage keeps
      // Story below the fold until release; subtracting the header would
      // expose a gap between the pinned SVG endpoint and Story's moving rail.
      const stageHeight = window.innerHeight;
      const contentHeight = copy!.getBoundingClientRect().height;
      const canEnter = scrollMode || window.scrollY <= sectionTop + 24;
      scrollMode = mayEnhance && canEnter && desktop.matches && !reducedMotion.matches && stageHeight >= contentHeight + 64;
      // The outgoing path is display:none below xl; never measure it there.
      // If SVG measurement is unavailable, retain the readable static hero.
      if (scrollMode) {
        try {
          const total = outgoing!.getTotalLength();
          const prefix = measure!.getTotalLength();
          scrollMode = prefix > 0 && total > prefix;
          if (scrollMode) wovenFraction = prefix / total;
        } catch {
          scrollMode = false;
        }
      }
      section!.style.setProperty("--hero-stage-height", `${stageHeight}px`);
      section!.dataset.weaveMode = scrollMode ? "scroll" : "static";
      // Layout is measured only on activation/resize, never in the scroll loop.
      sectionTop = section!.getBoundingClientRect().top + window.scrollY;
      distance = Math.max(1, section!.offsetHeight - stage!.offsetHeight);
      lastProgress = -1;
    }

    function tick(now: number) {
      frame = 0;
      if (needsMeasure) measureLayout();
      const progress = scrollMode && !focusComplete ? clamp((window.scrollY - sectionTop) / distance) : 1;
      const warp = progress > 0 ? 1 : reveal(now - mountedAt, 0, WARP_REVEAL_MS);
      paint(progress, warp);
      if (scrollMode && progress === 0 && now - mountedAt < WARP_REVEAL_MS) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function resize() {
      needsMeasure = true;
      schedule();
    }

    function finishForFocus() {
      focusComplete = true;
      paint(1, 1);
    }

    tick(mountedAt);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("pageshow", resize);
    desktop.addEventListener("change", resize);
    reducedMotion.addEventListener("change", resize);
    section.addEventListener("focusin", finishForFocus);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    observer?.observe(copy);
    if (header) observer?.observe(header);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pageshow", resize);
      desktop.removeEventListener("change", resize);
      reducedMotion.removeEventListener("change", resize);
      section.removeEventListener("focusin", finishForFocus);
      paint(1, 1);
      delete section.dataset.weaveMode;
      section.style.removeProperty("--hero-stage-height");
    };
  }, []);

  return <section ref={ref} className="hero-narrative relative">{children}</section>;
}
