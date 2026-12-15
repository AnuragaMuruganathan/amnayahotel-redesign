import { useCallback, useEffect, useState, type RefObject } from "react";

/** Moves through `count` items while `box` is on screen. Stops for good once the guest chooses one. Off for reduced motion. */
export function useAutoplay(box: RefObject<HTMLElement | null>, count: number, ms: number) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [chosen, setChosen] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [box]);

  useEffect(() => {
    if (!visible || chosen) return;
    const id = setInterval(() => { if (!document.querySelector("dialog[open]")) setIndex((i) => (i + 1) % count); }, ms);
    return () => clearInterval(id);
  }, [visible, chosen, count, ms]);

  const choose = useCallback((i: number) => { setChosen(true); setIndex(i); }, []);
  return [index, choose] as const;
}
