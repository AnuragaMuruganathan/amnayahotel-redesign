"use client";

import { useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { latticePath, type Openness } from "@/lib/lattice";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Direction = "right" | "left" | "up" | "down";

type Props = {
  /** Side on which the screen is fully open. The opposite side is a solid panel. */
  opensTo: Direction;
  width: number;
  height: number;
  /** Length of one petal in viewBox units. */
  petal: number;
  className?: string;
  /** "load" opens once on arrival, "scroll" follows the scroll position, "still" is already open, "hold" waits. */
  play?: "load" | "scroll" | "still" | "hold";
};

const along: Record<Direction, (x: number, y: number) => number> = {
  right: (x) => x,
  left: (x) => 1 - x,
  down: (_, y) => y,
  up: (_, y) => 1 - y,
};

/** A carved screen in the current text colour that dissolves from solid to open, petal by petal. */
export function LatticeScreen({ opensTo, width, height, petal, className, play = "load" }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);

  const draw = useMemo(() => {
    const measure = along[opensTo];
    return (p: number) => {
      const open: Openness = (x, y) => {
        const u = measure(x / width, y / height);
        return (u * 1.24 - 0.12) * p;
      };
      return latticePath(width, height, petal, open);
    };
  }, [opensTo, width, height, petal]);

  useGSAP(() => {
    const el = path.current;
    // The phone and desktop screens are both in the page. Only the one on show moves.
    if (!el || play === "still" || play === "hold" || !svg.current?.getClientRects().length) return;
    const state = { p: 0.45 };
    const render = () => el.setAttribute("d", draw(state.p));
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: reduce)", () => {
      state.p = 1;
      render();
    });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (play === "load") {
        gsap.to(state, { p: 1, duration: 1.8, ease: "power2.out", onUpdate: render });
      } else {
        gsap.to(state, {
          p: 1.12, ease: "none", onUpdate: render,
          scrollTrigger: { trigger: svg.current, start: "top bottom", end: "bottom 45%", scrub: true },
        });
      }
    });
    return () => mm.revert();
  }, { dependencies: [draw, play], scope: svg });

  return (
    <svg
      ref={svg} aria-hidden="true" focusable="false" viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice" className={`pointer-events-none block overflow-hidden ${className ?? ""}`}
    >
      <path ref={path} d={draw(play === "still" ? 1 : 0.45)} fill="currentColor" />
    </svg>
  );
}
