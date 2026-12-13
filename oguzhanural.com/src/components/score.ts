import cues from "@/content/moonlight.json";
// Spectral attacks measured in centiseconds from the local MP3, followed by MIDI pitches.
export function soundtrack(report: (on: boolean) => void) {
  const stage = document.querySelector<HTMLElement>("[data-scene='8']")!;
  const contact = document.getElementById("contact")!;
  const keys = document.querySelectorAll<HTMLElement>(".keys i");
  let ctx: AudioContext | undefined, sea: GainNode, piano: GainNode;
  let inside = false,
    ocean = false,
    muted = false,
    finished = false,
    timer = 0;
  let source: AudioBufferSourceNode | undefined;
  let recording: Promise<AudioBuffer> | undefined;
  let pending = false;
  function init() {
    if (ctx || !window.AudioContext) return;
    const audio = (ctx = new AudioContext());
    sea = audio.createGain();
    sea.gain.value = 0;
    sea.connect(audio.destination);
    piano = audio.createGain();
    piano.gain.value = 0;
    piano.connect(audio.destination);
    const noise = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      swell = audio.createOscillator(),
      depth = audio.createGain();
    const buffer = audio.createBuffer(
      1,
      audio.sampleRate * 4,
      audio.sampleRate,
    );
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    noise.loop = true;
    filter.frequency.value = 580;
    const wave = audio.createGain();
    wave.gain.value = 0.055;
    swell.frequency.value = 0.12;
    depth.gain.value = 0.035;
    swell.connect(depth).connect(wave.gain);
    noise.connect(filter).connect(wave).connect(sea);
    noise.start();
    swell.start();
    audio.onstatechange = sync;
  }
  function stop() {
    if (source) {
      source.onended = null;
      source.stop();
      source = undefined;
    }
    cancelAnimationFrame(timer);
    keys.forEach((k) => k.classList.remove("played"));
  }
  async function playRecording(audio: AudioContext) {
    if (pending || source || finished) return;
    pending = true;
    try {
      recording ??= fetch("/moonlight.mp3", { signal: events.signal })
        .then((r) => {
          if (!r.ok) throw Error("Recording unavailable");
          return r.arrayBuffer();
        })
        .then((data) => audio.decodeAudioData(data));
      const buffer = await recording;
      if (
        !inside ||
        muted ||
        events.signal.aborted ||
        audio.state !== "running"
      )
        return;
      const node = audio.createBufferSource();
      source = node;
      node.buffer = buffer;
      node.connect(piano);
      const start = audio.currentTime;
      let previous = -1;
      function draw() {
        const time = (audio.currentTime - start) * 100;
        // Fold outlying octaves into the two displayed octaves.
        const current = cues.findLastIndex((c) => c[0] <= time);
        if (current !== previous) {
          previous = current;
          const pitches =
            cues[current]
              ?.slice(1)
              .map((n) => (n < 48 ? n + 12 : n > 72 ? n - 12 : n)) ?? [];
          keys.forEach((k) =>
            k.classList.toggle(
              "played",
              pitches.includes(Number(k.dataset.midi)),
            ),
          );
        }
        timer = requestAnimationFrame(draw);
      }
      node.onended = () => {
        finished = true;
        source = undefined;
        stop();
        report(false);
      };
      node.start(start, 0, 60);
      draw();
    } catch {
      recording = undefined;
      finished = true;
      if (!events.signal.aborted) report(false);
    } finally {
      pending = false;
    }
  }
  function sync() {
    const ready = ctx?.state === "running" && !muted;
    const play = ready && inside && !finished;
    const surf = ready && !inside && ocean;
    report(Boolean(play || surf));
    if (!ctx) return;
    sea.gain.setTargetAtTime(surf ? 1 : 0, ctx.currentTime, 0.045);
    piano.gain.setTargetAtTime(play ? 0.85 : 0, ctx.currentTime, 0.055);
    if (play) void playRecording(ctx);
    else stop();
  }
  function unlock() {
    if (muted) return;
    init();
    if (ctx?.state === "suspended") void ctx.resume().catch(() => {});
  }
  function scroll() {
    const h = innerHeight;
    const start = stage.getBoundingClientRect().top,
      end = contact.getBoundingClientRect().top;
    const active = start < h * 0.52 && (inside || end > 0);
    const fade = Math.min(
      1,
      Math.max(0, (h * 0.85 - start) / (0.5 * h)),
      Math.max(0, (end - 0.45 * h) / (0.45 * h)),
    );
    stage.style.setProperty("--piano", String(fade));
    if (active === inside) return;
    inside = active;
    finished = false;
    if (active) unlock();
    sync();
  }
  const events = new AbortController(),
    options = { signal: events.signal };
  for (const name of ["pointerdown", "keydown", "touchend"])
    window.addEventListener(name, unlock, options);
  window.addEventListener("scroll", scroll, options);
  window.addEventListener("resize", scroll, options);
  const observer = new ResizeObserver(scroll);
  observer.observe(document.body);
  scroll();
  return {
    toggle() {
      if (ctx?.state === "running" && !muted && (inside ? !finished : ocean)) {
        muted = true;
        ocean = false;
      } else {
        muted = false;
        if (!inside) ocean = true;
        finished = false;
        unlock();
      }
      sync();
    },
    dispose() {
      stop();
      observer.disconnect();
      events.abort();
      if (ctx) {
        ctx.onstatechange = null;
        void ctx.close();
      }
    },
  };
}
