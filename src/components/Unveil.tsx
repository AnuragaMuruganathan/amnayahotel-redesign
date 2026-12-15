"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { latticePath, sweep } from "@/lib/lattice";
import { useNear } from "@/lib/useNear";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A tile that starts as a closed carved panel and opens, petal by petal, the first time it is seen. */
export function Unveil({ children, className, colour = "text-gold", petals = 6, drift = true }: { children: ReactNode; className?: string; colour?: string; petals?: number; drift?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const near = useNear(box);
  useGSAP(() => {
    if (!near) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = box.current, p = path.current;
      if (!el || !p) return;
      const state = { p: 0 };
      const draw = () => {
        const { offsetWidth: w, offsetHeight: h } = el;
        p.setAttribute("d", state.p >= 1 ? "" : state.p <= 0 ? `M0 0H${w}V${h}H0Z` : latticePath(w, h, Math.max(64, w / petals), sweep(w, h, state.p)));
      };
      draw();
      gsap.to(state, { p: 1, duration: 1.25, ease: "power1.inOut", onUpdate: draw, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      if (drift) gsap.fromTo(inner.current, { scale: 1.1 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom 70%", scrub: true } });
      const ro = new ResizeObserver(draw);
      ro.observe(el);
      return () => { ro.disconnect(); p.setAttribute("d", ""); };
    });
  }, { scope: box, dependencies: [near] });
  return (
    <div ref={box} className={`relative overflow-clip ${className ?? ""}`}>
      <div ref={inner} className="absolute inset-0">{children}</div>
      <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${colour}`}><path ref={path} fill="currentColor" /></svg>
    </div>
  );
}
