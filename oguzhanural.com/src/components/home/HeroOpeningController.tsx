"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  clamp,
  follow,
  LOOM_UPRIGHT_CLIP,
  openingState,
  STILL_PUSH,
  VIDEO_FRAME_SECONDS,
  videoTime,
} from "./hero-opening";

/** Must match the wide-layout media query in globals.css. */
const WIDE_LAYOUT = "(min-width: 48rem) and (min-aspect-ratio: 7/5)";

type VideoState = "idle" | "loading" | "ready" | "unavailable";

/**
 * Drives the opening stage from native scroll. The layout (sticky stage,
 * section height) is entirely CSS, so hydrating late, restoring a scroll
 * position or following a deep link never moves the page; this controller
 * only paints the scene for the current scroll position. Scrolling stays
 * native: scroll progress is the target, and the rendered progress follows it
 * with a short, bounded ease while the pinned scene is on screen. All
 * per-frame work is direct style writes inside one requestAnimationFrame,
 * never React state.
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
    let scene = "";
    // Scroll position is the target; `rendered` is what is on screen.
    let rendered = 0;
    let lastTick = 0;
    // Skip the ease: first paint, layout changes, history and anchor jumps.
    let syncNext = true;
    let repaint = true;
    let isStatic = false;
    let behaviorTimer = 0;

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
      repaint = true;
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
      // Both displays wake from the same two values, so scrolling back up
      // puts them to sleep again.
      desk!.style.setProperty("--opening-wake", state.wake.toFixed(3));
      desk!.style.setProperty("--opening-wake-ui", state.screens.toFixed(3));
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
      desk!.style.removeProperty("--opening-wake");
      desk!.style.removeProperty("--opening-wake-ui");
      stage!.style.removeProperty("--opening-copy");
      copy!.inert = false;
      screens!.inert = true;
    }

    function measure() {
      needsMeasure = false;
      pinned = !reducedMotion.matches && getComputedStyle(stage!).position === "sticky";
      // Layout is read here, on activation and resize, never in the scroll loop.
      sectionTop = section!.getBoundingClientRect().top + window.scrollY;
      distance = Math.max(1, section!.offsetHeight - stage!.offsetHeight);
      syncNext = true;
      repaint = true;
      if (pinned) scheduleVideo();
    }

    function tick(now: number) {
      frame = 0;
      if (needsMeasure) measure();
      if (!pinned) {
        if (!isStatic) reset();
        isStatic = true;
        return;
      }
      isStatic = false;
      const raw = (window.scrollY - sectionTop) / distance;
      const target = clamp(raw);
      const previous = rendered;
      // Ease only while the pinned scene is on screen. Above it, past it, and
      // after any discontinuity, the rendered progress is the scroll position.
      if (syncNext || raw <= 0 || raw >= 1) rendered = target;
      else {
        const elapsed = now - lastTick;
        // The loop idles between gestures; treat a long gap as one frame.
        rendered = follow(rendered, target, elapsed > 100 ? 1000 / 60 : elapsed);
      }
      syncNext = false;
      lastTick = now;
      if (repaint || rendered !== previous) {
        repaint = false;
        paint(rendered);
      }
      if (rendered !== target) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function resize() {
      needsMeasure = true;
      schedule();
    }

    /** History moves and hash changes land where they land, without easing. */
    function sync() {
      syncNext = true;
      schedule();
    }

    function restoreScrollBehavior() {
      window.clearTimeout(behaviorTimer);
      window.removeEventListener("scroll", restoreScrollBehavior);
      document.documentElement.style.scrollBehavior = "";
    }

    /**
     * Same-page links (View work, the header's Work and Contact, the screen
     * links) would smooth-scroll through the whole sequence. When a jump
     * crosses the pinned stage, make that one navigation instant instead; the
     * browser still handles the hash, history and focus natively.
     */
    function bypassSequence(event: MouseEvent) {
      if (!pinned || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      const destination = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      if (url.hash && !destination) return;
      const to = destination ? destination.getBoundingClientRect().top + window.scrollY : 0;
      if (Math.min(window.scrollY, to) >= sectionTop + distance) return;
      restoreScrollBehavior();
      document.documentElement.style.scrollBehavior = "auto";
      window.addEventListener("scroll", restoreScrollBehavior, { once: true, passive: true });
      behaviorTimer = window.setTimeout(restoreScrollBehavior, 1000);
      sync();
    }

    tick(performance.now());
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("pageshow", resize);
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    document.addEventListener("click", bypassSequence, true);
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
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
      document.removeEventListener("click", bypassSequence, true);
      restoreScrollBehavior();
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
