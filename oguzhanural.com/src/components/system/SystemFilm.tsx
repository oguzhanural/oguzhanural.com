"use client";

import { useEffect, useRef, useState } from "react";

export default function SystemFilm() {
  const screen = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const stage = screen.current!;
    const root = stage.parentElement!;
    const canvas = stage.querySelector("canvas")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined,
      generation = 0;

    function sync() {
      dispose?.();
      dispose = undefined;
      const token = ++generation;
      if (motion.matches || paused) return;
      void import("./render")
        .then(({ render }) => {
          if (token !== generation) return;
          dispose = render(canvas, root);
          root.classList.toggle("static-film", !dispose);
        })
        .catch(() => {
          if (token === generation) root.classList.add("static-film");
        });
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      generation++;
      dispose?.();
      motion.removeEventListener("change", sync);
    };
  }, [paused]);

  useEffect(() => {
    const root = screen.current!.parentElement!;
    function openTopic() {
      const topic = document.getElementById(location.hash.slice(1));
      if (topic instanceof HTMLDetailsElement && root.contains(topic)) {
        topic.open = true;
        topic.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
    openTopic();
    window.addEventListener("hashchange", openTopic);
    return () => window.removeEventListener("hashchange", openTopic);
  }, []);
  return (
    <div className="system-screen" ref={screen}>
      <canvas aria-hidden="true" />
      <button
        type="button"
        className="system-toggle"
        onClick={() => setPaused((v) => !v)}
        aria-pressed={paused}
      >
        {paused ? "Play motion" : "Pause motion"}
      </button>
    </div>
  );
}
