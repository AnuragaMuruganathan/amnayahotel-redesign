import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Color, ExtrudeGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, ShaderMaterial, Shape, Vector3 } from "three";
import { mount, pixelCamera, type Build } from "./stage";

/*
 * Amnaya's carved screen as a wall of real shutters. The petals of the lattice are blades that turn on their long axis,
 * the curved triangles between them are the frame. Faces are coffee, so a closed wall is the same colour as the tile
 * beside it. Edges are gold and catch the light while a blade turns.
 */
export type ScreenApi = {
  /** Turns the shutters closed and open again across the photo. `onFront` gets the position of the closed line, 0 to 1. */
  sweep: (onFront: (front: number) => void, done: () => void) => () => void;
};

type Piece = { x: number; y: number; turn: number; phase: number; speed: number };
const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const H = Math.sqrt(3) / 2;

const blade = (r: number) => {
  // A lens between two arcs of radius r, lying along x.
  const s = new Shape(), up = r * H;
  s.absarc(0, -up, r, (2 * Math.PI) / 3, Math.PI / 3, true);
  s.absarc(0, up, r, -Math.PI / 3, (-2 * Math.PI) / 3, true);
  return s;
};
const frame = (r: number) => {
  // A triangle whose three sides are the same arcs, curving inwards.
  const s = new Shape(), out = r * H + (r * H) / 3;
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 6 + (i * 2 * Math.PI) / 3 + Math.PI;
    s.absarc(Math.cos(a) * -out, Math.sin(a) * -out, r, a + Math.PI / 6, a - Math.PI / 6, true);
  }
  return s;
};

export const build = (open: boolean): Build<ScreenApi> => (host, still) =>
  mount(host, still, ({ scene, redraw }) => {
    const { camera, fit } = pixelCamera();
    const material = new ShaderMaterial({
      uniforms: { face: { value: new Color("#412e27") }, edge: { value: new Color("#d6ae86") } },
      vertexShader: `attribute float glow; varying float lit; varying vec3 n; void main(){ lit = glow; mat4 m = modelMatrix * instanceMatrix; n = normalize(mat3(m) * normal); gl_Position = projectionMatrix * viewMatrix * m * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 face, edge; varying vec3 n; varying float lit;
        void main(){ vec3 d = normalize(n); float light = 0.3 + 0.75 * max(dot(d, normalize(vec3(-0.55, 0.75, 0.35))), 0.0);
          gl_FragColor = vec4(mix(edge * light, face, max(smoothstep(0.35, 0.985, abs(d.z)), 1.0 - lit)), 1.0);
          #include <colorspace_fragment>
        }`,
    });
    let blades: InstancedMesh | null = null, frames: InstancedMesh | null = null;
    let B: Piece[] = [], F: Piece[] = [];
    let w = 1, h = 1, r = 70;
    // p opens the standing screen on arrival, extra opens it further as the guest scrolls away.
    const s = { p: open && !still ? 0.4 : 1, extra: 0, front: -9 };
    const intro = open && !still ? gsap.to(s, { p: 1, duration: 2.4, ease: "power2.out" }) : null;
    const st = open && !still ? ScrollTrigger.create({ trigger: host, start: "top 12%", end: "bottom top", onUpdate: (e) => { s.extra = e.progress; } }) : null;

    const m = new Matrix4(), q = new Quaternion(), q2 = new Quaternion(), at = new Vector3(), k = new Vector3();
    const X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1);
    /** Distance to the closed line of a change, in petals. */
    const line = (x: number, y: number) => Math.abs(0.75 * (x / w) + 0.25 * (y / h) - s.front) * (w / (1.5 * r));
    const openness = (x: number, y: number) => {
      const standing = open ? ((x / (w * 0.56)) * 1.24 - 0.1) * s.p * (1 + s.extra * 2.2) : 2;
      if (s.front < -1) return standing;
      return Math.min(standing, (line(x, y) - 0.75) * 0.8);
    };
    const place = (mesh: InstancedMesh, list: Piece[], t: number, isBlade: boolean) => {
      const glow = mesh.geometry.attributes.glow;
      list.forEach((c, i) => {
        const o = clamp(openness(c.x, c.y));
        const size = o > 0.999 ? 0 : o <= 0.5 ? 1 : 1 - (o - 0.5) * 2;
        // Gold edges fade out where the wall is closed for good, so it melts into the tile beside it.
        glow.setX(i, Math.max(clamp(o * 9), s.front > -1 ? clamp(2.6 - line(c.x, c.y)) * (open ? clamp((c.x / w) * 6) : 1) : 0));
        at.set(c.x - w / 2, h / 2 - c.y, (1 - size) * r * 0.9);
        q.setFromAxisAngle(Z, c.turn + (isBlade ? 0 : (1 - size) * 1.2));
        // Every blade has its own small sway, as if the wind reaches them one by one.
        const sway = still ? 0 : Math.sin(t * c.speed + c.phase) * 0.16 * clamp(o * 5);
        q.multiply(q2.setFromAxisAngle(X, isBlade ? clamp(o * 2.3) * 1.38 + sway : (1 - size) * 0.9 + sway * 0.3));
        mesh.setMatrixAt(i, m.compose(at, q, k.setScalar(size * 1.012)));
      });
      glow.needsUpdate = mesh.instanceMatrix.needsUpdate = true;
    };
    const clear = () => [blades, frames].forEach((x) => { if (x) { scene.remove(x); x.geometry.dispose(); x.dispose(); } });

    return {
      camera,
      resize: (nw, nh) => {
        w = nw; h = nh;
        fit(h);
        clear();
        r = Math.max(52, Math.min(86, w / 9));
        const extrude = { depth: r * 0.1, bevelEnabled: true, bevelThickness: r * 0.014, bevelSize: r * 0.014, bevelOffset: -r * 0.014, bevelSegments: 1, curveSegments: 10 };
        B = []; F = [];
        const row = r * H;
        const piece = (x: number, y: number, turn: number) => ({ x, y, turn, phase: Math.sin(x * 12.9 + y * 78.2) * 9, speed: 0.7 + 0.5 * Math.abs(Math.sin(x * 3.1 + y)) });
        for (let j = -1; j * row < h + r; j++) for (let i = -1; i * r < w + r; i++) {
          const x = i * r + (j % 2 ? -r / 2 : 0), y = j * row;
          B.push(piece(x + r / 2, y, 0), piece(x + r / 4, y + row / 2, -Math.PI / 3), piece(x - r / 4, y + row / 2, Math.PI / 3));
          F.push(piece(x + r / 2, y + row / 3, Math.PI), piece(x, y + (row * 2) / 3, 0));
        }
        const gb = new ExtrudeGeometry(blade(r), extrude), gf = new ExtrudeGeometry(frame(r), extrude);
        gb.translate(0, 0, -r * 0.05); gf.translate(0, 0, -r * 0.1);
        gb.setAttribute("glow", new InstancedBufferAttribute(new Float32Array(B.length), 1));
        gf.setAttribute("glow", new InstancedBufferAttribute(new Float32Array(F.length), 1));
        blades = new InstancedMesh(gb, material, B.length);
        frames = new InstancedMesh(gf, material, F.length);
        blades.frustumCulled = frames.frustumCulled = false;
        scene.add(blades, frames);
      },
      update: (t) => {
        if (!blades || !frames) return;
        // Nothing to draw while a photo without a standing screen is at rest.
        blades.visible = frames.visible = open || s.front > -1;
        if (!blades.visible) return;
        place(blades, B, t, true);
        place(frames, F, t, false);
      },
      stop: () => { intro?.kill(); st?.kill(); gsap.killTweensOf(s); },
      api: {
        sweep: (onFront, done) => {
          const pad = (2.6 * r) / w;
          s.front = -pad;
          const tw = gsap.to(s, { front: 1 + pad, duration: 1.7, ease: "power1.inOut", onUpdate: () => onFront(s.front), onComplete: () => { s.front = -9; done(); redraw(); } });
          return () => { tw.kill(); s.front = -9; };
        },
      },
    };
  });
