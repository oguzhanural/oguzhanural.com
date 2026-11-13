"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  clamp,
  LOOM_UPRIGHT_CLIP,
  openingState,
  STILL_PUSH,
  VIDEO_FRAME_SECONDS,
  videoTime,
} from "./hero-opening";

/** Must match the wide-layout media query in globals.css. */
const WIDE_LAYOUT = "(min-width: 40rem) and (min-aspect-ratio: 7/5)";

type VideoState = "idle" | "loading" | "ready" | "unavailable";

/**
 * Drives the opening stage from native scroll. The layout (sticky stage,
 * section height) is entirely CSS, so hydrating late, restoring a scroll
 * position or following a deep link never moves the page; this controller
 * only paints the scene for the current scroll position. All per-frame work
 * is direct style writes inside one requestAnimationFrame, never React state.
 */
export default function HeroOpeningController({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = ref.current;
    if (!section) return;
    const find = <T extends HTMLElement>(name: string) =>
      section.querySelector<T>(`[data-opening-${name}]`);
    const stage = find("stage");
    const loom = find<HTMLImageElement>("loom");
    const doorway = find("doorway");
    const video = find<HTMLVideoElement>("video");
    const desk = find("desk");
    const copy = find("copy");
    const screens = find("screens");
    if (!stage || !loom || !doorway || !video || !desk || !copy || !screens) return;

    const header = document.querySelector<HTMLElement>("body > header");
    const wide = window.matchMedia(WIDE_LAYOUT);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let needsMeasure = true;
    let pinned = false;
    let sectionTop = 0;
    let distance = 1;
    // -1 forces a repaint; -2 means the static (unpinned) state is applied.
    let lastProgress = -1;
    let scene = "";

    // ---- Video scrubbing -------------------------------------------------
    // The clip stays paused. Scroll only updates `targetPosition`; at most one
    // seek is in flight, and when it lands the latest target is applied, so
    // fast direction changes never queue stale seeks.
    //
    // The file is fetched once and played from an in-memory Blob. Scrubbing
    // needs the whole clip anyway, and a Blob is seekable everywhere, whereas
    // Workers static assets answer Range requests with a full 200, which
    // Safari will not seek through.
    const source = video.dataset.src;
    let videoState: VideoState = "idle";
    let targetPosition = 0;
    let objectUrl = "";
    let request: AbortController | null = null;
    section.dataset.video = videoState;

    function setVideoState(next: VideoState) {
      if (videoState === next) return;
      videoState = next;
      section!.dataset.video = next;
      lastProgress = -1;
      schedule();
    }

    function seek() {
      if (videoState === "idle" || videoState === "unavailable") return;
      // Metadata provides the duration and makes currentTime seekable.
      if (video!.readyState < 1 || video!.seeking || !Number.isFinite(video!.duration)) return;
      const time = videoTime(targetPosition, video!.duration);
      if (Math.abs(video!.currentTime - time) < VIDEO_FRAME_SECONDS / 4) return;
      video!.currentTime = time;
    }

    function frameAvailable() {
      if (video!.readyState >= 2) setVideoState("ready");
      seek();
    }

    function videoFailed() {
      setVideoState("unavailable");
    }

    async function loadVideo() {
      if (videoState !== "idle") return;
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (!source || connection?.saveData) {
        setVideoState("unavailable");
        return;
      }
      setVideoState("loading");
      const { signal } = (request = new AbortController());
      try {
        const response = await fetch(source, { signal, priority: "low" });
        if (!response.ok) throw new Error(`${response.status}`);
        const bytes = await response.arrayBuffer();
        if (signal.aborted) return;
        objectUrl = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
        video!.muted = true;
        video!.src = objectUrl;
        video!.load();
      } catch {
        // Slow or missing media: the doorway still keeps covering the scene.
        if (!signal.aborted) setVideoState("unavailable");
      }
    }

    /** Keep the clip off the critical path: fetch it after the poster. */
    function scheduleVideo() {
      if (videoState !== "idle") return;
      if (loom!.complete) loadVideo();
      else {
        loom!.addEventListener("load", loadVideo, { once: true });
        loom!.addEventListener("error", loadVideo, { once: true });
      }
    }

    // ---- Painting --------------------------------------------------------
    function paint(progress: number) {
      const state = openingState(progress);
      if (state.scene !== scene) {
        scene = state.scene;
        section!.dataset.scene = scene;
      }
      const loomActive = scene === "loom" || scene === "cut";
      loom!.style.transform = loomActive
        ? `translate3d(${state.loomShift.toFixed(3)}%, 0, 0) scale(${state.loomScale.toFixed(4)})`
        : "";
      loom!.style.clipPath = loomActive && state.loomClipped ? LOOM_UPRIGHT_CLIP : "";
      loom!.style.filter =
        loomActive && state.loomBlur > 0.01 ? `blur(${state.loomBlur.toFixed(2)}px)` : "";
      // Without the clip, a slow push on the still stands in for the move.
      doorway!.style.transform =
        scene === "room" && videoState !== "ready"
          ? `scale(${(1 + STILL_PUSH * state.video).toFixed(4)})`
          : "";
      desk!.style.transform = `scale(${state.deskScale.toFixed(4)})`;
      stage!.style.setProperty("--opening-copy", state.copy.toFixed(3));
      screens!.style.opacity = state.screens.toFixed(3);
      // Links leave the tab order whenever their scene is not on screen. The
      // copy only overlays (and fades from) the image in the wide layout.
      copy!.inert = wide.matches && state.copy < 0.05;
      screens!.inert = state.screens < 0.5;
      targetPosition = state.video;
      seek();
    }

    /** The static hero: reduced motion, or a browser without the pinned CSS. */
    function reset() {
      scene = "";
      delete section!.dataset.scene;
      loom!.style.transform = "";
      loom!.style.clipPath = "";
      loom!.style.filter = "";
      doorway!.style.transform = "";
      desk!.style.transform = "";
      stage!.style.removeProperty("--opening-copy");
      screens!.style.opacity = "";
      copy!.inert = false;
      screens!.inert = true;
    }

    function measure() {
      needsMeasure = false;
      pinned = !reducedMotion.matches && getComputedStyle(stage!).position === "sticky";
      // Layout is read here, on activation and resize, never in the scroll loop.
      sectionTop = section!.getBoundingClientRect().top + window.scrollY;
      distance = Math.max(1, section!.offsetHeight - stage!.offsetHeight);
      lastProgress = -1;
      if (pinned) scheduleVideo();
    }

    function tick() {
      frame = 0;
      if (needsMeasure) measure();
      if (!pinned) {
        if (lastProgress !== -2) reset();
        lastProgress = -2;
        return;
      }
      const progress = clamp((window.scrollY - sectionTop) / distance);
      if (progress === lastProgress) return;
      lastProgress = progress;
      paint(progress);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function resize() {
      needsMeasure = true;
      schedule();
    }

    tick();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("pageshow", resize);
    wide.addEventListener("change", resize);
    reducedMotion.addEventListener("change", resize);
    video.addEventListener("loadedmetadata", seek);
    video.addEventListener("loadeddata", frameAvailable);
    video.addEventListener("seeked", frameAvailable);
    video.addEventListener("error", videoFailed);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    observer?.observe(section);
    if (header) observer?.observe(header);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pageshow", resize);
      wide.removeEventListener("change", resize);
      reducedMotion.removeEventListener("change", resize);
      video.removeEventListener("loadedmetadata", seek);
      video.removeEventListener("loadeddata", frameAvailable);
      video.removeEventListener("seeked", frameAvailable);
      video.removeEventListener("error", videoFailed);
      loom.removeEventListener("load", loadVideo);
      loom.removeEventListener("error", loadVideo);
      request?.abort();
      if (objectUrl) {
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(objectUrl);
      }
      reset();
      delete section.dataset.video;
    };
  }, []);

  return (
    <section ref={ref} className="opening" aria-label="Introduction">
      {children}
    </section>
  );
}
