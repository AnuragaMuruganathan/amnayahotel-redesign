"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useNear } from "@/lib/useNear";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const n = (v: number) => v.toFixed(1);

/** Six petals of radius r around a heart of radius c, as one clip shape. */
function flower(cx: number, cy: number, r: number, c: number, turn: number) {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = turn + (i * Math.PI) / 3;
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    d += `M${n(cx)} ${n(cy)}A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y)}A${n(r)} ${n(r)} 0 0 1 ${n(cx)} ${n(cy)}Z`;
  }
  return c > 0 ? `${d}M${n(cx - c)} ${n(cy)}a${n(c)} ${n(c)} 0 1 1 ${n(2 * c)} 0a${n(c)} ${n(c)} 0 1 1 ${n(-2 * c)} 0Z` : d;
}

/** The photo opens out of Amnaya's six-petal flower as the section scrolls in, then fills its tile. */
export function Bloom({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const near = useNear(box);
  useGSAP(() => {
    if (!near) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = box.current, photo = inner.current;
      if (!el || !photo) return;
      const s = { p: 0 };
      const draw = () => {
        const { offsetWidth: w, offsetHeight: h } = el;
        const half = Math.hypot(w, h) / 2;
        const heart = Math.max(0, (s.p - 0.35) / 0.65);
        photo.style.clipPath = s.p >= 0.999 ? "none" : `path("${flower(w / 2, h / 2, Math.min(w, h) * 0.3 + half * 1.1 * s.p, half * 1.02 * heart * heart, Math.PI / 6 + s.p * 0.9)}")`;
      };
      draw();
      gsap.to(s, { p: 1, ease: "none", onUpdate: draw, scrollTrigger: { trigger: el, start: "top 85%", end: "top 12%", scrub: 0.4, onRefresh: draw } });
      return () => { photo.style.clipPath = ""; };
    });
  }, { scope: box, dependencies: [near] });
  return <div ref={box} className={`relative overflow-clip ${className ?? ""}`}><div ref={inner} className="absolute inset-0">{children}</div></div>;
}
