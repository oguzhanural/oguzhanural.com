import { chapterOffset } from "./chapter-offset";
import { choreograph } from "./weather";
import * as T from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { binary, names } from "@/content/ocean";

const vertexShader = `
uniform float time,scene,aspect,dpr,choice;
uniform vec2 cursor;
uniform float falls;
uniform vec2 crests[5];
varying float digit,light;
vec2 shape(float s,float u,float v,float t){
 float a=u*6.283185;
 float r=.18+.1*v;
 if(s<1. || s>8.){
 float x=(u-.5)*(2.2+v*1.4);
 float y=-.18-v*v*1.14;
 float w=.12*sin(x*4.+v*6.+t)+.08*cos(7.*x-10.*v-t)+.037*sin(13.*x+v*17.+t);
 y+=w*(.32+v)*(s>8.?.45:1.);
 if(s<1.){
 for(int i=0;i<5;i++){
 float dx=x-crests[i].x;
 float plume=crests[i].y*exp(-dx*dx*24.-v*v*6.);
 y+=plume*(.73+.13*sin(u*98.+t*4.)+.08*cos(v*92.+t));
 }
 }
 float d=distance(cursor,vec2(x,y));
 return vec2(x,y+.055*exp(-7.*d)*sin(d*25.-t*4.));
 }
 vec2 q=vec2(u,v)-.5;
 if(s<2.) return vec2(.25*sin(a+t*.3)+q.y*.22,q.x*1.65);
 if(s<6.) return vec2(q.x*1.2,fract(v+t*.045+.16*sin(91.*u))*2.2-1.1);
 if(s<7.)return vec2(q.x, q.y*.65+.28*abs(q.x)+.05*sin(a+t));
 if(s<8.)return vec2(q.x, q.y*sin(22.*a)*exp(-12.*q.x*q.x)*cos(a+t));
 return q;
}
void main(){
 float u=position.x,v=position.y;
 float s=floor(scene),f=smoothstep(0.,1.,fract(scene));
 float sea=1.-smoothstep(0.,1.,scene)+smoothstep(8.,9.,scene);
 vec2 p=mix(shape(s,u,v,time),shape(s+1.,u,v,time),f);
 if(aspect>1.1){
 float line=1.-smoothstep(1.,2.,scene);
 float network=1.-smoothstep(0.,1.,abs(scene-3.));
 p.x=mix(mix(p.x*1.9,.55+p.x*.67/aspect,line),p.x,sea);
 p.x=mix(p.x,-.52+p.x*.84/aspect,network);
 }
 else p=mix(vec2(p.x*.9,-.67+p.y*.32),p,sea);
 float veil=smoothstep(1.,1.92,scene)*(1.-smoothstep(5.,6.,scene));
 p=mix(p,vec2(2.1*(u-.5),2.1*(fract(v+sin(u*67.)-time*.06)-.5)),veil);
 digit=position.z;
 light=mix(.32,.12+.69*v,sea);
 float centerFade=smoothstep(.18,.85,length(p*vec2(1.,1.4)));
 light*=mix(1.,.14+.86*centerFade,smoothstep(1.,2.,scene));
 light*=1.-.9*smoothstep(8.,9.,scene);
 if(abs(scene-2.)<.55 && fract(sin(dot(floor(position.xy*17.),vec2(43.,97.)))*987.)<.48)light*=.05;
 light*=1.-.66*veil;
 // Curved lip, accelerating streams and spray at the foot of the falls.
 float column=(u-.5)*2.18;
 float stream=fract(v+.19*sin(u*74.)+time*.31);
 float foam=smoothstep(.72,1.,stream);
 float drop=.88-.38*column*column-2.15*stream*stream;
 float spray=sin(u*189.+v*211.+time*4.);
 vec2 cascade=vec2(column+.014*sin(stream*9.+u*82.)+.068*foam*spray,drop+foam*.14*spray);
 p=mix(p,cascade,falls);
 light=mix(light,.22+.17*cos(u*132.)+.23*foam+.16*(1.-stream),falls);
 gl_Position=vec4(p,0.,1.);
 gl_PointSize=dpr*mix(mix(5.,3.+12.*v,sea),6.+5.*stream,falls);
}`;
const fragmentShader = `
varying float digit,light;
void main(){
 vec2 p=gl_PointCoord-.5;
 float d=abs(length(p*vec2(1.6,1.))-.32);
 if(digit>.5)d=min(abs(p.x),min(length(p-vec2(-.065,-.26)),max(abs(p.y-.31),abs(p.x)-.12)));
 float alpha=(1.-smoothstep(.025,.085,d))*light;
 gl_FragColor=vec4(.52,.86,.9,alpha);
}`;

export function start(canvas: HTMLCanvasElement, label: HTMLElement) {
  const context = canvas.getContext("webgl2", { alpha: true });
  if (!context) return;
  gsap.registerPlugin(ScrollTrigger);
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
  const world = new T.Scene(),
    camera = new T.Camera();
  const mobile = innerWidth < 800;
  const cols = mobile ? 100 : 260,
    rows = mobile ? 55 : 90;
  const bits = names.map(binary);
  const data = [];
  for (let y = 0; y < rows; y++) {
    const line = bits[y % bits.length];
    for (let x = 0; x < cols; x++)
      data.push(x / cols, y / rows, Number(line[x % line.length]));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  const uniforms = {
    time: { value: 0 },
    falls: { value: 0 },
    crests: { value: Array.from({ length: 5 }, () => new T.Vector2()) },
    scene: { value: 0 },
    aspect: { value: 1 },
    dpr: { value: 1 },
    choice: { value: 0 },
    cursor: { value: new T.Vector2(4, 4) },
  };
  const mat = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthTest: false,
  });
  const points = new T.Points(geo, mat);
  points.frustumCulled = false;
  world.add(points);
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>("[data-scene]"),
  );
  const hero = sections[0];
  const footer = document.querySelector<HTMLElement>("footer.atlas")!;
  // const labels = Array.from(hero.querySelectorAll<HTMLElement>(".crests span"));
  const identity = hero.querySelector<HTMLElement>(".identity")!;
  const limit = (v: number) => Math.max(0, Math.min(1, v));
  const positions = [-0.47, 0.46, 0];
  function opening() {
    const rect = hero.getBoundingClientRect();
    const progress = limit(-rect.top / Math.max(1, rect.height - innerHeight));
    const reveal = limit((progress - 0.43) / 0.32);
    hero.style.setProperty("--quote", String(1 - limit(progress / 0.14)));
    hero.style.setProperty("--reveal", String(reveal));
    identity.inert = reveal < 0.95;
    positions.forEach((x, i) => {
      const phase = limit(
        (progress - 0.025 - i * 0.165) / (i === 2 ? 0.36 : 0.245),
      );
      uniforms.crests.value[i].set(
        x,
        Math.sin(Math.PI * phase) * (i === 2 ? 1.28 : 1),
      );
    });
    // Archived five-name choreography.
    /* const jitter = labels.map(() => Math.random() * 0.1 - 0.05);
    labels.forEach((el, i) => {
      const x = [-0.49, 0.47, 0.01, -0.39, 0.36][i] + jitter[i];
      const f = limit((progress - 0.035 - i * 0.113) / 0.205);
      const rise = Math.sin(Math.PI * f);
      uniforms.crests.value[i].set(x, rise);
      el.style.left = 50 + x * 50 + "%";
      el.style.top = 60 - (i % 2 ? 42 : 32) * (1 - (1 - f) ** 3) + "%";
      el.style.opacity = String(limit(rise * 2));
      el.style.scale = String(0.82 + 0.18 * rise);
    });
    */
    const bottom = footer.getBoundingClientRect();
    uniforms.falls.value = limit(
      (innerHeight - bottom.top) / (bottom.height * 0.82),
    );
  }
  canvas.classList.add("ready");
  const effects = choreograph(sections);
  const events = new AbortController();
  const options = { signal: events.signal };
  let target = 0;
  function measure() {
    effects.resize();
    const ratio = Math.min(devicePixelRatio, mobile ? 1.25 : 1.75);
    uniforms.dpr.value = ratio;
    uniforms.aspect.value = innerWidth <= 760 ? 1 : innerWidth / innerHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
  }
  measure();
  window.addEventListener("resize", measure, options);
  const control = ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: update,
    onRefresh: update,
  });
  function update() {
    opening();
    const mid = innerHeight / 2;
    // A tall chapter owns the full interval between its top and bottom stops.
    // During that interval its offset is zero and its content scrolls natively.
    const anchors = sections.map((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      return mid + chapterOffset(top, bottom, innerHeight);
    });
    const values = sections.map((el) => Number(el.dataset.scene));
    sections.forEach((el, i) => {
      if (!i) return;
      const offset = (anchors[i] - mid) / innerHeight;
      el.style.setProperty(
        "--phase",
        String(gsap.utils.clamp(-1, 1, offset * 2)),
      );
      el.style.setProperty(
        "--edge",
        String(gsap.utils.clamp(0, 1, (Math.abs(offset) - 0.16) * 2.6)),
      );
    });
    effects.update(anchors.map((y) => y - mid));
    target = values[0];
    for (let i = 1; i < anchors.length; i++) {
      const f = gsap.utils.clamp(
        0,
        1,
        (mid - anchors[i - 1]) / (anchors[i] - anchors[i - 1]),
      );
      if (f > 0)
        target = gsap.utils.interpolate(
          values[i - 1],
          values[i],
          gsap.utils.clamp(0, 1, (f - 0.2) / 0.6),
        );
    }
  }
  const observer = new ResizeObserver(() => {
    effects.resize();
    ScrollTrigger.refresh();
    update();
  });
  sections.forEach((el) => observer.observe(el));
  document.querySelectorAll(".voyage summary").forEach((el, i) => {
    const select = () => {
      uniforms.choice.value = i;
    };
    el.addEventListener("focus", select, options);
    el.addEventListener("pointerenter", select, options);
  });
  window.addEventListener(
    "pointermove",
    (e) => {
      const x = (e.clientX / innerWidth) * 2 - 1,
        y = 1 - (e.clientY / innerHeight) * 2;
      uniforms.cursor.value.set(x, y);
      let nearest = 0.04;
      label.textContent = "";
      if (target > 0.25) return;
      const t = uniforms.time.value;
      for (let row = 0; row < rows; row++) {
        const v = row / rows;
        const wave =
          0.12 * Math.sin(x * 4 + v * 6 + t) +
          0.08 * Math.cos(7 * x - 10 * v - t) +
          0.037 * Math.sin(13 * x + v * 17 + t);
        let height = -0.18 - v * v * 1.14 + wave * (0.32 + v);
        for (const crest of uniforms.crests.value) {
          height +=
            crest.y *
            Math.exp(-24 * (x - crest.x) ** 2 - 6 * v * v) *
            (0.73 +
              0.13 * Math.sin((x / (2.2 + v * 1.4) + 0.5) * 98 + t * 4) +
              0.08 * Math.cos(v * 92 + t));
        }
        if (Math.abs(height - y) < nearest) {
          nearest = Math.abs(height - y);
          label.textContent = names[row % names.length];
        }
      }
    },
    options,
  );
  window.addEventListener(
    "pointerout",
    (e) => {
      if (!e.relatedTarget) label.textContent = "";
    },
    options,
  );
  window.addEventListener(
    "scroll",
    () => {
      label.textContent = "";
    },
    options,
  );
  update();
  uniforms.scene.value = target;
  let frame = 0,
    last = 0;
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const delta = Math.min(now - last, 60);
    if (document.hidden || delta < (mobile ? 30 : 12)) return;
    last = now;
    uniforms.time.value += delta * 0.00055;
    uniforms.scene.value +=
      (target - uniforms.scene.value) * (1 - Math.exp(-delta * 0.012));
    if (target >= 0.3) label.textContent = "";
    renderer.render(world, camera);
  }
  draw(performance.now());
  return () => {
    identity.inert = false;
    effects.dispose();
    cancelAnimationFrame(frame);
    sections.forEach((el) => {
      el.style.removeProperty("--phase");
      el.style.removeProperty("--edge");
    });
    observer.disconnect();
    events.abort();
    control.kill();
    geo.dispose();
    mat.dispose();
    renderer.dispose();
    canvas.classList.remove("ready");
    label.textContent = "";
  };
}
