import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BoxGeometry, Color, DirectionalLight, Group, HemisphereLight, InstancedMesh, Mesh, MeshLambertMaterial, Object3D, PCFShadowMap, PerspectiveCamera, Vector3 } from "three";
import { mount, type Build } from "./stage";

/* A scale model of the floor: one tile is one square metre. Tiles rise for the chosen room, and a 2 m bed gives the scale. */
export type FloorApi = { set: (sqm: number) => void };

const build = (sqm: number): Build<FloorApi> => (host, still) =>
  mount(host, still, ({ scene, renderer, redraw }) => {
    const camera = new PerspectiveCamera(20, 1, 1, 100);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    const sun = new DirectionalLight("#fff3dc", 3.2);
    sun.position.set(-5, 12, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
    sun.shadow.normalBias = 0.04;
    scene.add(new HemisphereLight("#fffaf0", "#8a6650", 1.6), sun);

    const model = new Group();
    const box = (w: number, h: number, d: number, colour: string) => {
      const m = new Mesh(new BoxGeometry(w, h, d).translate(0, h / 2, 0), new MeshLambertMaterial({ color: colour }));
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    const tiles = new InstancedMesh(new BoxGeometry(0.93, 0.3, 0.93), new MeshLambertMaterial(), 100);
    tiles.castShadow = tiles.receiveShadow = true;
    const bed = new Group();
    const base = box(1.9, 0.28, 2.1, "#8d6a50"), sheet = box(1.8, 0.28, 2, "#fffff6"), throwOver = box(1.84, 0.31, 0.7, "#c3a07f"), head = box(2.1, 1, 0.12, "#32221c");
    const p1 = box(0.72, 0.16, 0.42, "#e9e7e1"), p2 = p1.clone();
    sheet.position.y = 0.28; throwOver.position.set(0, 0.28, 0.6); head.position.z = -1.08;
    p1.position.set(-0.44, 0.56, -0.7); p2.position.set(0.44, 0.56, -0.7);
    bed.add(base, sheet, throwOver, head, p1, p2);
    const back = box(1, 1.25, 0.14, "#32221c"), left = box(0.14, 1.25, 1, "#32221c");
    model.add(tiles, bed, back, left);
    scene.add(model);

    const on = new Color("#5a4137"), off = new Color("#9a7758"), c = new Color(), o = new Object3D();
    const level = new Float32Array(100);
    let wide = 10, deep = 10, since = 0, turn = 0;
    const s = { w: 10, d: 10, lift: 0 };
    const set = (n: number) => {
      [wide, deep] = n >= 100 ? [10, 10] : n >= 60 ? [10, n / 10] : [9, n / 9];
      since = 0;
      if (still) { Object.assign(s, { w: wide, d: deep }); level.fill(-1); redraw(); return; }
      gsap.to(s, { w: wide, d: deep, duration: 0.9, ease: "power3.out" });
      gsap.fromTo(s, { lift: 0 }, { lift: 1, duration: 0.8, ease: "sine.out" });
    };
    let entered = still ? 1 : 0;
    const st = still ? null : ScrollTrigger.create({ trigger: host, start: "top 92%", once: true, onEnter: () => { entered = 1; since = 0; } });
    set(sqm);

    return {
      camera, api: { set },
      resize: (w, h) => {
        // Fits the whole 10 by 10 m model, seen from above one corner.
        const tan = Math.tan((camera.fov * Math.PI) / 360);
        const d = Math.max(7.4 / (tan * (w / h)), 5.1 / tan);
        camera.position.copy(new Vector3(0, 0.78, 1).normalize().multiplyScalar(d));
        camera.lookAt(0, 0.1, 0);
      },
      update: (t, dt) => {
        since += dt;
        turn += (entered - turn) * Math.min(1, dt * 2.4);
        if (still) turn = 1;
        model.rotation.y = -Math.PI / 4 - (1 - turn) * 1.5 + (still ? 0 : Math.sin(t * 0.4) * 0.1);
        for (let i = 0; i < 100; i++) {
          const x = i % 10, z = Math.floor(i / 10);
          const want = entered && x < wide && z < deep ? 1 : 0;
          if (still) level[i] = want;
          else if (since > (x + z) * 0.035) level[i] += (want - level[i]) * Math.min(1, dt * 7);
          const v = level[i];
          o.position.set(x - 4.5, -0.15 - (1 - v) * 0.28, z - 4.5);
          o.scale.set(0.3 + 0.7 * v, 0.25 + 0.75 * v, 0.3 + 0.7 * v);
          o.updateMatrix();
          tiles.setMatrixAt(i, o.matrix);
          tiles.setColorAt(i, c.copy(off).lerp(on, v));
        }
        tiles.instanceMatrix.needsUpdate = true;
        if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
        const up = Math.max(0.001, turn);
        back.scale.set(s.w, up, 1); back.position.set(s.w / 2 - 5, 0, -5);
        left.scale.set(1, up, s.d); left.position.set(-5, 0, s.d / 2 - 5);
        bed.position.set(Math.min(3.6, s.w / 2) - 5 + 0.6, (still ? 0 : Math.sin(s.lift * Math.PI) * 0.5) + (1 - turn) * 2.5, -3.75);
        bed.scale.setScalar(up);
      },
      stop: () => { st?.kill(); gsap.killTweensOf(s); tiles.dispose(); },
    };
  });
export default build;
