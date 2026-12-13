const clamp = (x: number) => Math.max(0, Math.min(1, x));
const blend = (a: number, b: number, f: number) => a + (b - a) * f;
const curve = (x: number) => {
  const f = clamp(x);
  return f * f * (3 - 2 * f);
};
type Point = [number, number];

// Sample the actual heading rather than dissolving a rectangular bounding box.
function lettering(el: HTMLElement): Point[] {
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d")!;
  const css = getComputedStyle(el);
  c.width = el.offsetWidth;
  c.height = el.offsetHeight;
  ctx.font = css.fontWeight + " " + css.fontSize + " " + css.fontFamily;
  ctx.letterSpacing = css.letterSpacing;
  ctx.textBaseline = "middle";
  const line = parseFloat(css.lineHeight);
  const words = (el.textContent || "").split(" ");
  let text = "",
    y = line / 2;
  function print() {
    ctx.fillText(
      text,
      css.textAlign === "center"
        ? (c.width - ctx.measureText(text).width) / 2
        : 0,
      y,
    );
    y += line;
  }
  for (const word of words) {
    const next = text ? text + " " + word : word;
    if (text && ctx.measureText(next).width > c.width) {
      print();
      text = word;
    } else text = next;
  }
  print();
  const data = ctx.getImageData(0, 0, c.width, c.height).data,
    points: Point[] = [];
  for (let j = 0; j < c.height; j += 2)
    for (let i = 0; i < c.width; i += 2) {
      if (data[(j * c.width + i) * 4 + 3] > 100) points.push([i, j]);
    }
  return points.length ? points : [[0, 0]];
}
export function choreograph(sections: HTMLElement[]) {
  const root = document.querySelector<HTMLElement>(".effects")!;
  const canvas = root.querySelector("canvas")!,
    ctx = canvas.getContext("2d")!;
  const optic = root.querySelector<HTMLElement>(".optic")!,
    plane = root.querySelector<SVGElement>(".glider")!;
  const from = sections[1].querySelector("h2")!,
    to = sections[2].querySelector("h3")!;
  const rows = Array.from(sections[4].children) as HTMLElement[];
  let source: Point[] = [],
    dest: Point[] = [],
    previous = 0;
  const styled = new Set<HTMLElement>();
  function set(el: HTMLElement, name: string, value: number | string) {
    styled.add(el);
    if (name === "--visible")
      el.style.pointerEvents = Number(value) < 0.4 ? "none" : "";
    el.style.setProperty(name, String(value));
  }
  function resize() {
    previous = -1;
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    source = lettering(from);
    dest = lettering(to);
  }
  function update(dist: number[]) {
    let s = 0;
    for (let i = 1; i < dist.length; i++)
      s += clamp(-dist[i - 1] / (dist[i] - dist[i - 1]));
    if (s === previous) return;
    previous = s;
    const w = innerWidth,
      h = innerHeight;
    // Hold the outgoing and incoming typography in the same viewport during assembly.
    for (let i = 1; i <= 5; i++) {
      const lock = curve((0.94 - Math.abs(i - s)) / 0.48);
      set(sections[i], "--hold", -dist[i] * lock + "px");
    }
    const rain = clamp(s - 1),
      wind = clamp(s - 2),
      fold = clamp(s - 4);
    set(sections[1], "--visible", 1 - curve((rain - 0.09) / 0.28));
    set(
      sections[2],
      "--visible",
      curve((rain - 0.68) / 0.22) * (1 - curve((wind - 0.09) / 0.32)),
    );
    set(
      sections[3],
      "--visible",
      curve((wind - 0.45) / 0.4) * (1 - curve((s - 3.28) / 0.32)),
    );
    set(sections[4], "--visible", curve((s - 3.46) / 0.35));
    set(
      sections[5],
      "--visible",
      curve((fold - 0.58) / 0.35) * (1 - curve((s - 5.23) / 0.49)),
    );
    set(sections[2], "--gust", curve(wind / 0.52) * 94 + "vw");
    ctx.clearRect(0, 0, w, h);
    if (s > 1.05 && s < 2.87) {
      const blowing = s >= 2;
      const t = blowing ? wind : rain;
      const a = from.getBoundingClientRect(),
        b = to.getBoundingClientRect();
      ctx.fillStyle = "#c5f5ff";
      const count = w < 700 ? 1150 : 3200;
      for (let i = 0; i < count; i++) {
        const seed = (i * 0.61803399) % 1;
        const [x, y] = source[(i * 397) % source.length],
          [dx, dy] = dest[(i * 733) % dest.length];
        const f = curve((t - 0.08 - seed * 0.19) / 0.56);
        let px = b.left + dx - curve(wind / 0.52) * 0.94 * w,
          py = b.top + dy;
        if (blowing) {
          px += f * w * 1.45;
          py += Math.sin(f * 6 + seed * 41) * h * 0.19 * f;
        } else {
          const line = i % 3 === 0;
          const start = line ? w * (0.755 + 0.04 * Math.sin(i)) : a.left + x;
          px =
            blend(start, px, f) +
            Math.sin(f * Math.PI) * w * (seed - 0.5) * 0.53;
          py =
            blend(line ? h * (0.2 + 0.6 * seed) : a.top + y, py, f * f) -
            Math.sin(f * Math.PI) * h * 0.19;
        }
        ctx.globalAlpha =
          curve((t - 0.05) / 0.17) *
          (1 - curve((t - 0.68) / 0.18)) *
          (0.38 + 0.62 * seed);
        const streak = 12 * Math.sin(Math.PI * f);
        ctx.fillRect(
          px,
          py,
          blowing ? 2 + streak : 2,
          blowing ? 2 : 2 + streak,
        );
      }
    }
    const lens = curve((s - 3.04) / 0.83);
    optic.style.opacity = String(
      curve((s - 2.49) / 0.37) * (1 - curve((fold - 0.03) / 0.49)),
    );
    optic.style.transform =
      "translate(-50%,-50%) translateX(" +
      (w > 760 ? -0.25 : 0) * w * (1 - lens) +
      "px) scale(" +
      (1 - 0.18 * lens - 0.68 * fold) +
      ")";
    optic.style.setProperty("--lens", String(lens));
    rows.forEach((row, i) => {
      const k = curve((fold - 0.045 * i) / 0.38);
      set(row, "--gather", k);
      set(
        row,
        "--sink",
        k *
          (sections[4].offsetHeight * 0.53 -
            row.offsetTop -
            row.offsetHeight / 2) +
          "px",
      );
    });
    const flight = curve((fold - 0.24) / 0.68);
    const lift = curve((s - 5.08) / 0.75);
    plane.style.opacity = String(
      curve((fold - 0.22) / 0.3) * (1 - lift) * (0.96 - 0.67 * flight),
    );
    plane.style.transform =
      "translate(-50%,-50%) translate(" +
      (flight * 0.35 - 0.16) * w +
      "px," +
      ((flight - 0.5) * h * 0.46 - lift * h * 0.55) +
      "px) rotate(" +
      (38 - 52 * flight - 60 * lift) +
      "deg) scale(" +
      (0.08 + flight * 0.94 + lift) +
      ")";
  }
  return {
    resize,
    update,
    dispose() {
      for (const el of styled)
        for (const key of [
          "pointer-events",
          "--hold",
          "--visible",
          "--gust",
          "--gather",
          "--sink",
        ])
          el.style.removeProperty(key);
      optic.removeAttribute("style");
      plane.removeAttribute("style");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
