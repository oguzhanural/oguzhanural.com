"use client";
import { followContact } from "./follow-contact";
import { soundtrack } from "./score";
import { useState, useEffect, useRef } from "react";
export default function Ocean() {
  const canvas = useRef<HTMLCanvasElement>(null),
    label = useRef<HTMLSpanElement>(null);
  const audio = useRef<ReturnType<typeof soundtrack> | null>(null);
  const [paused, pause] = useState(false),
    [sound, toggle] = useState(false);
  useEffect(followContact, []);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined,
      version = 0;
    function sync() {
      dispose?.();
      dispose = undefined;
      const id = ++version;
      if (!paused && !query.matches)
        void import("./sea")
          .then(({ start }) => {
            if (version === id && canvas.current && label.current)
              dispose = start(canvas.current, label.current);
          })
          .catch(() => {
            /* Static SVG remains visible. */
          });
    }
    sync();
    query.addEventListener("change", sync);
    return () => {
      version++;
      dispose?.();
      query.removeEventListener("change", sync);
    };
  }, [paused]);
  useEffect(() => {
    const track = soundtrack(toggle);
    audio.current = track;
    return () => {
      track.dispose();
      audio.current = null;
    };
  }, []);
  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="ocean" />
      <svg className="still" viewBox="0 0 1000 300" aria-hidden="true">
        {Array.from({ length: 34 }, (_, i) => (
          <path
            key={i}
            d={`M0 ${80 + i * 5} Q240 ${i * 9 - 40} 500 ${120 + i * 3} T1000 ${i * 8 + 70}`}
          />
        ))}
      </svg>
      <div className="effects" aria-hidden="true">
        <canvas className="weather" />
        <div className="optic">
          <i />
        </div>
        <svg className="glider" viewBox="0 0 500 420">
          <path fill="#a9dbe5" d="M0 30 490 392 190 198Z" />
          <path fill="#507287" d="M190 198 490 392 102 306Z" />
          <path fill="#cdeaf1" d="M102 306 490 392 4 380Z" />
          <path fill="#7297a8" d="M102 306 190 198 142 300Z" />
        </svg>
      </div>
      <div className="controls">
        <span ref={label} />
        <button onClick={() => audio.current?.toggle()} aria-pressed={sound}>
          Sound {sound ? "on" : "off"}
        </button>
        <button onClick={() => pause(!paused)}>
          {paused ? "Play" : "Pause"} motion
        </button>
      </div>
    </>
  );
}
