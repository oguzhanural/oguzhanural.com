import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { heads, indices } from "./portraits.json";

const { sin, cos, PI } = Math;
const { smoothstep, lerp } = T.MathUtils;
type Point = [number, number, number];
type Face = (typeof heads)[number];

// The same cut plane travels through every part of a portrait. The next
// portrait fills in behind it, so reversing scroll reverses the handoff.
function portrait(index: number) {
  const data = heads[index];
  const root = new T.Group(),
    head = new T.Group(),
    coat = new T.Group();
  root.add(head, coat);
  const cut = { value: 0 },
    ranges = { value: new T.Vector2(-5, 5) };
  const tint = new T.Color([0x7dffd1, 0x85eaff, 0xb3ffd9][index]);
  function ink(tone: number, lines: number, gloss = 0) {
    return new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        cut,
        ranges,
        tint: { value: tint },
        tone: { value: tone },
        lines: { value: lines },
        gloss: { value: gloss },
      },
      vertexShader: `
      varying vec3 point,normalEye,eye;
      void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       normalEye=normalMatrix*normal;
       point=(modelMatrix*vec4(position,1.)).xyz;
       eye=-p.xyz;
       gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      uniform vec3 tint;
      uniform float cut,tone,lines,gloss;
      uniform vec2 ranges;
      varying vec3 point,normalEye,eye;
      void main(){
       float band=point.y+.135*point.x+.03*sin(15.*point.x+cut);
       float edge=min(band-ranges.x,ranges.y-band);
       if(edge<0.)discard;
       vec3 n=normalize(normalEye)*(gl_FrontFacing?1.:-1.);
       vec3 v=normalize(eye);
       float rim=pow(1.-abs(dot(n,v)),2.5);
       float key=max(0.,dot(n,normalize(vec3(-.75,.9,.65))));
       float bounce=max(0.,dot(n,normalize(vec3(.85,.25,-.36))));
       float path=point.y*37.+point.z*5.+point.x*2.;
       float dx=max(.001,fwidth(path));
       float hatch=(1.-smoothstep(.04,.08+dx,abs(fract(path)-.5)))*(1.-smoothstep(.38,.88,dx));
       float shine=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.55,.8,.4)))),10.);
       float bright=tone*(.075+.47*key+.22*bounce)+lines*hatch*(.13+.54*key+.25*bounce);
       float stripe=1.-smoothstep(.0,.045,edge);
       vec3 col=vec3(.001,.005,.009)+tint*(bright+rim*.28+stripe*.85)+vec3(.65,1.,.9)*gloss*shine;
       gl_FragColor=vec4(col,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`,
    });
  }
  const skin = ink(0.31, 0.75, 0.07),
    shadow = ink(0.012, 0.01),
    metal = ink(0.74, 0.14, 0.74);
  const hair = ink(index === 2 ? 0.47 : 0.065, 0.29, 0.05),
    silk = ink(0.1, 0.42, 0.03);
  const inkWhite = ink(0.48, 0),
    glass = ink(0.046, 0.14, 0.52);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      data.coords.map((n) => n / 1000),
      3,
    ),
  );
  // Taper the hidden base of the neck into the independently moving collar.
  const vertices = mesh.getAttribute("position");
  for (let j = 0; j < vertices.count; j++) {
    const neck = 1 - smoothstep(vertices.getY(j), -1.55, -1.06);
    vertices.setXYZ(
      j,
      vertices.getX(j) * (1 - neck * 0.83),
      vertices.getY(j),
      vertices.getZ(j) * (1 - neck * 0.76),
    );
  }
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  head.add(new T.Mesh(mesh, skin));

  // Batch fine strokes by material. All local transforms are baked once.
  const strokes = new Map<T.Material, T.BufferGeometry[]>();
  function add(g: T.BufferGeometry, m: T.Material) {
    if (!strokes.has(m)) strokes.set(m, []);
    strokes.get(m)!.push(g);
  }
  function oval(
    center: Point,
    radii: Point,
    m: T.Material,
    angle = 0,
    detail = 18,
  ) {
    const shape = new T.SphereGeometry(1, detail, Math.floor(detail * 0.72));
    shape
      .scale(...radii)
      .rotateZ(angle)
      .translate(...center);
    add(shape, m);
  }
  function stroke(points: Point[], width: number, m: T.Material) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
    );
    add(new T.TubeGeometry(curve, 18, width, 5, false), m);
  }
  function ring(
    x: number,
    y: number,
    z: number,
    r: number,
    tilt: number,
    m: T.Material,
  ) {
    add(
      new T.TorusGeometry(r, 0.009, 6, 56).rotateY(tilt).translate(x, y, z),
      m,
    );
  }

  function eyes(face: Face, look: number) {
    const [cx, cy, cz] = face.eye;
    for (const side of [-1, 1]) {
      const x = cx * side;
      oval([x, cy, cz], [0.167, 0.155, 0.156], inkWhite);
      const gaze = look === 1 ? -0.008 : look === 2 ? 0.029 : 0;
      oval([x + gaze, cy, cz + 0.146], [0.056, 0.056, 0.013], shadow);
      oval(
        [x + gaze - 0.012, cy + 0.016, cz + 0.16],
        [0.008, 0.008, 0.006],
        metal,
      );
      for (let strand = 0; strand < 3; strand++) {
        stroke(
          face.brow.map(([a, , c], i) => [
            a * side,
            0.155 +
              0.052 * sin(i * 0.64) +
              (strand - 1) * 0.012 +
              (side === 1 ? 0.014 : 0),
            c + 0.008,
          ]),
          0.014,
          shadow,
        );
      }
      // The first and last portraits have different frames. The middle gaze is unobstructed.
      if (look !== 1) {
        const radius = look === 0 ? 0.235 : 0.209;
        const lensZ = 1.031;
        const outline: Point[] = [];
        const exponent = look === 0 ? 1 : 0.59;
        const signed = (n: number) => Math.sign(n) * Math.abs(n) ** exponent;
        for (let j = 0; j <= 64; j++) {
          const a = (j * PI) / 32;
          const u = signed(cos(a));
          outline.push([
            side * (0.333 + radius * u),
            -0.013 + signed(sin(a)) * radius * (look === 0 ? 0.91 : 0.76),
            lensZ - u * 0.07,
          ]);
        }
        const curve = new T.CatmullRomCurve3(
          outline.map((p) => new T.Vector3(...p)),
        );
        add(
          new T.TubeGeometry(curve, 64, 0.012, 6, false),
          look === 0 ? metal : hair,
        );
        if (!look) {
          const lens = new T.SphereGeometry(1, 36, 18)
            .scale(0.23, 0.208, 0.035)
            .rotateY(side * 0.29);
          add(lens.translate(side * 0.333, -0.013, lensZ), glass);
        }
        stroke(
          [
            [side * (0.333 + radius), 0.008, 0.961],
            [side * 0.66, 0.024, 0.79],
            [side * 0.731, 0.087, 0.19],
            [side * 0.74, 0.019, -0.025],
          ],
          0.012,
          metal,
        );
      }
      if (look === 1) {
        ring(side * 0.765, -0.42, 0.06, 0.132, 1.0 * side, metal);
        stroke(
          [
            [side * 0.752, -0.262, 0.082],
            [side * 0.765, -0.29, 0.06],
          ],
          0.019,
          metal,
        );
      }
    }
    if (look !== 1)
      stroke(
        [
          [-0.125, 0.044, 1.1],
          [0, 0.076, 1.13],
          [0.125, 0.044, 1.1],
        ],
        0.012,
        metal,
      );
  }

  eyes(data, index);

  // A cropped curl silhouette, a swept knot, and a silver side part.
  const hairline = (a: number) => 0.43 + 0.52 * cos(a) + 0.04 * sin(3 * a);
  const crown = (a: number, b: number, extra = 0): Point => [
    0.753 * sin(a) * sin(b) * (1 + extra),
    0.11 + (0.993 + extra) * cos(b),
    0.03 + (cos(a) > 0 ? 1.065 : 0.98) * cos(a) * sin(b) * (1 + extra),
  ];
  const cap = new T.BufferGeometry(),
    coords: number[] = [],
    faces: number[] = [];
  for (let j = 0; j <= 64; j++) {
    const a = (2 * PI * j) / 64;
    const edge = Math.acos(hairline(a) * 0.92 - 0.37);
    for (let k = 0; k <= 16; k++) {
      coords.push(...crown(a, (edge * k) / 16));
      const p = j * 17 + k;
      if (j && k) faces.push(p, p - 1, p - 17, p - 1, p - 18, p - 17);
    }
    const locks: Point[] = [];
    for (let k = 0; k <= 12; k++) {
      const f = k / 12;
      locks.push(
        crown(
          a + 0.35 * sin(PI * f),
          edge * (1 - f),
          0.017 + 0.018 * sin(PI * f),
        ),
      );
    }
    stroke(locks, 0.009, index === 2 ? metal : hair);
  }

  // Curve the hairline inward over the temples.
  const boundary = Array.from({ length: 65 }, (_, j) =>
    new T.Vector3().fromArray(coords, (j * 17 + 16) * 3),
  );
  for (let j = 0; j < boundary.length; j++) {
    const v = boundary[j];
    coords.push(v.x * 0.78, v.y + 0.09, v.z * 0.76);
    if (j > 0) {
      const a = j * 17 + 16,
        b = 65 * 17 + j;
      faces.push(a, b, a - 17, b, b - 1, a - 17);
    }
  }
  cap.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  cap.setIndex(faces);
  cap.computeVertexNormals();
  head.add(new T.Mesh(cap, hair));
  if (index === 0) {
    for (let j = 0; j < 380; j++) {
      const a = j * 2.39996,
        b = Math.acos(1 - (j + 0.5) / 380);
      if (b > Math.acos(hairline(a) * 0.92 - 0.37) - 0.08) continue;
      const size = 0.074 + 0.042 * (1 + sin(7.5 * j)) * 0.5;
      oval(crown(a, b, 0.025), [size, size * 1.28, size], hair, a, 10);
    }
  } else if (index === 1) {
    oval([0, 0.81, -0.67], [0.44, 0.435, 0.49], hair);
    for (let j = 0; j < 15; j++) {
      const a = (PI * j) / 15;
      add(
        new T.TorusGeometry(0.435, 0.009, 5, 46)
          .scale(1, 1.03, 1)
          .rotateY(a)
          .translate(0, 0.81, -0.67),
        silk,
      );
    }
    for (let j = 0; j < 5; j++)
      stroke(
        [
          [-0.32, 0.94, 0.56],
          [-0.59, 0.56, 0.72],
          [-0.701, 0.15, 0.53],
          [-0.613, -0.38, 0.64 + j * 0.018],
          [-0.65, -0.83, 0.49 + j * 0.02],
        ],
        0.009,
        hair,
      );
  } else {
    for (let j = 0; j < 36; j++) {
      const f = j / 35;
      stroke(
        [
          [0.325 - f * 0.54, 0.64, 0.91],
          [0.39 - f * 0.85, 1.04, 0.61],
          [0.16 - f * 0.65, 1.15, 0.03],
          [-0.04 - f * 0.48, 0.92, -0.53],
        ],
        0.023,
        hair,
      );
    }
    for (const side of [-1, 1]) {
      stroke(
        [
          [0, -0.465, 1.056],
          [side * 0.095, -0.475, 1.048],
          [side * 0.18, -0.511, 1.001],
          [side * 0.24, -0.575, 0.945],
        ],
        0.043,
        hair,
      );
    }
  }
  for (const [material, parts] of strokes) {
    const merged = mergeGeometries(parts);
    head.add(new T.Mesh(merged, material));
    parts.forEach((g) => g.dispose());
  }

  // Offset the planes of the collar so the head can turn independently.
  const profile = [
    [2.31, -2.55],
    [2.1, -1.94],
    [1.76, -1.69],
    [1.19, -1.51],
    [0.72, -1.27],
    [0.68, -1.04],
    [0.57, -1.08],
    [0.55, -1.49],
  ];
  const jacket = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    80,
  );
  jacket.scale(1, 1, 0.92).translate(0, 0, -0.14);
  if (index === 2) {
    // The raised near shoulder anchors the final over-the-shoulder turn.
    const points = jacket.getAttribute("position");
    for (let j = 0; j < points.count; j++) {
      const x = points.getX(j);
      points.setY(j, points.getY(j) + 0.48 * smoothstep(x, 0.48, 1.72));
      points.setZ(
        j,
        points.getZ(j) * (1 - 0.28 * smoothstep(Math.abs(x), 0.7, 1.7)),
      );
    }
    jacket.computeVertexNormals();
  }
  coat.add(new T.Mesh(jacket, silk));
  for (let j = 0; j < 3; j++) {
    const seam = new T.TorusGeometry(0.69 + 0.014 * j, 0.012, 6, 72)
      .rotateX(PI / 2)
      .scale(1, 1, 0.94);
    seam.translate(0, -1.08 - j * 0.058, -0.14);
    coat.add(new T.Mesh(seam, j === 0 ? metal : hair));
  }
  return { root, head, coat, ranges, cut };
}

// Sample the first face at even heights. Each contour starts folded around
// a shared spine and opens into its corresponding slice of the portrait.
function folios() {
  const pos = heads[0].coords,
    flat: number[] = [],
    sculpted: number[] = [];
  const v = (i: number) =>
    new T.Vector3().fromArray(pos, i * 3).multiplyScalar(0.001);
  for (let i = 0; i < indices.length; i += 3) {
    const tri = [v(indices[i]), v(indices[i + 1]), v(indices[i + 2])];
    const heights = tri.map((p) => p.y);
    const from = Math.ceil(Math.max(-1.4, Math.min(...heights)) * 32);
    const through = Math.floor(Math.max(...heights) * 32);
    for (let row = from; row <= through; row++) {
      const y = row / 32,
        a = (y + 0.18) * 1.15;
      for (let j = 0; j < 3; j++) {
        const p = tri[j],
          q = tri[(j + 1) % 3];
        if (Math.min(p.y, q.y) > y || Math.max(p.y, q.y) <= y) continue;
        const hit = p.clone().lerp(q, (y - p.y) / (q.y - p.y));
        sculpted.push(...hit.toArray());
        const angle = Math.atan2(hit.x, hit.z);
        const corner = (n: number) => Math.sign(n) * Math.abs(n) ** 0.19;
        const span = 0.87 * (1 + corner(Math.cos(angle)));
        flat.push(
          span * sin(a),
          1.2 * corner(Math.sin(angle)) + 0.28 * span,
          span * cos(a) - 0.75,
        );
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(flat, 3));
  geometry.morphAttributes.position = [
    new T.Float32BufferAttribute(sculpted, 3),
  ];
  return new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({
      color: 0x98ffda,
      transparent: true,
      depthWrite: false,
    }),
  );
}

export function createFigure() {
  const root = new T.Group(),
    pages = folios();
  const cast = [portrait(0), portrait(1), portrait(2)];
  root.add(pages, ...cast.map((item) => item.root));
  function pose(progress: number, lean: number, time: number) {
    const unfold = smoothstep(progress, 0.04, 0.73);
    const breathing = 0.011 * sin(time * 1.22);
    pages.visible = progress < 0.93;
    pages.material.opacity = 0.32 * (1 - smoothstep(progress, 0.61, 0.93));
    pages.morphTargetInfluences![0] = unfold;
    pages.rotation.y = lerp(-0.43, 0.24, unfold);
    pages.position.set(-0.11 * unfold, 0.07 * unfold, 0);
    for (const [i, actor] of cast.entries()) {
      const local = progress - i;
      const enter = smoothstep(
        local,
        i === 0 ? 0.45 : 0.23,
        i === 0 ? 0.88 : 0.76,
      );
      const exit = smoothstep(local, 1.23, 1.76);
      actor.root.visible = enter > 0 && exit < 1;
      if (!actor.root.visible) continue;
      const cut = (f: number) => lerp(1.84, -2.63, f) * root.scale.y;
      actor.ranges.value.set(cut(enter), cut(exit));
      actor.cut.value = time * 0.51;
      const turn = smoothstep(local, 0.26, 1.05);
      const yaw = [
        lerp(-0.74, 0.31, turn),
        lerp(-0.28, 0.9, turn),
        lerp(-1.68, -0.245, turn),
      ][i];
      actor.head.rotation.set(
        [0.065, -0.05, 0.025][i] + 0.014 * sin(time * 0.73),
        yaw + 0.023 * sin(time * 0.69),
        -0.084 * lean,
        "YXZ",
      );
      actor.coat.rotation.y = [0.54, 0.15, -1.68][i];
      actor.coat.rotation.z = -0.068 * lean;
      actor.root.position.set(lean * 0.16, 0.07 + breathing, 0);
      actor.coat.position.x = -0.065 * lean;
    }
  }
  return { root, pose };
}
