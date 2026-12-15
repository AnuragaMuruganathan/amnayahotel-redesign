import gsap from "gsap";
import { BoxGeometry, BufferGeometry, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, HemisphereLight, Mesh, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Shape, Vector3 } from "three";
import { map } from "@/data/map";
import { mount, type Build } from "./stage";

/* The street map as a relief model. It tips up from flat paper, the hotel rises, and a car drives in from the airport. */
type P = { x: number; z: number };
const U = 100;
const toWorld = (x: number, y: number): P => ({ x: (x - map.width / 2) / U, z: (y - map.height / 2) / U });

/** Points along an SVG path, one list for every piece of it. */
function sample(d: string, step: number): P[][] {
  return d.split(/(?=M)/).map((part) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
    el.setAttribute("d", part);
    const n = Math.ceil(el.getTotalLength() / step);
    return Array.from({ length: n + 1 }, (_, i) => { const p = el.getPointAtLength((i / n) * el.getTotalLength()); return toWorld(p.x, p.y); });
  });
}

/** A flat-topped strip with sides, following the points. */
function strip(lines: P[][], width: number, height: number) {
  const pos: number[] = [], idx: number[] = [];
  for (const pts of lines) {
    const from = pos.length / 3;
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      const nx = (-(b.z - a.z) / len) * (width / 2), nz = ((b.x - a.x) / len) * (width / 2);
      pos.push(p.x + nx, 0, p.z + nz, p.x + nx, height, p.z + nz, p.x - nx, height, p.z - nz, p.x - nx, 0, p.z - nz);
      if (i) { const k = from + i * 4, j = k - 4; for (let e = 0; e < 3; e++) idx.push(j + e, k + e, j + e + 1, j + e + 1, k + e, k + e + 1); }
    });
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  // Separate corners, so the top stays flat and the sides stay crisp.
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

const build: Build<null> = (host, still) =>
  mount(host, still, ({ scene, renderer }) => {
    const camera = new PerspectiveCamera(24, 1, 1, 200);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    const sun = new DirectionalLight("#fff0d6", 2.6);
    sun.position.set(-7, 11, -5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
    sun.shadow.normalBias = 0.05;
    scene.add(new HemisphereLight("#fffaf0", "#9a7a62", 1.9), sun);
    const mat = (colour: string) => new MeshLambertMaterial({ color: colour, side: DoubleSide });
    const world = new Group();
    scene.add(world);

    const coast = sample(map.coast, 14)[0];
    const land = new Shape();
    // The shape is drawn in x and -z, then laid flat.
    land.moveTo(coast[0].x, 30);
    coast.forEach((p) => land.lineTo(p.x, -p.z));
    land.lineTo(coast[coast.length - 1].x, -30); land.lineTo(30, -30); land.lineTo(30, 30);
    const ground = new Mesh(new ExtrudeGeometry(land, { depth: 0.5, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -0.5, 0), mat("#4a352d"));
    ground.receiveShadow = true;
    const shore = new Mesh(strip([[{ x: coast[0].x, z: -30 }, ...coast, { x: coast[coast.length - 1].x, z: 30 }]], 0.16, 0.05), mat("#d6bb9f"));

    const water = new PlaneGeometry(24, 40, 70, 120).rotateX(-Math.PI / 2).translate(-8, 0, 0);
    const at = water.attributes.position, far = new Float32Array(at.count);
    for (let i = 0; i < at.count; i++) {
      let best = 1e9;
      for (const p of coast) best = Math.min(best, (p.x - at.getX(i)) ** 2 + (p.z - at.getZ(i)) ** 2);
      if (at.getZ(i) < coast[0].z) best = Math.min(best, (at.getX(i) - coast[0].x) ** 2);
      if (at.getZ(i) > coast[coast.length - 1].z) best = Math.min(best, (at.getX(i) - coast[coast.length - 1].x) ** 2);
      far[i] = Math.sqrt(best);
    }
    water.setAttribute("far", new Float32BufferAttribute(far, 1));
    const time = { value: 0 };
    const sea = new Mesh(water, new ShaderMaterial({
      uniforms: { time, deep: { value: new Color("#32221c") }, foam: { value: new Color("#c3a07f") } },
      vertexShader: `attribute float far; uniform float time; varying float d; varying vec2 q;
        void main(){ d = far; q = position.xz; vec3 p = position; p.y += 0.09 * sin(far * 3.2 + time * 0.9) - 0.2; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      // Surf lines roll in, thin out and break up the further they are from the beach.
      fragmentShader: `uniform float time; uniform vec3 deep, foam; varying float d; varying vec2 q;
        void main(){ float bend = 0.14 * sin(q.y * 0.9 + time * 0.2) + 0.03 * sin(q.y * 3.1 - time * 0.3);
          float w = fract(d * 0.95 + bend + time * 0.11);
          float line = smoothstep(0.80, 0.93, w) * (1.0 - smoothstep(0.93, 0.98, w));
          float broken = smoothstep(-0.5, 0.35, sin(q.y * 1.05 + floor(d * 0.95 + bend + time * 0.11) * 2.4));
          float a = line * broken * mix(0.85, 0.16, clamp(d / 4.5, 0.0, 1.0));
          gl_FragColor = vec4(mix(deep, foam, a), 1.0);
          #include <colorspace_fragment>
        }`,
    }));

    const roads = new Mesh(strip(sample(map.roads, 10), 0.22, 0.07), mat("#c3a07f"));
    const lanes = new Mesh(strip(sample(map.lanes, 10), 0.15, 0.06), mat("#c3a07f"));
    roads.receiveShadow = lanes.receiveShadow = true;
    const way = sample(map.route, 6)[0];
    const route = new Mesh(strip([way], 0.1, 0.12), mat("#fffff6"));
    const car = new Group();
    const body = new Mesh(new BoxGeometry(0.2, 0.15, 0.4).translate(0, 0.2, 0), mat("#fffff6"));
    const roof = new Mesh(new BoxGeometry(0.17, 0.12, 0.2).translate(0, 0.32, -0.02), mat("#32221c"));
    body.castShadow = true;
    car.add(body, roof);

    // The hotel: three wings around the long pool.
    const hotel = new Group();
    const wing = (x: number, z: number, w: number, d: number, h: number) => {
      const walls = new Mesh(new BoxGeometry(w, h, d).translate(0, h / 2, 0), mat("#f4efe2"));
      const top = new Mesh(new BoxGeometry(w + 0.1, 0.08, d + 0.1).translate(0, h + 0.04, 0), mat("#c3a07f"));
      [walls, top].forEach((m) => { m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; hotel.add(m); });
    };
    wing(0.1, -0.72, 1.9, 0.42, 0.8);
    wing(0.1, 0.72, 1.9, 0.42, 0.62);
    wing(1.0, 0, 0.42, 1.2, 0.95);
    const pool = new Mesh(new BoxGeometry(1.35, 0.05, 0.42).translate(0, 0.025, 0), new MeshLambertMaterial({ color: "#3aa6a0", emissive: "#12504d" }));
    pool.position.x = -0.05;
    hotel.add(pool);
    const home = toWorld(935, 640);
    hotel.position.set(home.x, 0, home.z);
    world.add(ground, shore, sea, roads, lanes, route, car, hotel);

    const s = still ? { tip: 1, way: 1, up: 1 } : { tip: 0, way: 0, up: 0 };
    const tl = still ? null : gsap.timeline({ scrollTrigger: { trigger: host, start: "top 70%", once: true } })
      .to(s, { tip: 1, duration: 1.8, ease: "power2.inOut" })
      .to(s, { way: 1, duration: 2.2, ease: "power1.inOut" }, 0.7)
      .to(s, { up: 1, duration: 0.9, ease: "back.out(1.6)" }, 2.4);

    const corners = [toWorld(95, 40), toWorld(1110, 40), toWorld(95, 1285), toWorld(1110, 1285)].map((p) => new Vector3(p.x, 0, p.z));
    const v = new Vector3(), dir = new Vector3();
    let w = 1, h = 1, drive = 0;
    const aim = () => {
      const lift = gsap.utils.interpolate(88, w / h < 0.95 ? 60 : 50, s.tip) * (Math.PI / 180), side = -0.1 * s.tip;
      dir.set(Math.sin(side) * Math.cos(lift), Math.sin(lift), Math.cos(side) * Math.cos(lift));
      // Move back until the whole map fits the tile.
      let near = 12, back = 90;
      for (let k = 0; k < 16; k++) {
        const mid = (near + back) / 2;
        camera.position.copy(dir).multiplyScalar(mid);
        camera.lookAt(0, 0, 0);
        camera.updateMatrixWorld();
        const ok = corners.every((c) => { v.copy(c).project(camera); return Math.abs(v.x) < 1 && Math.abs(v.y) < 0.96; });
        if (ok) back = mid; else near = mid;
      }
    };
    const label = (el: HTMLElement) => {
      const p = toWorld(Number(el.dataset.x), Number(el.dataset.y));
      v.set(p.x, Number(el.dataset.up ?? 0) * s.up, p.z).project(camera);
      el.style.left = `${((v.x + 1) / 2) * w}px`;
      el.style.top = `${((1 - v.y) / 2) * h}px`;
      if (el.dataset.up) el.style.opacity = String(Math.min(1, Math.max(0, s.up)));
    };
    const count = route.geometry.attributes.position.count / (way.length - 1);

    return {
      camera, api: null,
      resize: (nw, nh) => { w = nw; h = nh; camera.updateProjectionMatrix(); aim(); },
      update: (t, dt) => {
        time.value = t;
        if (s.tip < 1 || dt === 0) aim();
        host.querySelectorAll<HTMLElement>("[data-label]").forEach(label);
        hotel.scale.set(1, Math.max(0.001, s.up), 1);
        hotel.visible = s.up > 0.001;
        route.geometry.setDrawRange(0, Math.floor(s.way * (way.length - 1)) * count);
        // After the route is drawn, a car comes in every ten seconds.
        if (s.up >= 1 && !still) drive = (drive + dt / 10) % 1;
        const f = Math.min(1, drive / 0.72) * (way.length - 2), i = Math.floor(f), a = way[i], b = way[i + 1];
        car.visible = !still && s.up >= 1 && drive > 0.01 && drive < 0.74;
        car.position.set(a.x + (b.x - a.x) * (f - i), 0, a.z + (b.z - a.z) * (f - i));
        car.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      },
      stop: () => { tl?.scrollTrigger?.kill(); tl?.kill(); },
    };
  });
export default build;
