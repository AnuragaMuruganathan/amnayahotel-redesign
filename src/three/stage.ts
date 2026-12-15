import gsap from "gsap";
import { PerspectiveCamera, Scene, WebGLRenderer, type Mesh, type Material } from "three";

export type Handle<A> = { api: A; dispose: () => void };
export type Build<A> = (host: HTMLElement, still: boolean) => Handle<A>;

type Kit = { scene: Scene; renderer: WebGLRenderer; host: HTMLElement; still: boolean; redraw: () => void };
type Parts<A> = {
  camera: PerspectiveCamera; api: A;
  /** Seconds since the start, and since the last frame. Not called again for guests who prefer reduced motion. */
  update: (t: number, dt: number) => void;
  resize: (w: number, h: number) => void;
  stop?: () => void;
};

/** One transparent canvas that fills its host. It only draws while the host is on screen. */
export function mount<A>(host: HTMLElement, still: boolean, make: (kit: Kit) => Parts<A>): Handle<A> {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 1024 ? 1.5 : 1.75));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });

  const scene = new Scene();
  let t = 0, seen = false, queued = 0;
  const draw = (dt: number) => { parts.update(t, dt); renderer.render(scene, parts.camera); };
  const redraw = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(() => draw(0)); };
  const parts = make({ scene, renderer, host, still, redraw });

  const size = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    parts.camera.aspect = w / h;
    parts.resize(w, h);
    parts.camera.updateProjectionMatrix();
    draw(0);
  };
  const tick = (_: number, ms: number) => { const dt = Math.min(ms, 60) / 1000; t += dt; draw(dt); };
  size();
  host.prepend(canvas);
  const ro = new ResizeObserver(size);
  ro.observe(host);
  const io = new IntersectionObserver(([e]) => {
    if (still || e.isIntersecting === seen) return;
    seen = e.isIntersecting;
    if (seen) gsap.ticker.add(tick); else gsap.ticker.remove(tick);
  });
  io.observe(host);

  return {
    api: parts.api,
    dispose: () => {
      gsap.ticker.remove(tick);
      cancelAnimationFrame(queued);
      ro.disconnect();
      io.disconnect();
      parts.stop?.();
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        if (m.material) [m.material].flat().forEach((x: Material) => x.dispose());
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

/** A camera for which one unit is one CSS pixel on the z = 0 plane, with the origin in the middle of the canvas. */
export function pixelCamera() {
  const far = 1400;
  const camera = new PerspectiveCamera(30, 1, 100, 4000);
  camera.position.z = far;
  return { camera, fit: (h: number) => { camera.fov = (2 * Math.atan(h / 2 / far) * 180) / Math.PI; } };
}
