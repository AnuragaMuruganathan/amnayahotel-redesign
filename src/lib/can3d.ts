let answer: boolean | undefined;

/** True when the device has a graphics chip for WebGL 2 and the guest has not asked to save data. Asked once. */
export function can3D() {
  if (answer !== undefined) return answer;
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return (answer = false);
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    answer = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    answer = false;
  }
  return answer;
}

let welcome = false;

/** Runs once: on a laptop as soon as the page has settled, on a phone with the first touch or scroll. So 3D never slows the first load. */
export function whenWelcome(run: () => void) {
  if (welcome) { run(); return () => {}; }
  const events = ["pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
  let id = 0;
  const go = () => { welcome = true; stop(); run(); };
  const stop = () => { clearTimeout(id); events.forEach((e) => window.removeEventListener(e, go)); };
  events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
  if (window.matchMedia("(min-width: 1024px)").matches) id = window.setTimeout(go, 350);
  return stop;
}
