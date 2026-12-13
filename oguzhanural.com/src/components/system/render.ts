import * as T from "three";
import { createFigure } from "./figure";
import { chapterOffset } from "../chapter-offset";

const ease = (x: number) => T.MathUtils.smoothstep(x, 0, 1);
const mix = T.MathUtils.lerp;

// An atlas of falling glyphs shared by three planes at different depths.
function rain(scene: T.Scene) {
  const sheet = document.createElement("canvas");
  sheet.width = 1024;
  sheet.height = 1024;
  const ctx = sheet.getContext("2d")!;
  const alphabet = Array.from("ｱｲｳｴｵｶｷｸｹｺｻｼﾂﾃﾅﾐﾗﾘﾛﾜﾝ0123456789{}<>");
  ctx.font = "17px monospace";
  ctx.textAlign = "center";
  for (let col = 0; col < 48; col++) {
    const start = Math.floor(Math.random() * 48);
    const size = 7 + Math.random() * 27;
    for (let i = 0; i < size; i++) {
      ctx.fillStyle = i === 0 ? "#d8fff1" : "#57eeb0";
      ctx.globalAlpha = (1 - i / size) ** 2;
      ctx.fillText(
        alphabet[Math.floor(Math.random() * alphabet.length)],
        ((col + 0.5) * 1024) / 48,
        (((start + 48 - i) % 48) * 1024) / 48 + 17,
      );
    }
  }
  const layers = [-9, -5, -2.8].map((z, i) => {
    const texture = new T.CanvasTexture(sheet);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(4 - i * 0.66, 1.8 - i * 0.26);
    const material = new T.MeshBasicMaterial({
      map: texture,
      opacity: 0.44 + i * 0.1,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    const plane = new T.Mesh(new T.PlaneGeometry(48, 20), material);
    plane.position.set(0, 0, z);
    plane.renderOrder = -4 + i;
    scene.add(plane);
    return texture;
  });
  return layers;
}

// A data pulse with a tapered trail and successive wavefronts.
function pulse(index: number) {
  const group = new T.Group();
  const material = new T.MeshBasicMaterial({
    color: 0x9cffe0,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const ring = new T.TorusGeometry(0.09, 0.007, 8, 44);
  for (let j = 0; j < 4; j++) {
    const wave = new T.Mesh(ring, material);
    wave.position.z = 0.115 * j;
    wave.scale.setScalar(1 + 0.18 * j);
    group.add(wave);
  }
  const core = new T.Mesh(new T.IcosahedronGeometry(0.07, 1), material);
  group.add(core);
  for (let i = 0; i < 6; i++) {
    const trail = new T.Mesh(new T.ConeGeometry(0.005, 1.78, 5), material);
    const a = (i * Math.PI) / 3;
    trail.rotation.x = Math.PI / 2;
    trail.position.set(0.08 * Math.cos(a), 0.08 * Math.sin(a), 1.23);
    group.add(trail);
  }
  // In camera coordinates the pulse stays in the frame even on tall phones.
  // The figure and rain remain in world coordinates, so the orbit still has parallax.
  function move(
    progress: number,
    camera: T.PerspectiveCamera,
    compact: boolean,
    shift: number,
  ) {
    const f = progress - index;
    group.visible = f > 0 && f < 1.42;
    if (!group.visible) return;
    const travel = ease(f / 1.35);
    const path = ease(f / 0.87);
    const depth = 1.18 + 5.92 * travel;
    const frameHeight =
      2 * depth * Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    const lead = [0.71, 0.5, 0.79][index];
    const exit = (compact ? [0.83, 0.18, 0.88] : [0.875, 0.14, 0.89])[index];
    const x = mix(lead, exit, path) + 0.045 * Math.sin(Math.PI * path);
    const y = (compact ? 0.23 : 0.48) + 0.06 * Math.cos(Math.PI * path + index);
    group.position.set(
      (x - 0.5 - shift) * frameHeight * camera.aspect,
      ((compact ? 0.23 : 0.5) - y) * frameHeight,
      -depth,
    );
    group.quaternion.setFromUnitVectors(
      forward,
      direction
        .set(-group.position.x + 0.14, -group.position.y + 0.05, depth)
        .normalize(),
    );
    group.rotateZ(travel * 3);
    const radius = compact ? Math.min(0.52, camera.aspect * 0.69) : 1;
    group.scale.set(radius, radius, Math.min(1, depth * 0.34));
    material.opacity = ease(f / 0.2) * (1 - ease((f - 0.96) / 0.4));
  }
  const forward = new T.Vector3(0, 0, 1);
  const direction = new T.Vector3();
  return { group, move };
}

export function render(canvas: HTMLCanvasElement, root: HTMLElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(37, 1, 0.08, 60);
  const figure = createFigure();
  const layers = rain(scene);
  const pulses = [0, 1, 2].map(pulse);
  scene.add(figure.root, camera);
  camera.add(...pulses.map((p) => p.group));
  const chapters = Array.from(
    root.querySelectorAll<HTMLElement>(".system-intro,.system-shot"),
  );
  const articles = chapters.slice(1).map((el) => el.querySelector("article")!);
  let width = 0,
    height = 0,
    compact = false,
    dirty = true,
    progress = 0,
    visible = true,
    frame = 0,
    last = 0;
  function invalidate() {
    dirty = true;
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    compact = width <= 850 || width <= height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.25 : 1.65));
    renderer.setSize(width, height, false);
    dirty = true;
  }
  function measure() {
    const offsets = chapters.map((el) => {
      const rect = el.getBoundingClientRect();
      return chapterOffset(rect.top, rect.bottom, height);
    });
    progress = 0;
    for (let i = 1; i < offsets.length; i++) {
      progress += T.MathUtils.clamp(
        -offsets[i - 1] / (offsets[i] - offsets[i - 1]),
        0,
        1,
      );
      const offset = T.MathUtils.clamp(offsets[i] / height, -1, 1);
      const side = i === 2 ? 1 : -1;
      const style = articles[i - 1].style;
      style.setProperty("--dx", side * offset * (compact ? 3 : 10) + "vw");
      style.setProperty("--tilt", side * offset * (compact ? 6 : 22) + "deg");
      style.setProperty("--dz", -Math.abs(offset) * 180 + "px");
    }
    dirty = false;
  }
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (!visible || document.hidden || !width || !height) return;
    if (!dirty && now - last < (compact ? 32 : 16)) return;
    last = now;
    if (dirty) measure();
    const t = now * 0.001;
    const shot = Math.min(2, Math.floor(progress));
    const f = progress - shot;
    const blend = ease((f - 0.07) / 0.77);
    const tween = (stops: number[]) => mix(stops[shot], stops[shot + 1], blend);
    const arc = Math.sin(Math.PI * blend);

    const lean = tween([0, -0.76, 0.87, -0.56]);

    const x = tween([0.18, 1.85, -1.4, 2.4]);
    const distance = tween([5.85, 5.85, 5.68, 5.75]) - 0.8 * arc;
    camera.position.set(
      x,
      tween([0.42, 0.07, 0.78, -0.21]) + 0.35 * arc,
      distance,
    );
    camera.lookAt(0, -0.26, 0);
    // Keep the focal point on the opposite side from each HTML panel.
    const shift = compact ? 0 : tween([0.238, 0.235, -0.235, 0.235]);
    camera.setViewOffset(
      width,
      height,
      -shift * width,
      compact ? height * 0.27 : 0,
      width,
      height,
    );
    figure.root.scale.setScalar(
      compact ? Math.min(0.5, (width / height) * 1.03) : 1,
    );
    figure.pose(progress, lean, t);
    if (compact) camera.lookAt(0, -0.1, 0);
    pulses.forEach((p) => {
      p.move(progress, camera, compact, shift);
    });
    layers.forEach((tex, i) => {
      tex.offset.y = t * (0.032 + i * 0.026) + progress * 0.13;
      tex.offset.x = 0.19 * i + 0.08 * progress;
    });
    renderer.render(scene, camera);
  }
  const observer = new ResizeObserver((entries) => {
    if (entries.some((e) => e.target === canvas)) resize();
    invalidate();
  });
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    invalidate();
  });
  root.classList.add("playing");
  resize();
  observer.observe(canvas);
  chapters.forEach((el) => observer.observe(el));
  viewport.observe(canvas);
  window.addEventListener("scroll", invalidate, { passive: true });
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", invalidate);
    observer.disconnect();
    viewport.disconnect();
    root.classList.remove("playing");
    const resources = new Set<T.BufferGeometry | T.Material | T.Texture>(
      layers,
    );
    scene.traverse((obj) => {
      if (obj instanceof T.Mesh || obj instanceof T.LineSegments) {
        resources.add(obj.geometry);
        resources.add(obj.material);
      }
    });
    resources.forEach((item) => item.dispose());
    renderer.dispose();
  };
}
