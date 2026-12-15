import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DirectionalLight, DoubleSide, HemisphereLight, InstancedMesh, MeshLambertMaterial, Object3D } from "three";
import { petalGeometry } from "./petal";
import { mount, pixelCamera, type Build } from "./stage";

/* Petals for the flower bath: they fall the way a light leaf falls, rocking from side to side, and hurry when the guest scrolls. */
const build: Build<null> = (host, still) =>
  mount(host, still, ({ scene }) => {
    const { camera, fit } = pixelCamera();
    const sun = new DirectionalLight("#fff1d8", 2.4);
    sun.position.set(-1, 1.6, 2);
    scene.add(new HemisphereLight("#fffaf0", "#e8d3bd", 2), sun);
    const count = innerWidth < 1024 ? 10 : 18;
    const geometry = petalGeometry(12, 6);
    geometry.translate(0, -0.5, 0);
    const mesh = new InstancedMesh(geometry, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), count);
    mesh.frustumCulled = false;
    scene.add(mesh);
    const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
    const list = Array.from({ length: count }, (_, i) => ({ x: (i + rnd(i)) / count, y: rnd(i + 50), z: rnd(i + 90) * 340 - 170, size: 34 + rnd(i + 20) * 26, v: 26 + rnd(i + 30) * 26, a: rnd(i + 40) * 6.3, w: 0.7 + rnd(i + 60) * 0.7 }));
    const o = new Object3D();
    let w = 1, h = 1, gust = 0;
    const st = ScrollTrigger.create({ trigger: host, start: "top bottom", end: "bottom top", onUpdate: (e) => { gust = Math.min(5, Math.abs(e.getVelocity()) / 500); } });
    return {
      camera, api: null,
      resize: (nw, nh) => { w = nw; h = nh; fit(h); },
      update: (t, dt) => {
        gust *= 1 - Math.min(1, dt * 1.6);
        list.forEach((p, i) => {
          p.y = (p.y + (p.v * (1 + gust) * dt) / (h + 160)) % 1;
          const rock = Math.sin(t * p.w + p.a);
          o.position.set((p.x * 1.06 - 0.53) * w + rock * 46, h / 2 + 80 - p.y * (h + 160) + Math.abs(rock) * 14, p.z);
          o.rotation.set(0.9 + rock * 0.75, p.a + t * 0.25 * p.w, p.a * 2 + rock * 0.9);
          o.scale.setScalar(p.size);
          o.updateMatrix();
          mesh.setMatrixAt(i, o.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      },
      stop: () => { st.kill(); mesh.dispose(); },
    };
  });
export default build;
