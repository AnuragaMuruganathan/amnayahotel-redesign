/**
 * Amnaya's six-petal lattice as geometry.
 *
 * Every triangle of a triangular grid is drawn as one shape with an "openness" from 0 to 1:
 *   0    a closed panel
 *   0.5  all petals cut out (the pattern on the resort's walls and stationery)
 *   1    nothing left, the view is clear
 * Below 0.5 petals grow along the grid lines. Above 0.5 the leftover curved triangles shrink away.
 */
type Point = readonly [number, number];
export type Openness = (x: number, y: number) => number;

const HALF_ROOT3 = Math.sqrt(3) / 2;
const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const f = (n: number) => String(Math.round(n * 10) / 10);

function triangle(a: Point, b: Point, c: Point, r: number, open: Openness): string {
  const cx = (a[0] + b[0] + c[0]) / 3;
  const cy = (a[1] + b[1] + c[1]) / 3;
  const t = clamp(open(cx, cy));
  if (t >= 0.995) return "";
  // A hair over full size, so closed panels meet without visible seams.
  const k = (t <= 0.5 ? 1 : 1 - (t - 0.5) * 2) * 1.012;
  const place = (x: number, y: number) => `${f(cx + (x - cx) * k)} ${f(cy + (y - cy) * k)}`;

  let d = `M${place(a[0], a[1])}`;
  for (const [p, q] of [[a, b], [b, c], [c, a]] as const) {
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    const s = t > 0.5 ? 1 : clamp(open(mx, my) * 2);
    if (s > 0.04) {
      const hx = ((q[0] - p[0]) / 2) * s;
      const hy = ((q[1] - p[1]) / 2) * s;
      const radius = f(r * s * k);
      d += `L${place(mx - hx, my - hy)}A${radius} ${radius} 0 0 0 ${place(mx + hx, my + hy)}`;
    }
    d += `L${place(q[0], q[1])}`;
  }
  return `${d}Z`;
}

export function latticePath(width: number, height: number, r: number, open: Openness): string {
  const rowH = r * HALF_ROOT3;
  const rows = Math.ceil(height / rowH) + 1;
  const cols = Math.ceil(width / r) + 2;
  let d = "";
  for (let j = 0; j < rows; j++) {
    const y0 = j * rowH;
    const y1 = y0 + rowH;
    const shift = j % 2 ? -r / 2 : 0;
    for (let i = -1; i < cols; i++) {
      const x = i * r + shift;
      // Down-pointing then up-pointing triangle, both clockwise on screen.
      d += triangle([x, y0], [x + r, y0], [x + r / 2, y1], r, open);
      d += triangle([x + r, y0], [x + r * 1.5, y1], [x + r / 2, y1], r, open);
    }
  }
  return d;
}

/** Openness that sweeps across an area as progress runs from 0 (closed) to 1 (clear). */
export function sweep(width: number, height: number, progress: number, spread = 0.55): Openness {
  return (x, y) => {
    const along = (x / width) * 0.75 + (y / height) * 0.25;
    return (progress * (1 + spread) - along * spread) * 1;
  };
}
