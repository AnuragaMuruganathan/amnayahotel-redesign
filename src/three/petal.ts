import { BufferGeometry, Color, Float32BufferAttribute } from "three";

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** One frangipani petal, 1 unit long, growing up from the origin: narrow at the heart, round at the tip, yellow to ivory. */
export function petalGeometry(long = 22, wide = 10) {
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const heart = new Color("#e2992f"), tip = new Color("#fffdf0"), c = new Color();
  for (let i = 0; i <= long; i++) {
    const u = i / long;
    const half = 0.04 * (1 - u) + 0.33 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 1.55))), 0.62);
    c.copy(heart).lerp(tip, smooth(0.06, 0.52, u));
    for (let j = 0; j <= wide; j++) {
      const v = (j / wide) * 2 - 1;
      const x = v * half + 0.1 * u * u;
      // The petal bends back along its length, cups across it, and lifts one edge over its neighbour.
      const z = 0.2 * Math.sin(u * 2.6) - 0.16 * u * u + 0.22 * v * v * half + 0.3 * v * half * (1 - 0.4 * u);
      pos.push(x, u, z);
      col.push(c.r, c.g, c.b);
      if (i < long && j < wide) { const a = i * (wide + 1) + j, b = a + wide + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
