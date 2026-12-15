import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh, MeshStandardMaterial, PCFShadowMap } from "three";
import { petalGeometry } from "./petal";
import { mount, pixelCamera, type Build } from "./stage";

/* Five frangipani petals drift in from all sides and become one flower. Amnaya means family. */
const build: Build<null> = (host, still) =>
  mount(host, still, ({ scene, renderer }) => {
    const { camera, fit } = pixelCamera();
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    const sun = new DirectionalLight("#fff3dc", 3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 4;
    sun.shadow.normalBias = 2;
    scene.add(new HemisphereLight("#fffaf0", "#7a5a48", 1.5), sun, sun.target);

    const flower = new Group();
    const geometry = petalGeometry();
    const material = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.6 });
    const petals = Array.from({ length: 5 }, (_, i) => {
      const arm = new Group(), hinge = new Group(), leaf = new Mesh(geometry, material);
      leaf.castShadow = leaf.receiveShadow = true;
      leaf.rotation.y = 0.2;
      arm.rotation.z = (-i * 2 * Math.PI) / 5;
      hinge.add(leaf);
      arm.add(hinge);
      flower.add(arm);
      return { arm, hinge, leaf };
    });
    scene.add(flower);

    let w = 1, h = 1, size = 100, shown = still ? 1 : 0;
    const s = { p: still ? 1 : 0 };
    const st = still ? null : ScrollTrigger.create({ trigger: host, start: "top 85%", end: "top 22%", onUpdate: (e) => { s.p = e.progress; }, onRefresh: (e) => { s.p = e.progress; } });
    const ease = gsap.parseEase("power2.out");

    return {
      camera, api: null,
      resize: (nw, nh) => {
        w = nw; h = nh;
        fit(h);
        size = Math.min(w * 0.185, h * 0.4);
        flower.position.set(w * 0.5 - size * 1.22, w < 640 ? h * 0.5 - size * 1.3 : 0, 0);
        flower.scale.setScalar(size);
        sun.position.set(flower.position.x - size * 1.6, flower.position.y + size * 2.4, size * 3);
        sun.target.position.copy(flower.position);
        const c = sun.shadow.camera;
        c.left = c.bottom = -size * 1.6; c.right = c.top = size * 1.6; c.near = 1; c.far = size * 8;
        c.updateProjectionMatrix();
      },
      update: (t, dt) => {
        shown += (s.p - shown) * Math.min(1, dt * 5);
        petals.forEach(({ arm, hinge, leaf }, i) => {
          const a = ease(Math.min(1, Math.max(0, (shown * 1.6 - i * 0.15) / 1)));
          const away = 1 - a, side = i % 2 ? 1 : -1;
          // They come from the right and from above and below, never across the text.
          arm.position.set(away * (0.3 + 0.35 * (i % 3)), away * side * (h / size) * 0.75, away * 2.4);
          leaf.rotation.set(away * 3.4 * side, 0.2 + away * 4, away * 2.2);
          // Half closed while it travels, then each petal settles and keeps breathing on its own.
          hinge.rotation.x = 0.16 + away * 0.9 + (still ? 0 : Math.sin(t * (0.8 + i * 0.07) + i * 1.9) * 0.045);
        });
        flower.rotation.set(-0.42, 0.34 + (still ? 0 : Math.sin(t * 0.35) * 0.12), (1 - shown) * 1.4 + (still ? 0 : Math.sin(t * 0.22) * 0.16));
      },
      stop: () => st?.kill(),
    };
  });
export default build;
